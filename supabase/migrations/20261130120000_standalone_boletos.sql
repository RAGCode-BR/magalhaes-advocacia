BEGIN;

ALTER TABLE public.office_finance_boletos ALTER COLUMN entry_id DROP NOT NULL;

-- A form keeps one ID across retries, even if the first HTTP response was lost.
CREATE FUNCTION public.office_boleto_prepare_standalone(
  p_id uuid, p_amount_cents integer, p_due_date date, p_payer jsonb, p_species text
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE b public.office_finance_boletos; conn uuid;
BEGIN
  PERFORM public.office_finance_require_admin();
  IF p_id IS NULL OR p_amount_cents IS NULL OR p_amount_cents <= 0 THEN
    RAISE EXCEPTION 'Informe um valor maior que zero.';
  END IF;
  IF p_due_date IS NULL OR NOT isfinite(p_due_date) OR p_due_date < (now() AT TIME ZONE 'America/Sao_Paulo')::date THEN
    RAISE EXCEPTION 'O vencimento precisa ser hoje ou uma data futura.';
  END IF;
  IF jsonb_typeof(p_payer) IS DISTINCT FROM 'object' OR pg_column_size(p_payer) >= 4000
    OR nullif(trim(p_payer->>'nome'),'') IS NULL
    OR p_species IS NULL OR p_species NOT IN ('DS','RC','FAT','OU') THEN
    RAISE EXCEPTION 'Revise os dados do pagador.';
  END IF;
  SELECT id INTO conn FROM public.office_bank_connections
    WHERE product='checking' AND enabled ORDER BY created_at LIMIT 1;
  IF conn IS NULL THEN RAISE EXCEPTION 'Conta Sicoob não configurada.'; END IF;

  INSERT INTO public.office_finance_boletos(id,connection_id,amount_cents,due_date,payer,species)
    VALUES(p_id,conn,p_amount_cents,p_due_date,p_payer,p_species)
    ON CONFLICT(id) DO NOTHING;
  IF NOT FOUND THEN
    SELECT * INTO STRICT b FROM public.office_finance_boletos WHERE id=p_id FOR UPDATE;
    IF b.entry_id IS NOT NULL THEN RAISE EXCEPTION 'Este boleto está vinculado a um honorário.'; END IF;
    IF b.state NOT IN ('prepared','rejected') THEN RETURN b.id; END IF;
    UPDATE public.office_finance_boletos SET amount_cents=p_amount_cents,due_date=p_due_date,
      payer=p_payer,species=p_species,state='prepared',last_error=NULL,updated_at=now() WHERE id=p_id;
  END IF;
  INSERT INTO public.office_finance_history(entity_id,entity_type,action,after_data)
    VALUES(p_id,'boleto','prepare',jsonb_build_object('amount_cents',p_amount_cents,'due_date',p_due_date));
  RETURN p_id;
END $$;
REVOKE ALL ON FUNCTION public.office_boleto_prepare_standalone(uuid,integer,date,jsonb,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.office_boleto_prepare_standalone(uuid,integer,date,jsonb,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.office_boleto_list(p_before timestamptz DEFAULT NULL,p_before_id uuid DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  PERFORM public.office_finance_require_admin();
  RETURN (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY created_at DESC,id DESC),'[]'::jsonb) FROM (
    SELECT b.id,b.entry_id,b.reference,b.amount_cents,b.due_date,b.state,b.last_error,b.bank_data,b.created_at,b.updated_at,
      b.payer,b.species,coalesce(e.description,'Boleto avulso') AS description,
      coalesce(c.name,b.payer->>'nome') AS client_name
    FROM public.office_finance_boletos b LEFT JOIN public.office_finance_entries e ON e.id=b.entry_id
      LEFT JOIN public.clients c ON c.id=e.client_id
    WHERE p_before IS NULL OR (b.created_at,b.id)<(p_before,p_before_id)
    ORDER BY b.created_at DESC,b.id DESC LIMIT 51) x);
END $$;

CREATE OR REPLACE FUNCTION public.office_boleto_claim(p_id uuid,p_connection uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE b public.office_finance_boletos; e public.office_finance_entries;
BEGIN
  SELECT e1.* INTO e FROM public.office_finance_entries e1
    JOIN public.office_finance_boletos b1 ON b1.entry_id=e1.id WHERE b1.id=p_id FOR UPDATE OF e1;
  SELECT * INTO STRICT b FROM public.office_finance_boletos WHERE id=p_id AND connection_id=p_connection FOR UPDATE;
  IF NOT EXISTS(SELECT 1 FROM public.office_bank_connections WHERE id=p_connection AND enabled) THEN
    RAISE EXCEPTION 'Conta desativada.'; END IF;
  IF b.state NOT IN ('prepared','rejected') THEN RETURN jsonb_build_object('claimed',false,'state',b.state); END IF;
  IF b.due_date<(now() AT TIME ZONE 'America/Sao_Paulo')::date THEN
    RAISE EXCEPTION 'O vencimento precisa ser hoje ou uma data futura.'; END IF;
  IF b.entry_id IS NOT NULL AND (e.id IS NULL OR e.kind<>'income' OR e.cancelled_at IS NOT NULL OR e.client_id IS NULL
    OR e.amount_cents-e.settled_cents<>b.amount_cents OR e.due_date<>b.due_date) THEN
    RAISE EXCEPTION 'O honorário mudou. Revise o boleto antes de emitir.'; END IF;
  UPDATE public.office_finance_boletos SET state='issuing',lease=gen_random_uuid(),last_error=NULL,updated_at=now()
    WHERE id=p_id RETURNING * INTO b;
  RETURN jsonb_build_object('claimed',true,'boleto',to_jsonb(b));
END $$;

NOTIFY pgrst, 'reload schema';
COMMIT;
