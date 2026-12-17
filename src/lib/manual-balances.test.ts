import { describe, expect, it } from "vitest";
import {
  adjustmentPreview,
  financeAccountBalance,
  financeAdjustmentAmount,
  financeBalanceSeries,
  statementAdjustments,
  type BalanceAdjustment,
  type FinanceAccount,
} from "./office-finance";

const date = (day: number) => "2026-12-" + String(day).padStart(2, "0");
const account: FinanceAccount = {
  id: "manual",
  name: "Conta manual",
  active: true,
  opening_date: date(1),
  opening_cents: -1326525,
};
const empty = { entries: [], settlements: [], transfers: [] };
function adjustment(
  kind: BalanceAdjustment["kind"],
  day: number,
  amount: number,
): BalanceAdjustment {
  return {
    id: kind + day,
    account_id: account.id,
    kind,
    effective_on: date(day),
    amount_cents: amount,
    reason: "Conferência do saldo",
    created_at: date(day),
    created_by: "admin",
    reversed_at: null,
    reversed_by: null,
    reversal_reason: null,
  };
}

describe("manual balances", () => {
  it("distinguishes an absolute opening from a credit on a negative account", () => {
    expect(adjustmentPreview(account, empty, date(17), "opening", 1100000, date(17))).toMatchObject(
      { before: -1326525, delta: 2426525, projected: 1100000 },
    );
    expect(adjustmentPreview(account, empty, date(17), "credit", 1100000, date(17))).toMatchObject({
      before: -1326525,
      delta: 1100000,
      projected: -226525,
    });
    expect(financeAdjustmentAmount("11.000,00", "credit")).toBe(1100000);
    expect(financeAdjustmentAmount("-1.234,56", "opening")).toBe(-123456);
    expect(financeAdjustmentAmount("0,00", "opening")).toBe(0);
    for (const invalid of ["0", "-10", "", "10,001", "1,2,3", "R$ 9000000000,01"]) {
      expect(financeAdjustmentAmount(invalid, "credit")).toBeNull();
    }
  });
  it("keeps pre-reset history and includes same-day transfers and credits exactly once in balances and exports", () => {
    const adjusted = {
      ...account,
      opening_cents: 500,
      adjustments: [
        adjustment("opening", 6, 3000),
        adjustment("credit", 6, 400),
        adjustment("opening", 3, -300),
        adjustment("credit", 2, 1200),
        { ...adjustment("credit", 4, 4000), reversed_at: date(5) },
      ],
    };
    const transfers = [1, 3, 6].map((day) => ({
      id: String(day),
      from_account: account.id,
      to_account: "bank",
      transferred_on: date(day),
      description: "Transferência",
      amount_cents: 100,
    }));
    const ledger = { ...empty, transfers };
    const series = financeBalanceSeries([adjusted], [], [], transfers, date(7), 7);
    expect(series.map((point) => point.cents)).toEqual([400, 1600, -400, -400, -400, 3300, 3300]);
    const rows = statementAdjustments([adjusted], ledger, "2026-12");
    expect(rows.reduce((sum, row) => sum + row.amount, 0) - 300).toBe(3300);
    expect(rows.find((row) => row.id === "opening6")?.amount).toBe(3400);
    expect(adjustmentPreview(adjusted, ledger, date(5), "credit", 700, date(7))).toMatchObject({
      after: 300,
      projected: 3300,
      nextOpening: date(6),
    });
    adjusted.adjustments[0].reversed_at = date(7);
    expect(financeAccountBalance(adjusted, [], [], transfers, date(7))).toBe(-100);
  });
  it("replaces the first day opening without modifying the original value", () => {
    const adjusted = { ...account, adjustments: [adjustment("opening", 1, 0)] };
    expect(financeAccountBalance(adjusted, [], [], [], date(1))).toBe(0);
    expect(statementAdjustments([adjusted], empty, "2026-12").map((row) => row.amount)).toEqual([
      -1326525, 1326525,
    ]);
    expect(financeAccountBalance(account, [], [], [], date(1))).toBe(-1326525);
  });
});
