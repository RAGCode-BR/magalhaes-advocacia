CREATE FUNCTION public.office_finance_reopen_entry(target uuid, expected_updated_at timestamptz, reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE e public.office_finance_entries; s record;
BEGIN
  PERFORM public.office_finance_require_admin();
  IF nullif(trim(reason),'') IS NULL OR length(reason)>500 THEN RAISE EXCEPTION 'Informe um motivo de até 500 caracteres.'; END IF;
  SELECT * INTO STRICT e FROM public.office_finance_entries WHERE id=target FOR UPDATE;
  IF e.updated_at IS DISTINCT FROM expected_updated_at THEN RAISE EXCEPTION 'O lançamento mudou. Atualize a lista e confira novamente.'; END IF;
  IF EXISTS(SELECT 1 FROM public.office_finance_settlements p JOIN public.office_bank_reconciliations r ON r.settlement_id=p.id WHERE p.entry_id=target) THEN
    RAISE EXCEPTION 'Desfaça a conciliação bancária deste lançamento antes de reabrir.';
  END IF;
  FOR s IN SELECT id FROM public.office_finance_settlements WHERE entry_id=target AND reversed_at IS NULL ORDER BY id FOR UPDATE LOOP
    PERFORM public.office_finance_reverse_settlement(s.id,trim(reason));
  END LOOP;
  UPDATE public.office_finance_entries SET cancelled_at=NULL,cancellation_reason=NULL,updated_at=clock_timestamp() WHERE id=target;
  INSERT INTO public.office_finance_history(entity_id,entity_type,action,after_data)
    VALUES(target,'office_finance_entries','reopen',jsonb_build_object('reason',trim(reason)));
END $$;
REVOKE ALL ON FUNCTION public.office_finance_reopen_entry(uuid,timestamptz,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.office_finance_reopen_entry(uuid,timestamptz,text) TO authenticated;
NOTIFY pgrst, 'reload schema';
