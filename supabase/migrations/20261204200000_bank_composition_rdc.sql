BEGIN;
-- Exactly one primary link per movement. Additional links share its bank transaction;
-- each settlement can still be reconciled only once across the whole ledger.
ALTER TABLE public.office_bank_reconciliations
  DROP CONSTRAINT office_bank_reconciliations_pkey,
  ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ADD COLUMN additional boolean NOT NULL DEFAULT false,
  ADD CHECK (NOT additional OR settlement_id IS NOT NULL);
CREATE UNIQUE INDEX office_bank_primary_link ON public.office_bank_reconciliations(transaction_id) WHERE NOT additional;
CREATE INDEX office_bank_all_links ON public.office_bank_reconciliations(transaction_id);

CREATE FUNCTION public.office_bank_composition_options(p_transaction uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE t public.office_bank_transactions; account uuid; result jsonb;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT * INTO STRICT t FROM public.office_bank_transactions WHERE id=p_transaction;
  SELECT account_id INTO STRICT account FROM public.office_bank_connections WHERE id=t.connection_id;
  SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY abs(x.day-t.booked_on),x.id),'[]'::jsonb) INTO result
  FROM (
    SELECT s.id,'settlement' AS kind,s.settled_on AS day,s.amount_cents AS cents,
      e.description,coalesce(c.name,e.counterparty_name,e.supplier) AS party,s.account_id IS NULL AS assign_account
    FROM public.office_finance_settlements s JOIN public.office_finance_entries e ON e.id=s.entry_id
    LEFT JOIN public.clients c ON c.id=e.client_id
    WHERE e.cancelled_at IS NULL AND e.kind=CASE WHEN t.amount_cents>0 THEN 'income' ELSE 'expense' END
      AND s.reversed_at IS NULL AND (s.account_id=account OR s.account_id IS NULL)
      AND s.amount_cents<abs(t.amount_cents)
      AND NOT EXISTS(SELECT 1 FROM public.office_bank_reconciliations r WHERE r.settlement_id=s.id)
    UNION ALL
    SELECT e.id,'entry',e.due_date,e.amount_cents-e.settled_cents,e.description,
      coalesce(c.name,e.counterparty_name,e.supplier),false
    FROM public.office_finance_entries e LEFT JOIN public.clients c ON c.id=e.client_id
    WHERE e.cancelled_at IS NULL AND e.amount_cents>e.settled_cents
      AND e.kind=CASE WHEN t.amount_cents>0 THEN 'income' ELSE 'expense' END
  ) x;
  RETURN result;
END $$;

