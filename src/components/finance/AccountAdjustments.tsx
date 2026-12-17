import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown, Landmark, Pencil, Plus, Undo2 } from "lucide-react";
import { format, parseISO, subDays } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  adjustmentPreview,
  financeAccountBalance,
  financeAdjustmentAmount,
  type BalanceAdjustment,
  type FinanceAccount,
} from "@/lib/office-finance";
import {
  currency,
  displayDate,
  fieldClass,
  financeRpc,
  isoToday,
  type OfficeFinanceData,
} from "@/lib/office-finance-data";
import { FinanceActionDialog, type FinanceAction } from "./FinanceActionDialog";

type Kind = BalanceAdjustment["kind"];
type AccountProps = {
  account: FinanceAccount;
  ledger: OfficeFinanceData;
  refresh: () => Promise<void>;
};

export function AdjustmentHistory({ account, ledger, refresh }: AccountProps) {
  const [action, setAction] = useState<FinanceAction | null>(null);
  if (!account.adjustments?.length) return null;
  const undo = (item: BalanceAdjustment) => {
    const projected = financeAccountBalance(
      { ...account, adjustments: account.adjustments?.filter((row) => row.id !== item.id) },
      ledger.entries,
      ledger.settlements,
      ledger.transfers,
      isoToday(),
    );
    setAction({
      title: "Estornar ajuste de saldo",
      explanation: `${account.name} · ${displayDate(item.effective_on)} · ${item.reason}. Saldo de hoje após o estorno: ${currency(projected)}.`,
      needsReason: true,
      confirmLabel: "Estornar ajuste",
      destructive: true,
      successMessage: "Ajuste estornado.",
      run: (reason) =>
        financeRpc("office_finance_reverse_balance_adjustment", {
          p_id: item.id,
          p_reason: reason,
        }),
    });
  };
  return (
    <>
      <details className="rounded-xl border bg-muted/20 px-4 text-sm">
        <summary className="cursor-pointer py-3 font-medium">
          Ajustes da conta ({account.adjustments.length})
        </summary>
        <ul className="max-h-72 divide-y overflow-auto">
          {account.adjustments.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="min-w-0 flex-1 basis-52 break-words">
                <p className="font-medium">
                  {displayDate(item.effective_on)} ·{" "}
                  {item.kind === "opening" ? "Saldo inicial" : "Entrada manual"} ·{" "}
                  {currency(item.amount_cents)}
                </p>
                <p className="text-muted-foreground">{item.reason}</p>
                {item.reversed_at && (
                  <p className="text-muted-foreground">Estornado · {item.reversal_reason}</p>
                )}
              </div>
              {!item.reversed_at && account.can_adjust && (
                <Button size="sm" variant="outline" onClick={() => undo(item)}>
                  <Undo2 />
                  Estornar
                </Button>
              )}
            </li>
          ))}
        </ul>
      </details>
      {action && (
        <FinanceActionDialog action={action} close={() => setAction(null)} refresh={refresh} />
      )}
    </>
  );
}

export function AccountActions({
  account,
  ledger,
  refresh,
  edit,
}: AccountProps & { edit: () => void }) {
  const [kind, setKind] = useState<Kind | null>(null);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            Ações da conta <ChevronDown className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={edit}>
            <Pencil />
            Editar conta
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setKind("opening")}>
            <Landmark />
            Editar saldo inicial
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setKind("credit")}>
            <Plus />
            Registrar entrada manual
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {kind && (
        <AdjustmentEditor
          account={account}
          ledger={ledger}
          refresh={refresh}
          kind={kind}
          close={() => setKind(null)}
        />
      )}
    </>
  );
}

