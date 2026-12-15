import { describe, expect, it } from "vitest";
import { bankHistoryGroup } from "./office-bank";
import {
  financeDre,
  financePlanSort,
  type FinanceRegister as PlanItem,
  financeCents,
  financeEntrySearch,
  ledgerPartyKey,
  financeInstallments,
  financeRecurrences,
  financeStatus,
  financeTotals,
  financeOrderTotal,
  financeSettlementAmounts,
  financeLedgerBuckets,
  type FinanceEntry,
} from "./office-finance";

const entry: FinanceEntry = {
  id: "honorario",
  kind: "income",
  description: "Honorários",
  category: "Honorários",
  supplier: null,
  notes: null,
  client_id: "cliente",
  process_id: null,
  installment: 1,
  installment_count: 1,
  competence_date: "2026-01-25",
  due_date: "2026-02-28",
  amount_cents: 10000,
  settled_cents: 2500,
};

describe("office finance", () => {
  it("filters by the imported party even without a client ID and keeps namesakes distinct", () => {
    const imported = { ...entry, client_id: null, counterparty_name: "CAFÉ DA SERRA" };
    expect(ledgerPartyKey(imported)).toBe("party:cafe da serra");
    expect(ledgerPartyKey({ ...imported, client_id: "cliente" })).toBe("cliente");
    expect(ledgerPartyKey({ ...imported, counterparty_name: null })).toBe("");
  });
  it("searches imported names even when a different client name is linked", () => {
    const imported = { ...entry, description: "Venda 12", counterparty_name: "CAFÉ DA SERRA" };
    for (const query of ["cafe da", "  CAFÉ-da serra ", "serra venda", "cliente atual"]) {
      expect(financeEntrySearch(query)(imported, "Cliente atual")).toBe(true);
    }
    expect(financeEntrySearch("cafe inexistente")(imported, "Cliente atual")).toBe(false);
    expect(financeEntrySearch("cafe")(imported)).toBe(true);
  });
  it("separates the principal consumed from cash with interest and discounts", () => {
    expect(financeSettlementAmounts(6000, 100, 0, 500, 10000)).toEqual({
      principal_cents: 6000, interest_cents: 100, fine_cents: 0,
      discount_cents: 500, amount_cents: 5600, fee_cents: 0,
    });
    expect(() => financeSettlementAmounts(6000, 0, 0, 0, 5000)).toThrow();
    expect(() => financeSettlementAmounts(100, 0, 0, 101, 100)).toThrow();
    expect(() => financeSettlementAmounts(100, -1, 0, 0, 100)).toThrow();
  });
  it("settles the full principal while recognizing only the net card deposit", () => {
    const received = financeSettlementAmounts(750000, 0, 0, 0, 750000, { unit: "percent", value: "1,33" });
    expect(received).toEqual({
      principal_cents: 750000, fee_cents: 9975, amount_cents: 740025,
      interest_cents: 0, fine_cents: 0, discount_cents: 0,
    });
    expect(financeSettlementAmounts(750000, 0, 0, 0, 750000, { unit: "amount", value: "99,75" })).toEqual(received);
    const settled = { ...entry, amount_cents: 750000, settled_cents: received.principal_cents };
    const payment = { ...received, entry_id: entry.id, id: "card", settled_on: "2026-12-15" };
    const { buckets } = financeLedgerBuckets([settled], [payment], "2026-12-15");
    expect(buckets.settled).toEqual({ cents: 740025, count: 1 });
    expect(buckets.overdue.cents).toBe(0);
    expect(financeStatus(settled, "2026-12-15")).toBe("Quitado");
  });
  it("calculates the tariff on the adjusted partial payment and rounds once to the cent", () => {
    const partial = financeSettlementAmounts(5000, 100, 50, 200, 10000, { unit: "percent", value: "1.00%" });
    expect(partial).toMatchObject({ principal_cents: 5000, fee_cents: 50, discount_cents: 200, amount_cents: 4900 });
    for (const value of ["-2", "100", "0,00001", "abc", "99,9999"]) {
      expect(() => financeSettlementAmounts(100, 0, 0, 0, 100, { unit: "percent", value })).toThrow();
    }
    for (const value of ["-1", "1,00", "2,00", "inválido"]) {
      expect(() => financeSettlementAmounts(100, 0, 0, 0, 100, { unit: "amount", value })).toThrow();
    }
  });
  it("counts partial cash and outstanding principal, excluding reversals and disregarded titles", () => {
    const partial = { ...entry, settled_cents: 6000 };
    const full = { ...entry, id: "full", settled_cents: 10000 };
    const lost = { ...entry, id: "lost", settled_cents: 0, cancelled_at: "2026-03-01", source_status: "Perdido/Desconsiderado" };
    const payments = [
      { id: "p", entry_id: partial.id, amount_cents: 5600, settled_on: "2026-03-01" },
      { id: "f", entry_id: full.id, amount_cents: 10200, settled_on: "2026-03-01" },
      { id: "r", entry_id: partial.id, amount_cents: 100, settled_on: "2026-03-01", reversed_at: "2026-03-01" },
    ];
    const { buckets } = financeLedgerBuckets([partial, full, lost], payments, "2026-03-01");
    expect(buckets.all).toEqual({ cents: 19800, count: 3 });
    expect(buckets.settled).toEqual({ cents: 15800, count: 2 });
    expect(buckets.overdue).toEqual({ cents: 4000, count: 1 });
    expect(financeStatus(lost, "2026-03-01")).toBe("Desconsiderado");
  });
  it("calculates item totals in cents and rejects discounts or quantities that cannot be financed", () => {
    expect(
      financeOrderTotal(
        [
          { quantity: 3, unit_cents: 3333 },
          { quantity: 1, unit_cents: 1 },
        ],
        500,
      ),
    ).toEqual({ gross: 10000, discount: 500, total: 9500 });
    expect(() => financeOrderTotal([{ quantity: 1, unit_cents: 100 }], 100)).toThrow();
    expect(() => financeOrderTotal([{ quantity: 1.5, unit_cents: 100 }], 0)).toThrow();
    expect(() => financeOrderTotal([{ quantity: 10000, unit_cents: 2147483647 }], 0)).toThrow();
    expect(() => financeOrderTotal([{ quantity: 1, unit_cents: 100 }], -1)).toThrow();
    expect(() => financeOrderTotal([], 0)).toThrow();
  });
  it("records the full Brazilian-formatted amount on a single due date", () => {
    for (const input of ["2.650,00", "R$ 2.650,00", "2.650", "2650", "2650,00", "2650.00"]) {
      expect(financeInstallments(financeCents(input), 1, "2026-12-01")).toEqual([
        { installment: 1, installment_count: 1, amount_cents: 265000, due_date: "2026-12-01" },
      ]);
    }
    expect(financeCents("21.474.836,47")).toBe(2147483647);
    expect(financeCents("1.234,5")).toBe(123450);
    for (const input of ["", "0,00", "21.474.836,48", "26.50,00", "2,650.00", "2.650,001"]) {
      expect(() => financeInstallments(financeCents(input), 1, "2026-12-01")).toThrow(/valor total/);
    }
  });

  it("allocates every cent and preserves the original day when possible", () => {
    const rows = financeInstallments(financeCents("100,00"), 3, "2026-01-31");
    expect(rows.map((row) => row.amount_cents)).toEqual([3334, 3333, 3333]);
    expect(rows.map((row) => row.due_date)).toEqual(["2026-01-31", "2026-02-28", "2026-03-31"]);
    expect(() => financeInstallments(2, 3, "2026-01-31")).toThrow();
    expect(financeCents("10,001")).toBe(0);
  });

  it("separates accrual from partial cash settlements", () => {
    const payments = [
      { id: "baixa", entry_id: entry.id, amount_cents: 2500, settled_on: "2026-03-01" },
    ];
    expect(financeTotals([entry], payments, "2026-01", "competence").income).toBe(10000);
    expect(financeTotals([entry], payments, "2026-01", "cash").income).toBe(0);
    expect(financeTotals([entry], payments, "2026-03", "cash").income).toBe(2500);
    expect(financeStatus(entry, "2026-03-01")).toBe("Parcial em atraso");
  });
});

