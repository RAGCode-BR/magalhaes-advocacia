import { useState } from "react";
import { SuggestInput } from "@/components/SuggestInput";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { financeCents, financeInstallments, type FinanceEntry, type FinanceRegister } from "@/lib/office-finance";
import { currency, displayDate, fieldClass, financeRpc, selectClass } from "@/lib/office-finance-data";

export function FinanceEntryEditor({
  entry: initialEntry,
  registers,
  close,
  refresh,
}: {
  entry: FinanceEntry;
  registers: FinanceRegister[];
  close: () => void;
  refresh: () => Promise<void>;
}) {
  const [entry] = useState(initialEntry);
  const [split, setSplit] = useState(false);
  const [count, setCount] = useState("2");
  const [due, setDue] = useState(entry.due_date);
  const [amountText, setAmountText] = useState((entry.amount_cents / 100).toFixed(2).replace(".", ","));
  const remaining = entry.amount_cents - entry.settled_cents;
  const single = entry.installment_count === 1 && !entry.recurrence_frequency;
  const maxCount = Math.min(remaining, entry.settled_cents > 0 ? 119 : 120);
  const canSplit = single && maxCount >= 2;
  let schedule: ReturnType<typeof financeInstallments> = [];
  if (split && due && Number.isInteger(Number(count)) && Number(count) >= 2 && Number(count) <= maxCount) {
    schedule = financeInstallments(remaining, Number(count), due);
  }
  const mutation = useMutation({
    mutationFn: async (form: FormData) => {
      const value = (key: string) => String(form.get(key) ?? "").trim();
      const amount = financeCents(value("amount"));
      if (!amount || amount < entry.settled_cents)
        throw new Error("O valor deve ser positivo e cobrir as baixas registradas.");
      await financeRpc("office_finance_edit_entry", {
        target: entry.id,
        data: {
          expected_updated_at: entry.updated_at,
          ...(split ? { split_count: Number(count) } : {}),
          description: value("description"),
          category: value("category"),
          supplier: value("supplier"),
          notes: value("notes"),
          cost_center: value("cost_center"),
          amount_cents: amount,
          due_date: value("due"),
          competence_date: value("competence"),
        },
      });
    },
    onSuccess: async () => {
      await refresh();
      close();
      toast.success(split ? "Parcelamento salvo." : "Lançamento atualizado.");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Não foi possível atualizar.");
      if (error.message?.includes("Este lançamento mudou")) void refresh();
    },
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Editar lançamento</DialogTitle>
          <DialogDescription>
            {split ? "Confira os valores e vencimentos antes de confirmar o parcelamento." : "As alterações ficam registradas no histórico do lançamento."}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (!mutation.isPending) mutation.mutate(new FormData(event.currentTarget));
          }}
        >
          {single && (
            <label className={fieldClass}>
              Tipo de lançamento
              <select className={selectClass} value={split ? "installments" : "single"}
                onChange={event => setSplit(event.target.value === "installments")}>
                <option value="single">Avulso</option>
                <option value="installments" disabled={!canSplit}>Parcelado</option>
              </select>
              {!canSplit && <span className="text-xs font-normal text-muted-foreground">
                {remaining === 0 ? "Lançamento quitado. O saldo em aberto é zero." : "O saldo precisa comportar pelo menos duas parcelas de R$ 0,01."}
              </span>}
            </label>
          )}
          <label className={fieldClass}>
            Descrição
            <Input name="description" required maxLength={200} defaultValue={entry.description} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={fieldClass}>
              Valor em R$
              <Input
                name="amount"
                inputMode="decimal"
                required
                readOnly={split}
                value={split ? (entry.amount_cents / 100).toFixed(2).replace(".", ",") : amountText}
                onChange={event => setAmountText(event.target.value)}
              />
            </label>
            <label className={fieldClass}>
              Categoria
              <SuggestInput
                name="category"
                options={registers
                  .filter((item) => item.kind === "category" && item.active)
                  .map((item) => item.name)}
                required
                maxLength={100}
                defaultValue={entry.category}
              />
            </label>
            <label className={fieldClass}>
              {split ? "Primeiro vencimento das parcelas" : "Vencimento"}
              <Input type="date" name="due" required value={due} onChange={event => setDue(event.target.value)} />
            </label>
            <label className={fieldClass}>
              Competência
              <Input type="date" name="competence" required defaultValue={entry.competence_date} />
            </label>
            <label className={fieldClass}>
              Centro de custo
              <SuggestInput
                name="cost_center"
                options={registers
                  .filter((item) => item.kind === "cost_center" && item.active)
                  .map((item) => item.name)}
                maxLength={160}
                defaultValue={entry.cost_center ?? ""}
              />
            </label>
            {entry.kind === "expense" && (
              <label className={fieldClass}>
                Fornecedor
                <SuggestInput
                  name="supplier"
                  options={registers
                    .filter((item) => item.kind === "supplier" && item.active)
                    .map((item) => item.name)}
                  maxLength={160}
                  defaultValue={entry.supplier ?? ""}
                />
              </label>
            )}
          </div>
          <label className={fieldClass}>
            Observações
            <Textarea name="notes" maxLength={4000} defaultValue={entry.notes ?? ""} />
          </label>
          {split && (
            <div className="space-y-3 rounded-lg border p-3">
              <label className={fieldClass}>
                Quantidade de parcelas mensais do saldo
                <Input type="number" min={2} max={maxCount} required value={count}
                  onChange={event => setCount(event.target.value)} />
              </label>
              {entry.settled_cents > 0 && <p className="text-sm">
                O valor já baixado de {currency(entry.settled_cents)} fica na primeira parcela.
              </p>}
              <p className="text-sm font-medium">Saldo a parcelar · {currency(remaining)}</p>
              <ol className="max-h-44 overflow-auto text-sm" aria-label="Prévia das parcelas">
                {schedule.map(item => <li key={item.installment} className="flex justify-between gap-2 border-b py-1">
                  <span>{item.installment + Number(entry.settled_cents > 0)}/{item.installment_count + Number(entry.settled_cents > 0)} · {displayDate(item.due_date)}</span>
                  <span>{currency(item.amount_cents)}</span>
                </li>)}
              </ol>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={mutation.isPending} onClick={close}>
              Cancelar
            </Button>
            <Button disabled={mutation.isPending || (split && !schedule.length)}>
              {mutation.isPending ? "Salvando…" : split ? "Confirmar parcelamento" : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
