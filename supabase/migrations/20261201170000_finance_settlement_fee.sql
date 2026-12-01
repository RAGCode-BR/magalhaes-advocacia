BEGIN;
ALTER TABLE public.office_finance_settlements
  ADD COLUMN fee_cents integer NOT NULL DEFAULT 0 CHECK (fee_cents >= 0),
  DROP CONSTRAINT finance_settlement_net,
  ADD CONSTRAINT finance_settlement_net CHECK (
    amount_cents::bigint = principal_cents::bigint + interest_cents + fine_cents - discount_cents - fee_cents
  );
NOTIFY pgrst, 'reload schema';
COMMIT;