describe("finance account balances and exports", () => {
  it("keeps opening balance, transfers and settlements separate from revenue totals", async () => {
    const { financeAccountBalance, financeCsv, financeDailyFlow } =
      await import("./office-finance");
    const payment = {
      id: "payment",
      entry_id: entry.id,
      amount_cents: 2500,
      settled_on: "2026-03-01",
      account_id: "bank",
    };
    const account = {
      id: "bank",
      name: "Conta",
      opening_cents: 1000,
      opening_date: "2026-01-01",
      active: true,
    };
    const transfer = {
      id: "transfer",
      from_account: "bank",
      to_account: "cash",
      amount_cents: 500,
      transferred_on: "2026-03-01",
      description: "Registro",
    };
    expect(financeAccountBalance(account, [entry], [payment], [transfer], "2026-03-01")).toBe(3000);
    expect(
      financeAccountBalance(
        account,
        [entry],
        [{ ...payment, reversed_at: "2026-03-01" }],
        [transfer],
        "2026-03-01",
      ),
    ).toBe(500);
    expect(financeDailyFlow([entry], [payment], "2026-03")[0].income).toBe(2500);
    expect(financeDailyFlow([{ ...entry, cancelled_at: "2026-02-01" }], [], "2026-02")).toEqual([]);
    expect(financeCsv([["=HYPERLINK(1)", "-20,50", 'Nome "citado"']])).toContain(
      '"' + "'=HYPERLINK(1)" + '";"-20,50";"Nome ""citado"""',
    );
  });
});

