import { differenceInCalendarDays, parseISO } from "date-fns";
import type { FinanceEntry } from "./office-finance";
import type { BankTransaction } from "./office-bank";

export function reconciliationEntries(
  entries: FinanceEntry[],
  transaction: BankTransaction,
  search = "",
) {
  const kind = transaction.amount_cents > 0 ? "income" : "expense";
  const amount = Math.abs(transaction.amount_cents);
  const query = search.toLocaleLowerCase("pt-BR").trim();
  return entries
    .filter(
      (entry) =>
        entry.kind === kind &&
        !entry.cancelled_at &&
        entry.amount_cents > entry.settled_cents &&
        (!query ||
          [entry.description, entry.supplier, entry.counterparty_name, entry.category]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase("pt-BR")
            .includes(query)),
    )
    .sort((a, b) => {
      const exact = (entry: FinanceEntry) =>
        Number(entry.amount_cents - entry.settled_cents !== amount);
      return (
        exact(a) - exact(b) ||
        Math.abs(differenceInCalendarDays(parseISO(a.due_date), parseISO(transaction.booked_on))) -
          Math.abs(
            differenceInCalendarDays(parseISO(b.due_date), parseISO(transaction.booked_on)),
          ) ||
        a.id.localeCompare(b.id)
      );
    });
}

export type CompositionOption = {
  id: string; kind: "entry" | "settlement"; day: string; cents: number;
  description: string; party: string | null; assign_account: boolean;
};

// Suggest exact pairs or triples. The full list remains available for manual selection.
export function sameDayCombination(options: CompositionOption[], day: string, total: number) {
  const rows = options.filter(o => o.day === day && o.cents < total)
    .sort((a,b) => Number(a.kind === "entry") - Number(b.kind === "entry")).slice(0,100);
  for (let i=0;i<rows.length;i++)
    for (let j=i+1;j<rows.length;j++)
      if (rows[i].cents+rows[j].cents===total) return [rows[i],rows[j]];
  for (let i=0;i<rows.length;i++) {
    const seen = new Map<number, CompositionOption>();
    for (let j=i+1;j<rows.length;j++) {
      const match=seen.get(total-rows[i].cents-rows[j].cents);
      if (match) return [rows[i],match,rows[j]];
      seen.set(rows[j].cents,rows[j]);
    }
  }
  return [];
}