CREATE FUNCTION public.office_bank_reconcile_parts(p_transaction uuid,p_account uuid,p_parts jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE t public.office_bank_transactions; account uuid; item record; s public.office_finance_settlements;
  e public.office_finance_entries; direction text; n integer:=0; total bigint:=0; linked_id uuid;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT * INTO STRICT t FROM public.office_bank_transactions WHERE id=p_transaction FOR UPDATE;
  SELECT account_id INTO STRICT account FROM public.office_bank_connections WHERE id=t.connection_id FOR SHARE;
  IF account IS NULL OR account IS DISTINCT FROM p_account THEN RAISE EXCEPTION 'Confira a conta do extrato.'; END IF;
  IF EXISTS(SELECT 1 FROM public.office_bank_reconciliations WHERE transaction_id=t.id) THEN
    RAISE EXCEPTION 'Movimento já conciliado. Atualize o extrato para consultar os vínculos.';
  END IF;
  IF jsonb_typeof(p_parts) IS DISTINCT FROM 'array' OR jsonb_array_length(p_parts) NOT BETWEEN 2 AND 200 THEN
    RAISE EXCEPTION 'Selecione entre 2 e 200 lançamentos.';
  END IF;
  IF EXISTS(SELECT 1 FROM jsonb_to_recordset(p_parts) AS p(kind text,id uuid) GROUP BY kind,id HAVING count(*)>1) THEN
    RAISE EXCEPTION 'Um lançamento foi selecionado duas vezes.';
  END IF;
  direction:=CASE WHEN t.amount_cents>0 THEN 'income' ELSE 'expense' END;
  FOR item IN SELECT * FROM jsonb_to_recordset(p_parts) AS p(kind text,id uuid,cents integer) ORDER BY kind,id LOOP
    IF item.cents IS NULL OR item.cents<=0 THEN RAISE EXCEPTION 'Informe valores positivos nas parcelas.'; END IF;
    IF item.kind='settlement' THEN
      SELECT * INTO STRICT s FROM public.office_finance_settlements WHERE id=item.id FOR UPDATE;
      SELECT * INTO STRICT e FROM public.office_finance_entries WHERE id=s.entry_id FOR SHARE;
      IF s.reversed_at IS NOT NULL OR (s.account_id IS NOT NULL AND s.account_id<>account)
        OR s.amount_cents<>item.cents OR EXISTS(SELECT 1 FROM public.office_bank_reconciliations WHERE settlement_id=s.id)
      THEN RAISE EXCEPTION 'Baixa indisponível ou alterada. Atualize a seleção.'; END IF;
      IF s.account_id IS NULL THEN UPDATE public.office_finance_settlements SET account_id=account WHERE id=s.id; END IF;
      linked_id:=s.id;
    ELSIF item.kind='entry' THEN
      SELECT * INTO STRICT e FROM public.office_finance_entries WHERE id=item.id FOR UPDATE;
      IF item.cents>e.amount_cents-e.settled_cents THEN RAISE EXCEPTION 'Valor acima do saldo em aberto.'; END IF;
      INSERT INTO public.office_finance_settlements(entry_id,amount_cents,principal_cents,account_id,settled_on,payment_method)
      VALUES(e.id,item.cents,item.cents,account,t.booked_on,'transfer') RETURNING id INTO linked_id;
    ELSE RAISE EXCEPTION 'Tipo de lançamento inválido.'; END IF;
    IF e.kind<>direction OR e.cancelled_at IS NOT NULL THEN RAISE EXCEPTION 'Confira o tipo e a situação do lançamento.'; END IF;
    INSERT INTO public.office_bank_reconciliations(transaction_id,settlement_id,additional) VALUES(t.id,linked_id,n>0);
    n:=n+1; total:=total+item.cents;
  END LOOP;
  IF total<>abs(t.amount_cents) THEN RAISE EXCEPTION 'A soma dos lançamentos precisa fechar o valor do extrato.'; END IF;
  INSERT INTO public.office_finance_history(entity_id,entity_type,action,after_data)
    VALUES(t.id,'bank_reconciliation','reconcile_parts',p_parts);
END $$;

CREATE OR REPLACE FUNCTION public.office_bank_unreconcile(p_transaction uuid,p_reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE links jsonb;
BEGIN
  PERFORM public.office_finance_require_admin();
  IF nullif(trim(p_reason),'') IS NULL OR length(p_reason)>500 THEN RAISE EXCEPTION 'Informe um motivo de até 500 caracteres.'; END IF;
  PERFORM 1 FROM public.office_bank_transactions WHERE id=p_transaction FOR UPDATE;
  WITH removed AS (DELETE FROM public.office_bank_reconciliations WHERE transaction_id=p_transaction RETURNING *)
  SELECT jsonb_agg(to_jsonb(removed)) INTO links FROM removed;
  IF links IS NOT NULL THEN
    INSERT INTO public.office_finance_history(entity_id,entity_type,action,before_data,after_data)
      VALUES(p_transaction,'bank_reconciliation','unreconcile',CASE WHEN jsonb_array_length(links)=1 THEN links->0 ELSE links END,jsonb_build_object('reason',trim(p_reason)));
  END IF;
END $$;

CREATE FUNCTION public.office_bank_record_rdc(p_transaction uuid,p_rdc uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE t public.office_bank_transactions; checking uuid; origin uuid; destination uuid; matches uuid[]; transfer uuid;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT * INTO STRICT t FROM public.office_bank_transactions WHERE id=p_transaction FOR UPDATE;
  SELECT account_id INTO STRICT checking FROM public.office_bank_connections WHERE id=t.connection_id FOR SHARE;
  IF checking IS NULL OR checking=p_rdc OR NOT (
    (t.amount_cents<0 AND trim(t.description) ~* '^(aplica[çc][ãa]o rdc|rdc autom[áa]tico)\M')
    OR (t.amount_cents>0 AND trim(t.description) ~* '^resgate rdc\M')
  ) OR NOT EXISTS(
    SELECT 1 FROM public.office_finance_accounts WHERE id=p_rdc AND name ~* '\mRDC\M' AND active AND opening_date<=t.booked_on)
  THEN RAISE EXCEPTION 'Confira a conta de investimento RDC e a movimentação bancária.'; END IF;
  IF EXISTS(SELECT 1 FROM public.office_bank_reconciliations WHERE transaction_id=t.id) THEN RAISE EXCEPTION 'Movimentação já conciliada.'; END IF;
  origin:=CASE WHEN t.amount_cents<0 THEN checking ELSE p_rdc END;
  destination:=CASE WHEN t.amount_cents<0 THEN p_rdc ELSE checking END;
  SELECT array_agg(f.id) INTO matches FROM public.office_finance_transfers f
    WHERE f.from_account=origin AND f.to_account=destination AND f.amount_cents=abs(t.amount_cents)
      AND f.transferred_on=t.booked_on AND NOT EXISTS(SELECT 1 FROM public.office_bank_reconciliations r WHERE r.transfer_id=f.id AND r.transfer_account_id=checking);
  IF cardinality(matches)>1 THEN RAISE EXCEPTION 'Há várias transferências compatíveis. Escolha a correta na lista de transferências.'; END IF;
  transfer:=matches[1];
  IF transfer IS NULL THEN
    transfer:=gen_random_uuid();
    PERFORM public.office_finance_transfer(transfer,jsonb_build_object('from_account',origin,'to_account',destination,
      'amount_cents',abs(t.amount_cents),'transferred_on',t.booked_on,'description',CASE WHEN t.amount_cents<0 THEN 'Aplicação RDC' ELSE 'Resgate RDC' END));
  END IF;
  PERFORM public.office_bank_reconcile_transfer(t.id,transfer);
END $$;
REVOKE ALL ON FUNCTION public.office_bank_composition_options(uuid),public.office_bank_reconcile_parts(uuid,uuid,jsonb),public.office_bank_record_rdc(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.office_bank_composition_options(uuid),public.office_bank_reconcile_parts(uuid,uuid,jsonb),public.office_bank_record_rdc(uuid,uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.office_bank_overview(p_month date,p_status text DEFAULT 'all',
  p_before_date date DEFAULT NULL,p_before_id uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.office_bank_connections; rows jsonb; totals jsonb; balances jsonb;
BEGIN
  PERFORM public.office_finance_require_admin();
  IF p_month IS NULL OR p_month<>date_trunc('month',p_month)::date OR p_status NOT IN ('all','pending','reconciled') THEN
    RAISE EXCEPTION 'Selecione um mês e uma situação válidos.';
  END IF;
  SELECT * INTO c FROM public.office_bank_connections WHERE product='checking' ORDER BY enabled DESC,created_at LIMIT 1;
  IF c.id IS NULL THEN RETURN jsonb_build_object('connection',NULL,'rows','[]'::jsonb); END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(page) ORDER BY page.booked_on DESC,page.id DESC),'[]'::jsonb) INTO rows FROM (
    SELECT t.id,t.booked_on,t.description,t.amount_cents,r.settlement_id,r.transfer_id,r.created_at AS reconciled_at,
      CASE WHEN EXISTS(SELECT 1 FROM public.office_bank_reconciliations x WHERE x.transaction_id=t.id AND x.additional)
        THEN (SELECT jsonb_agg(jsonb_build_object('description',e.description,'party',coalesce(cu.name,e.counterparty_name,e.supplier),
          'cents',s.amount_cents) ORDER BY s.amount_cents DESC,s.id)
          FROM public.office_bank_reconciliations x JOIN public.office_finance_settlements s ON s.id=x.settlement_id
          JOIN public.office_finance_entries e ON e.id=s.entry_id LEFT JOIN public.clients cu ON cu.id=e.client_id
          WHERE x.transaction_id=t.id) END AS parts
    FROM public.office_bank_transactions t LEFT JOIN public.office_bank_reconciliations r ON r.transaction_id=t.id AND NOT r.additional
    WHERE t.connection_id=c.id AND t.booked_on>=p_month AND t.booked_on<(p_month+interval '1 month')::date
      AND (p_status='all' OR (p_status='pending' AND r.transaction_id IS NULL) OR (p_status='reconciled' AND r.transaction_id IS NOT NULL))
      AND (p_before_date IS NULL OR (t.booked_on,t.id)<(p_before_date,p_before_id))
    ORDER BY t.booked_on DESC,t.id DESC LIMIT 51
  ) page;
  SELECT jsonb_build_object('credits',coalesce(sum(t.amount_cents) FILTER(WHERE t.amount_cents>0),0),
    'debits',coalesce(-sum(t.amount_cents) FILTER(WHERE t.amount_cents<0),0),'count',count(*),
    'pending',count(*) FILTER(WHERE r.transaction_id IS NULL)) INTO totals
    FROM public.office_bank_transactions t LEFT JOIN public.office_bank_reconciliations r ON r.transaction_id=t.id AND NOT r.additional
    WHERE t.connection_id=c.id AND t.booked_on>=p_month AND t.booked_on<(p_month+interval '1 month')::date;
  SELECT coalesce(jsonb_object_agg(b.kind,jsonb_build_object('amount_cents',b.amount_cents,'observed_at',b.observed_at)),'{}'::jsonb)
    INTO balances FROM (SELECT DISTINCT ON(kind) kind,amount_cents,observed_at FROM public.office_bank_balances
      WHERE connection_id=c.id ORDER BY kind,observed_at DESC) b;
  RETURN jsonb_build_object('connection',jsonb_build_object('id',c.id,'account_id',c.account_id,
    'name',(SELECT name FROM public.office_finance_accounts WHERE id=c.account_id),'enabled',c.enabled,
    'last_success_at',c.last_success_at,'last_error',c.last_error,'syncing_since',c.syncing_since),
    'rows',rows,'totals',totals,'balances',balances);
END $$;
NOTIFY pgrst, 'reload schema';
COMMIT;
