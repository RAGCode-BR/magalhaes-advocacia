CREATE TABLE public.office_finance_balance_adjustments (
  id uuid PRIMARY KEY,
  account_id uuid NOT NULL REFERENCES public.office_finance_accounts(id),
  kind text NOT NULL CHECK (kind IN ('opening','credit')),
  effective_on date NOT NULL,
  amount_cents bigint NOT NULL CHECK (amount_cents BETWEEN -900000000000 AND 900000000000),
  reason text NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 500),
  created_by uuid NOT NULL DEFAULT public.office_finance_uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  reversed_at timestamptz,
  reversed_by uuid,
  reversal_reason text,
  CHECK (kind = 'opening' OR amount_cents > 0),
  CHECK ((reversed_at IS NULL AND reversed_by IS NULL AND reversal_reason IS NULL) OR
    (reversed_at IS NOT NULL AND reversed_by IS NOT NULL AND reversal_reason IS NOT NULL
      AND length(trim(reversal_reason)) BETWEEN 1 AND 500))
);
ALTER TABLE public.office_finance_balance_adjustments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.office_finance_balance_adjustments FROM PUBLIC, authenticated;
CREATE INDEX office_balance_adjustments_account ON public.office_finance_balance_adjustments(account_id, effective_on);
CREATE UNIQUE INDEX office_balance_one_opening ON public.office_finance_balance_adjustments(account_id, effective_on)
  WHERE kind = 'opening' AND reversed_at IS NULL;
CREATE UNIQUE INDEX office_balance_unique_credit ON public.office_finance_balance_adjustments
  (account_id, effective_on, amount_cents, lower(trim(reason)))
  WHERE kind = 'credit' AND reversed_at IS NULL;
CREATE TRIGGER finance_audit AFTER INSERT OR UPDATE ON public.office_finance_balance_adjustments
  FOR EACH ROW EXECUTE FUNCTION public.office_finance_audit();

CREATE FUNCTION public.office_finance_can_adjust(a public.office_finance_accounts)
RETURNS boolean LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT a.active AND a.name !~* '\mRDC\M' AND NOT EXISTS (
    SELECT 1 FROM public.office_bank_connections b WHERE b.account_id = a.id
  )
$$;
REVOKE ALL ON FUNCTION public.office_finance_can_adjust(public.office_finance_accounts) FROM PUBLIC, authenticated;

CREATE FUNCTION public.office_finance_balance_state()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM public.office_finance_require_admin();
  RETURN (SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id, 'name', a.name, 'active', a.active,
    'opening_date', a.opening_date, 'opening_cents', a.opening_cents,
    'can_adjust', public.office_finance_can_adjust(a),
    'adjustments', coalesce((
      SELECT jsonb_agg(to_jsonb(j) ORDER BY j.effective_on DESC,j.created_at DESC,j.id)
      FROM public.office_finance_balance_adjustments j WHERE j.account_id = a.id
    ), '[]'::jsonb)
  ) ORDER BY a.id), '[]'::jsonb) FROM public.office_finance_accounts a);
END $$;

