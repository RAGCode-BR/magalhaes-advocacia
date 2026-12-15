ALTER TABLE public.office_finance_settlements
  DROP CONSTRAINT office_finance_settlements_payment_method_check,
  ADD CONSTRAINT office_finance_settlements_payment_method_check
    CHECK (payment_method IN ('pix', 'cash', 'transfer', 'card', 'credit_card', 'debit_card', 'boleto', 'other'));
