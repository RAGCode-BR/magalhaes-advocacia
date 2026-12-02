BEGIN;
CREATE OR REPLACE FUNCTION public.office_bank_candidates(p_transaction uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
    SELECT candidates.* FROM (
      SELECT s.id,s.settled_on,s.amount_cents,e.description,
        coalesce(c.name,e.counterparty_name) AS client_name,'settlement'::text AS target_type,
        s.source_reconciled,
        CASE WHEN s.account_id IS NULL THEN b.account_id END AS assign_account_id,
        CASE WHEN s.account_id IS NULL THEN a.name END AS assign_account_name
      FROM public.office_bank_transactions t
      JOIN public.office_bank_connections b ON b.id=t.connection_id
      JOIN public.office_finance_accounts a ON a.id=b.account_id
      JOIN public.office_finance_settlements s ON (s.account_id=b.account_id OR s.account_id IS NULL)
        AND s.amount_cents=abs(t.amount_cents)
      JOIN public.office_finance_entries e ON e.id=s.entry_id
      LEFT JOIN public.clients c ON c.id=e.client_id
      WHERE t.id=p_transaction AND s.reversed_at IS NULL AND e.cancelled_at IS NULL
        AND e.kind=CASE WHEN t.amount_cents>0 THEN 'income' ELSE 'expense' END
        AND NOT EXISTS(SELECT 1 FROM public.office_bank_reconciliations r WHERE r.settlement_id=s.id)
      UNION ALL
      SELECT f.id,f.transferred_on,f.amount_cents,f.description,
        a.name,'transfer',CASE WHEN t.amount_cents>0 THEN f.source_to_reconciled ELSE f.source_from_reconciled END, NULL::uuid, NULL::text
      FROM public.office_bank_transactions t
      JOIN public.office_bank_connections b ON b.id=t.connection_id
      JOIN public.office_finance_transfers f ON f.amount_cents=abs(t.amount_cents)
        AND b.account_id=CASE WHEN t.amount_cents>0 THEN f.to_account ELSE f.from_account END
      JOIN public.office_finance_accounts a ON a.id=CASE WHEN t.amount_cents>0 THEN f.from_account ELSE f.to_account END
      WHERE t.id=p_transaction
        AND NOT EXISTS(SELECT 1 FROM public.office_bank_reconciliations r WHERE r.transfer_id=f.id AND r.transfer_account_id=b.account_id)
    ) candidates
    ORDER BY abs(settled_on-(SELECT booked_on FROM public.office_bank_transactions WHERE id=p_transaction)), (assign_account_id IS NOT NULL), id LIMIT 50
  ) x;
  RETURN result;
END $$;

CREATE FUNCTION public.office_bank_assign_and_reconcile(p_transaction uuid, p_settlement uuid, p_account uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  bank_account uuid;
  previous_account uuid;
BEGIN
  PERFORM public.office_finance_require_admin();
  SELECT b.account_id INTO STRICT bank_account
    FROM public.office_bank_transactions t JOIN public.office_bank_connections b ON b.id=t.connection_id
    WHERE t.id=p_transaction FOR UPDATE OF t FOR SHARE OF b;
  IF bank_account IS DISTINCT FROM p_account OR p_account IS NULL THEN
    RAISE EXCEPTION 'A conta do extrato mudou. Atualize e confira a movimentação.';
  END IF;
  SELECT account_id INTO STRICT previous_account
    FROM public.office_finance_settlements WHERE id=p_settlement FOR UPDATE;
  IF previous_account IS NULL THEN
    UPDATE public.office_finance_settlements SET account_id=bank_account WHERE id=p_settlement;
  END IF;
  -- The existing reconciliation checks direction, amount, status, account and uniqueness.
  -- Any failure rolls back the account assignment together with the link.
  PERFORM public.office_bank_reconcile(p_transaction,p_settlement);
END $$;
REVOKE ALL ON FUNCTION public.office_bank_assign_and_reconcile(uuid,uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.office_bank_assign_and_reconcile(uuid,uuid,uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
