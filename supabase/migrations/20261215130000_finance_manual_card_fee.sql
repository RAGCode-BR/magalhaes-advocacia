GRANT INSERT (fee_cents) ON public.office_finance_settlements TO authenticated;

CREATE POLICY office_settlements_manual_card_fee ON public.office_finance_settlements
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    fee_cents = 0 OR (
      payment_method IN ('credit_card', 'debit_card')
      AND EXISTS (
        SELECT 1 FROM public.office_finance_entries AS entry
        WHERE entry.id = office_finance_settlements.entry_id AND entry.kind = 'income'
      )
    )
  );

NOTIFY pgrst, 'reload schema';
