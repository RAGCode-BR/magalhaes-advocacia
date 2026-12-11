BEGIN;

ALTER TABLE public.office_bank_transactions ADD COLUMN bank_document text;

-- Restricted evidence of prior versions. These rows are outside the live statement
-- but retain the old UUID and the full row for audit or recovery.
CREATE TABLE public.office_bank_transaction_versions (
  version_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  connection_id uuid NOT NULL REFERENCES public.office_bank_connections(id),
  transaction_id uuid NOT NULL,
  previous_row jsonb NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.office_bank_transaction_versions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.office_bank_transaction_versions FROM PUBLIC, authenticated, magalhaes_sicoob;

-- Called only after receiving a complete bank response, from day 1 through p_through.
-- Old clients and sync errors can still use office_bank_sync_finish.
CREATE FUNCTION public.office_bank_apply_statement(p_connection uuid,p_lease uuid,p_month date,
  p_through date,p_rows jsonb,p_balances jsonb) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  active_lease uuid;
  previous record;
  old_row public.office_bank_transactions;
  candidate text;
  linked boolean;
  rekeyed integer := 0;
  changed integer;
BEGIN
  SELECT sync_lease INTO STRICT active_lease FROM public.office_bank_connections
    WHERE id=p_connection FOR UPDATE;
  IF p_lease IS NULL OR p_lease IS DISTINCT FROM active_lease THEN
    RAISE EXCEPTION 'A sincronização foi substituída. Tente atualizar novamente.';
  END IF;
  IF p_month IS NULL OR p_month<>date_trunc('month',p_month)::date OR p_through IS NULL
    OR p_through<p_month OR p_through>=p_month+interval '1 month'
    OR p_through>(now() AT TIME ZONE 'America/Sao_Paulo')::date
    OR jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows)>10000 THEN
    RAISE EXCEPTION 'Período ou extrato bancário inválido.';
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_to_recordset(p_rows) AS b(booked_on date)
    WHERE b.booked_on IS NULL OR b.booked_on NOT BETWEEN p_month AND p_through) THEN
    RAISE EXCEPTION 'Movimento fora do período consultado.';
  END IF;

  FOR previous IN
    SELECT t AS movement,
      t.bank_document IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.office_bank_transactions other
        WHERE other.connection_id=t.connection_id AND other.id<>t.id
          AND (other.booked_on,other.amount_cents,other.description)=(t.booked_on,t.amount_cents,t.description)
          AND (other.bank_document IS NULL OR other.bank_document=t.bank_document)
      ) AS unique_document
    FROM public.office_bank_transactions t
    WHERE t.connection_id=p_connection AND t.booked_on BETWEEN p_month AND p_through
      AND NOT EXISTS (SELECT 1 FROM jsonb_to_recordset(p_rows) AS b(external_id text)
        WHERE b.external_id=t.external_id)
    ORDER BY t.id FOR UPDATE
  LOOP
    old_row := previous.movement;
    candidate := NULL;
    -- Disappearance alone is insufficient evidence of a replacement (for
    -- example, a temporarily empty response). Fail the whole sync on a mismatch.
    IF NOT EXISTS (SELECT 1 FROM jsonb_to_recordset(p_rows)
        AS b(booked_on date,amount_cents bigint,description text,bank_document text)
      WHERE (b.booked_on,b.amount_cents,b.description)=
        (old_row.booked_on,old_row.amount_cents,old_row.description)
        AND (old_row.bank_document IS NULL OR b.bank_document IS NULL OR b.bank_document=old_row.bank_document)) THEN
      RAISE EXCEPTION 'O extrato do Sicoob deixou de listar uma movimentação. Confira o período antes de atualizar.';
    END IF;

    SELECT EXISTS(SELECT 1 FROM public.office_bank_reconciliations
      WHERE transaction_id=old_row.id) INTO linked;
    IF previous.unique_document THEN
      -- Preserve a reconciliation only with a unique, numeric bank document
      -- on both sides. Common references such as "PIX" do not identify a payment.
      SELECT CASE WHEN count(*)=1 THEN min(b.external_id) END INTO candidate
        FROM jsonb_to_recordset(p_rows)
          AS b(external_id text,bank_document text,booked_on date,amount_cents bigint,description text)
        WHERE (b.bank_document,b.booked_on,b.amount_cents,b.description)=
          (old_row.bank_document,old_row.booked_on,old_row.amount_cents,old_row.description);
      IF EXISTS(SELECT 1 FROM public.office_bank_transactions t
          WHERE t.connection_id=p_connection AND t.external_id=candidate) THEN
        candidate := NULL;
      END IF;
    END IF;
    IF linked AND candidate IS NULL THEN
      RAISE EXCEPTION 'O banco alterou uma movimentação conciliada. Revise a conciliação antes de atualizar.';
    END IF;

    INSERT INTO public.office_bank_transaction_versions(connection_id,transaction_id,previous_row)
      VALUES(p_connection,old_row.id,to_jsonb(old_row));
    IF candidate IS NOT NULL THEN
      UPDATE public.office_bank_transactions SET external_id=candidate,observed_at=now() WHERE id=old_row.id;
      rekeyed := rekeyed+1;
    ELSE
      DELETE FROM public.office_bank_transactions WHERE id=old_row.id;
    END IF;
  END LOOP;

  -- Reuse validation, unique IDs, balance/period bookkeeping and lease release.
  -- Any invalid row, balance, or FK rolls back the entire operation, including the archive.
  changed := public.office_bank_sync_finish(p_connection,p_lease,p_month,p_rows,p_balances,NULL);
  WITH documents AS (
    SELECT b.external_id, CASE WHEN b.bank_document ~ '^[0-9]{4,64}$' AND b.bank_document ~ '[1-9]'
      THEN b.bank_document END AS bank_document
    FROM jsonb_to_recordset(p_rows) AS b(external_id text,bank_document text)
  )
  UPDATE public.office_bank_transactions t SET bank_document=b.bank_document FROM documents b
    WHERE t.connection_id=p_connection AND t.external_id=b.external_id
      AND t.bank_document IS DISTINCT FROM b.bank_document;
  RETURN changed+rekeyed;
END $$;
REVOKE ALL ON FUNCTION public.office_bank_apply_statement(uuid,uuid,date,date,jsonb,jsonb) FROM PUBLIC,authenticated;
GRANT EXECUTE ON FUNCTION public.office_bank_apply_statement(uuid,uuid,date,date,jsonb,jsonb) TO magalhaes_sicoob;

COMMIT;
