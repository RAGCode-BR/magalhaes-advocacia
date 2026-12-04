-- Extend the existing editor RPC so edits and the payment schedule commit together.
CREATE OR REPLACE FUNCTION public.office_finance_edit_entry(target uuid, data jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  e public.office_finance_entries;
  amount integer := (data->>'amount_cents')::integer;
  first_due date := (data->>'due_date')::date;
  portions integer := 1;
  paid_part integer := 0;
  balance integer;
  base integer;
  extra integer;
  converting boolean := data ? 'split_count';
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT * INTO STRICT e FROM public.office_finance_entries WHERE id=target FOR UPDATE;
  IF e.cancelled_at IS NOT NULL THEN RAISE EXCEPTION 'Lançamento cancelado.'; END IF;
  IF (converting OR data ? 'expected_updated_at') AND
      (data->>'expected_updated_at')::timestamptz IS DISTINCT FROM e.updated_at THEN
    RAISE EXCEPTION 'Este lançamento mudou. Reabra a edição para conferir os valores atuais.';
  END IF;
  IF amount < e.settled_cents THEN RAISE EXCEPTION 'O valor não pode ser menor que as baixas registradas.'; END IF;
  IF converting THEN
    portions := (data->>'split_count')::integer;
    paid_part := CASE WHEN e.settled_cents > 0 THEN 1 ELSE 0 END;
    balance := e.amount_cents - e.settled_cents;
    IF e.installment_count <> 1 OR e.recurrence_frequency IS NOT NULL THEN
      RAISE EXCEPTION 'Somente lançamentos avulsos podem ser parcelados.';
    END IF;
    IF e.amount_cents IS DISTINCT FROM amount OR balance <= 0 THEN
      RAISE EXCEPTION 'Confira o valor original e o saldo em aberto antes de parcelar.';
    END IF;
    IF portions IS NULL OR portions < 2 OR portions > 120-paid_part OR balance < portions OR first_due IS NULL THEN
      RAISE EXCEPTION 'Confira a quantidade de parcelas, o saldo e o primeiro vencimento.';
    END IF;
    IF EXISTS(SELECT 1 FROM public.office_finance_boletos WHERE entry_id=target
              AND state IN ('prepared','issuing','issued','uncertain')) THEN
      RAISE EXCEPTION 'Este lançamento tem um boleto preparado ou em cobrança. Revise o boleto antes de parcelar.';
    END IF;
    base := balance / portions;
    extra := balance % portions;
  END IF;
  UPDATE public.office_finance_entries SET
    description=trim(data->>'description'), category=trim(data->>'category'), cost_center=nullif(trim(data->>'cost_center'),''),
    supplier=nullif(trim(data->>'supplier'),''), notes=nullif(trim(data->>'notes'),''),
    amount_cents=CASE WHEN NOT converting THEN amount WHEN paid_part=1 THEN e.settled_cents
      ELSE base + CASE WHEN extra>0 THEN 1 ELSE 0 END END,
    installment_count=CASE WHEN converting THEN portions+paid_part ELSE e.installment_count END,
    due_date=CASE WHEN paid_part=1 THEN e.due_date ELSE first_due END,
    competence_date=(data->>'competence_date')::date, updated_at=clock_timestamp()
  WHERE id=target RETURNING * INTO e;
  IF converting THEN
    -- Keep documents, settlements and reconciliation references on the original ID.
    INSERT INTO public.office_finance_entries
      (group_id, installment, installment_count, kind, description, category, supplier, notes,
       client_id, process_id, competence_date, due_date, amount_cents, cost_center, counterparty_name, counterparty_document)
    SELECT e.group_id, n+paid_part, portions+paid_part, e.kind, e.description, e.category, e.supplier, e.notes,
       e.client_id, e.process_id, e.competence_date, (first_due + (n-1)*interval '1 month')::date,
       base + CASE WHEN n<=extra THEN 1 ELSE 0 END, e.cost_center, e.counterparty_name, e.counterparty_document
    FROM generate_series(2-paid_part, portions) n;
  END IF;
END $$;