CREATE FUNCTION public.office_finance_adjust_balance(
  p_id uuid, p_account uuid, p_kind text, p_date date, p_amount bigint, p_reason text, p_expected bigint
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  account public.office_finance_accounts;
  previous public.office_finance_balance_adjustments;
  anchor_date date;
  anchor_value bigint;
  cutoff date;
  balance bigint;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT * INTO account FROM public.office_finance_accounts WHERE id = p_account FOR UPDATE;
  IF NOT FOUND OR NOT public.office_finance_can_adjust(account) THEN
    RAISE EXCEPTION 'Escolha uma conta manual ativa, sem integração bancária ou RDC.';
  END IF;
  SELECT * INTO previous FROM public.office_finance_balance_adjustments WHERE id = p_id;
  IF FOUND THEN
    IF previous.reversed_at IS NULL AND previous.account_id = p_account AND previous.kind = p_kind
      AND previous.effective_on = p_date AND previous.amount_cents = p_amount AND previous.reason = trim(p_reason)
      THEN RETURN; END IF;
    RAISE EXCEPTION 'Este ajuste já foi processado. Atualize a conta.';
  END IF;
  IF p_date IS NULL OR p_date < account.opening_date OR p_date > (now() AT TIME ZONE 'America/Sao_Paulo')::date THEN
    RAISE EXCEPTION 'Informe uma data entre a abertura da conta e hoje.';
  END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('opening','credit') OR p_amount IS NULL
    OR p_amount NOT BETWEEN -900000000000 AND 900000000000 OR (p_kind = 'credit' AND p_amount <= 0)
    OR coalesce(length(trim(p_reason)),0) NOT BETWEEN 1 AND 500 THEN
    RAISE EXCEPTION 'Confira o valor, o tipo de ajuste e o motivo.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.office_finance_balance_adjustments
    WHERE account_id = p_account AND effective_on = p_date AND kind = p_kind AND reversed_at IS NULL
      AND (p_kind = 'opening' OR (amount_cents = p_amount AND lower(reason) = lower(trim(p_reason))))) THEN
    RAISE EXCEPTION 'Já existe um ajuste igual nesta data. Confira o histórico da conta.';
  END IF;

  cutoff := CASE WHEN p_kind = 'opening' THEN p_date - 1 ELSE p_date END;
  SELECT effective_on,amount_cents INTO anchor_date,anchor_value
    FROM public.office_finance_balance_adjustments
    WHERE account_id = p_account AND kind = 'opening' AND reversed_at IS NULL AND effective_on <= cutoff
    ORDER BY effective_on DESC LIMIT 1;
  anchor_date := coalesce(anchor_date, account.opening_date);
  anchor_value := coalesce(anchor_value, account.opening_cents);
  SELECT anchor_value
    + coalesce((SELECT sum(CASE WHEN e.kind = 'income' THEN s.amount_cents ELSE -s.amount_cents END)
      FROM public.office_finance_settlements s JOIN public.office_finance_entries e ON e.id=s.entry_id
      WHERE s.account_id=p_account AND s.reversed_at IS NULL AND s.settled_on BETWEEN anchor_date AND cutoff),0)
    + coalesce((SELECT sum(CASE WHEN t.to_account=p_account THEN t.amount_cents ELSE -t.amount_cents END)
      FROM public.office_finance_transfers t WHERE p_account IN (t.from_account,t.to_account)
        AND t.transferred_on BETWEEN anchor_date AND cutoff),0)
    + coalesce((SELECT sum(amount_cents) FROM public.office_finance_balance_adjustments
      WHERE account_id=p_account AND kind='credit' AND reversed_at IS NULL AND effective_on BETWEEN anchor_date AND cutoff),0)
    INTO balance;
  IF balance IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'O saldo mudou. Atualize a conta e confira os valores novamente.';
  END IF;
  INSERT INTO public.office_finance_balance_adjustments(id,account_id,kind,effective_on,amount_cents,reason)
    VALUES(p_id,p_account,p_kind,p_date,p_amount,trim(p_reason));
END $$;

CREATE FUNCTION public.office_finance_reverse_balance_adjustment(p_id uuid, p_reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE account public.office_finance_accounts;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT a.* INTO account FROM public.office_finance_accounts a
    JOIN public.office_finance_balance_adjustments j ON a.id=j.account_id WHERE j.id=p_id FOR UPDATE OF a;
  IF NOT FOUND OR NOT public.office_finance_can_adjust(account) THEN
    RAISE EXCEPTION 'Estorno disponível apenas para ajustes de contas manuais ativas.';
  END IF;
  IF coalesce(length(trim(p_reason)),0) NOT BETWEEN 1 AND 500 THEN
    RAISE EXCEPTION 'Informe o motivo do estorno.';
  END IF;
  UPDATE public.office_finance_balance_adjustments
    SET reversed_at=now(), reversed_by=public.office_finance_uid(), reversal_reason=trim(p_reason)
    WHERE id=p_id AND reversed_at IS NULL;
END $$;

REVOKE ALL ON FUNCTION public.office_finance_balance_state(),
  public.office_finance_adjust_balance(uuid,uuid,text,date,bigint,text,bigint),
  public.office_finance_reverse_balance_adjustment(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.office_finance_balance_state(),
  public.office_finance_adjust_balance(uuid,uuid,text,date,bigint,text,bigint),
  public.office_finance_reverse_balance_adjustment(uuid,text) TO authenticated;
NOTIFY pgrst, 'reload schema';
