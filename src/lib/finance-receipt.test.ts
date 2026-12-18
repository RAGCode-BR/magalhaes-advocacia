import { describe, expect, it } from "vitest";
import { paymentReceipt, receiptAmountInWords } from "./finance-receipt";
import {
  financeSettlementAmounts,
  type FinanceEntry,
  type FinanceSettlement,
} from "./office-finance";

const today = "2026-12-18";
const entry: FinanceEntry = {
  id: "income",
  kind: "income",
  description: "Assessoria contratual",
  category: "Serviços",
  supplier: null,
  notes: "Observação interna",
  client_id: "one",
  process_id: "private",
  installment: 1,
  installment_count: 3,
  competence_date: today,
  due_date: today,
  amount_cents: 750000,
  settled_cents: 750000,
  counterparty_name: "Outro nome",
  counterparty_document: "98765432100",
};
const client = {
  id: "one",
  name: "João Exemplo",
  legal_name: null,
  cpf: "123.456.789-00",
  cnpj: null,
};
const payment: FinanceSettlement = {
  id: "f8fefd8c-1765-4ed4-bcd2-7c30383cc5b0",
  entry_id: entry.id,
  settled_on: "2026-12-17",
  payment_method: "debit_card",
  account_id: "private",
  ...financeSettlementAmounts(750000, 0, 0, 0, 750000, { unit: "amount", value: "99,75" }),
};
describe("recibo por baixa", () => {
  it("usa o valor pago, preserva a referência e protege os dados internos", () => {
    const doc = paymentReceipt(entry, payment, client, today);
    expect(payment.amount_cents).toBe(740025);
    expect(doc).toEqual({
      number: "2026-F8FEFD8C1765",
      paidCents: 750000,
      paidOn: "2026-12-17",
      issuedOn: today,
      payer: client.name,
      document: "CPF ***.456.789-**",
      description: entry.description,
      reference: "Parcela 1 de 3",
      method: "Cartão de débito",
    });
    expect(paymentReceipt(entry, payment, client, "2027-01-01").number).toBe(doc.number);
  });
  it("distingue baixas parciais, inclui juros e multa e deduz desconto uma vez", () => {
    const other = {
      ...payment,
      id: "300244ac-0b41-4520-b1e3-480648a42ca0",
      ...financeSettlementAmounts(5000, 130, 50, 70, 750000),
    };
    const doc = paymentReceipt(entry, other, client, today);
    expect(doc.number).not.toBe(paymentReceipt(entry, payment, client, today).number);
    expect(doc.paidCents).toBe(5110);
    expect(doc.reference).toContain("Pagamento parcial");
  });
  it("prioriza a razão social da empresa e separa os dados de origem", () => {
    const doc = paymentReceipt(
      entry,
      payment,
      { ...client, person_type: "company", legal_name: "Exemplo Ltda", cnpj: "12345678000100" },
      today,
    );
    expect(doc.payer).toBe("Exemplo Ltda");
    expect(doc.document).toBe("CNPJ **.345.678/0001-**");
    const imported = paymentReceipt({ ...entry, client_id: null }, payment, undefined, today);
    expect(imported.payer).toBe("Outro nome");
    expect(imported.document).toBe("CPF ***.654.321-**");
    expect(paymentReceipt(entry, payment, { ...client, cpf: null }, today).document).toBe("");
  });
  it("impede usar o cliente errado ou uma receita sem pagador", () => {
    expect(() => paymentReceipt(entry, payment, { ...client, id: "two" }, today)).toThrow(
      /cliente/,
    );
    expect(() =>
      paymentReceipt(
        { ...entry, client_id: null, counterparty_name: null },
        payment,
        undefined,
        today,
      ),
    ).toThrow(/Vincule/);
  });
  it.each([
    [entry, { ...payment, reversed_at: today }],
    [entry, { ...payment, entry_id: "another" }],
    [entry, { ...payment, settled_on: "2027-01-01" }],
    [entry, { ...payment, amount_cents: 0 }],
    [{ ...entry, cancelled_at: today }, payment],
    [{ ...entry, kind: "expense" as const }, payment],
  ])("impede recibos de pagamentos inválidos ou cancelados", (e, s) => {
    expect(() => paymentReceipt(e, s, client, today)).toThrow(/baixa/);
  });
  it.each([
    [1, "um centavo"],
    [101, "um real e um centavo"],
    [10000, "cem reais"],
    [11000, "cento e dez reais"],
    [750000, "sete mil e quinhentos reais"],
    [100001, "mil reais e um centavo"],
    [100000000, "um milhão de reais"],
    [100000100, "um milhão e um reais"],
    [
      2123499560,
      "vinte e um milhões duzentos e trinta e quatro mil novecentos e noventa e cinco reais e sessenta centavos",
    ],
  ])("escreve %i centavos por extenso", (cents, words) => {
    expect(receiptAmountInWords(cents)).toBe(words);
  });
});