describe("chart of accounts and DRE", () => {
  const plan = (code: string, name: string, nature: "income" | "expense"): PlanItem => ({
    id: code,
    kind: "category",
    name,
    code,
    nature,
    contact: null,
    notes: null,
    active: true,
  });
  const registers = [
    plan("2", "Despesas", "expense"),
    plan("2.10", "Marketing", "expense"),
    plan("2.2", "Ocupação", "expense"),
    plan("2.2.01", "Aluguel", "expense"),
    plan("1", "Receitas", "income"),
    plan("1.1", "Honorários", "income"),
  ];

  it("orders codes numerically, so 2.2 comes before 2.10", () => {
    expect([...registers].sort(financePlanSort).map((item) => item.code)).toEqual([
      "1",
      "1.1",
      "2",
      "2.2",
      "2.2.01",
      "2.10",
    ]);
  });

  it("adds sub-accounts into their group and keeps categories outside the plan", () => {
    const entry = (id: string, kind: "income" | "expense", category: string, cents: number) => ({
      id,
      kind,
      description: id,
      category,
      supplier: null,
      notes: null,
      client_id: null,
      process_id: null,
      installment: 1,
      installment_count: 1,
      competence_date: "2026-11-05",
      due_date: "2026-11-05",
      amount_cents: cents,
      settled_cents: cents,
    });
    const entries = [
      entry("a", "income", "Honorários", 10000),
      entry("b", "expense", "Aluguel", 3000),
      entry("c", "expense", "Cafezinho", 500),
    ];
    const settlements = entries.map((e) => ({
      id: "s" + e.id,
      entry_id: e.id,
      amount_cents: e.amount_cents,
      settled_on: "2026-11-05",
    }));
    const dre = financeDre(entries, settlements, registers, ["2026-10", "2026-11"], "cash");
    expect(dre.income.total).toEqual([0, 10000]);
    expect(dre.expense.rows.map((row) => [row.name, row.group, row.values[1]])).toEqual([
      ["Ocupação", true, 3000],
      ["Aluguel", false, 3000],
      ["Cafezinho", false, 500],
    ]);
    expect(dre.result).toEqual([0, 6500]);
  });

  it("groups bank descriptions by their first words", () => {
    expect(bankHistoryGroup("PIX RECEBIDO 12/11 FULANO")).toBe("PIX recebido");
    expect(bankHistoryGroup("APLICAÇÃO RDC")).toBe("Aplicação RDC");
    expect(bankHistoryGroup("123")).toBe("Sem histórico");
  });
});

describe("bank descriptions", () => {
  it("turns raw Sicoob histories into a readable title and counterpart", async () => {
    const { bankDescriptionParts } = await import("./office-bank");
    expect(
      bankDescriptionParts(
        "PIX RECEBIDO - OUTRA IF · Recebimento Pix|@ANA PAULA DA CRUZ MAGALHAES|@***.661.831-**|@",
      ),
    ).toEqual({ title: "PIX recebido - outra IF", detail: "Ana Paula da Cruz Magalhaes" });
    expect(bankDescriptionParts("RESGATE RDC AUTOMÁTICO")).toEqual({
      title: "Resgate RDC automático",
      detail: "",
    });
  });
});

describe("recurring finance schedules", () => {
  const base = { cents: 10000, frequency: "monthly" as const, dueDate: "2026-01-31", competenceDate: "2026-01-15", count: 3 };
  it("repeats full amounts and anchors month ends without date drift", () => {
    const rows = financeRecurrences(base);
    expect(rows.map(row => row.amount_cents)).toEqual([10000,10000,10000]);
    expect(rows.map(row => row.due_date)).toEqual(["2026-01-31","2026-02-28","2026-03-31"]);
    expect(rows.map(row => row.competence_date)).toEqual(["2026-01-15","2026-02-15","2026-03-15"]);
    expect(rows[2]).toMatchObject({ installment: 3, installment_count: 3, recurrence_frequency: "monthly" });
  });
  it("includes the end date and stops before the following occurrence", () => {
    expect(financeRecurrences({...base, count: undefined, until: "2026-03-30"})).toHaveLength(2);
    expect(financeRecurrences({...base, count: undefined, until: "2026-03-31"})).toHaveLength(3);
  });
  it("supports weekly, fortnightly, quarterly and yearly schedules", () => {
    expect(financeRecurrences({...base, frequency: "weekly"})[1].due_date).toBe("2026-02-07");
    expect(financeRecurrences({...base, frequency: "fortnightly"})[1].due_date).toBe("2026-02-14");
    expect(financeRecurrences({...base, frequency: "quarterly"})[1].due_date).toBe("2026-04-30");
    expect(financeRecurrences({...base, frequency: "yearly", dueDate: "2024-02-29", count: 5})[4].due_date).toBe("2028-02-29");
  });
  it("rejects invalid dates, amounts, limits and reversed ranges", () => {
    for (const extra of [{cents: 0}, {cents: 1.5}, {count: 121}, {count: 0}, {count: 2.5},
      {dueDate: "2026-02-30"}, {competenceDate: "bad"}, {until: "2026-01-01"},
      {until: "2050-01-01"}, {frequency: "unknown"}]) {
      expect(() => financeRecurrences({...base, ...extra} as typeof base)).toThrow();
    }
  });
});