function AdjustmentEditor({
  account,
  ledger,
  refresh,
  kind,
  close,
}: AccountProps & { kind: Kind; close: () => void }) {
  const today = isoToday();
  const opening = kind === "opening";
  const [id] = useState(() => crypto.randomUUID());
  const [date, setDate] = useState(today);
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const cents = financeAdjustmentAmount(value, kind);
  const validDate = date && date >= account.opening_date && date <= today;
  const duplicate = account.adjustments?.some(
    (item) =>
      !item.reversed_at &&
      item.kind === kind &&
      item.effective_on === date &&
      (opening ||
        (item.amount_cents === cents && item.reason.toLowerCase() === reason.trim().toLowerCase())),
  );
  const preview =
    validDate && cents !== null
      ? adjustmentPreview(account, ledger, date, kind, cents, today)
      : null;
  const previous = validDate ? displayDate(format(subDays(parseISO(date), 1), "yyyy-MM-dd")) : "";
  const error = !validDate
    ? "Escolha uma data entre a abertura da conta e hoje."
    : duplicate
      ? "Já existe esse ajuste na data. Confira os ajustes da conta e estorne o anterior se precisar corrigi-lo."
      : value && cents === null
        ? opening
          ? "Informe um saldo válido, inclusive zero ou negativo."
          : "Informe uma entrada maior que zero."
        : null;
  const save = useMutation({
    mutationFn: async () => {
      if (error || !preview || cents === null || !reason.trim())
        throw new Error("Confira os campos do ajuste.");
      await financeRpc("office_finance_adjust_balance", {
        p_id: id,
        p_account: account.id,
        p_kind: kind,
        p_date: date,
        p_amount: cents,
        p_reason: reason.trim(),
        p_expected: preview.before,
      });
    },
    onSuccess: async () => {
      await refresh();
      close();
      toast.success(opening ? "Saldo inicial atualizado." : "Entrada manual registrada.");
    },
    onError: async (failure: Error) => {
      toast.error(failure.message || "Não foi possível salvar o ajuste.");
      await refresh();
    },
  });
  const disabled = save.isPending || Boolean(error) || !preview || !reason.trim();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disabled) save.mutate();
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !save.isPending) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{opening ? "Editar saldo inicial" : "Registrar entrada manual"}</DialogTitle>
          <DialogDescription className="break-words">{account.name}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid min-w-0 gap-4">
          <p className="text-sm text-muted-foreground">
            {opening
              ? "Defina o saldo antes dos movimentos do dia escolhido. O histórico anterior será preservado."
              : "Some um valor ao saldo desta conta sem registrar receita ou movimentar outra conta."}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={fieldClass}>
              {opening ? "Início dos lançamentos" : "Data da entrada"}
              <Input
                type="date"
                name="date"
                required
                min={account.opening_date}
                max={today}
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            <label className={fieldClass}>
              {opening
                ? previous
                  ? "Saldo final em " + previous
                  : "Saldo inicial (R$)"
                : "Valor da entrada (R$)"}
              <Input
                name="amount"
                required
                inputMode={opening ? "text" : "decimal"}
                placeholder="0,00"
                value={value}
                onChange={(event) => setValue(event.target.value)}
              />
            </label>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {preview && !error && (
            <div className="space-y-2 rounded-xl border bg-muted/30 p-3 text-sm" aria-live="polite">
              <dl className="space-y-2 tabular-nums">
                <div className="flex flex-wrap justify-between gap-x-2">
                  <dt>{opening ? "Abertura anterior" : "Saldo no dia"}</dt>
                  <dd>{currency(preview.before)}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2">
                  <dt>{opening ? "Diferença" : "Entrada manual"}</dt>
                  <dd>{currency(preview.delta)}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2 font-semibold">
                  <dt>{opening ? "Nova abertura" : "Saldo após entrada"}</dt>
                  <dd>{currency(preview.after)}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2 border-t pt-2 font-semibold text-primary">
                  <dt>Saldo de hoje após ajuste</dt>
                  <dd>{currency(preview.projected)}</dd>
                </div>
              </dl>
              {preview.nextOpening && (
                <p className="text-xs text-muted-foreground">
                  A partir de {displayDate(preview.nextOpening)}, vale o saldo inicial já definido
                  nessa data.
                </p>
              )}
            </div>
          )}
          <label className={fieldClass}>
            Motivo do ajuste
            <Textarea
              name="reason"
              required
              maxLength={500}
              placeholder="Descreva o motivo para o histórico"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={save.isPending} onClick={close}>
              Cancelar
            </Button>
            <Button disabled={disabled}>
              {save.isPending
                ? "Salvando…"
                : opening
                  ? "Salvar saldo inicial"
                  : "Registrar entrada"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
