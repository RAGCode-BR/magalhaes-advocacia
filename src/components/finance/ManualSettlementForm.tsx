import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  financeCents,
  financePaymentMethods,
  financeSettlementAmounts,
  parseFinanceCents,
  type FinanceAccount,
  type FinanceCardFee,
  type FinanceKind,
} from "@/lib/office-finance";
import { currency, fieldClass, selectClass } from "@/lib/office-finance-data";

type Method = keyof typeof financePaymentMethods;
export type ManualSettlement = ReturnType<typeof financeSettlementAmounts> & {
  payment_method: Method;
  account_id: string | null;
  settled_on: string;
};

const adjustments = { interest: "Juros", fine: "Multa", discount: "Desconto" };

function adjustment(value: string) {
  if (!value.trim()) return 0;
  const cents = parseFinanceCents(value);
  if (cents === null) throw new Error("Confira os valores de juros, multa e desconto.");
  return cents;
}

export function ManualSettlementForm({
  kind,
  remaining,
  accounts,
  today,
  pending,
  register,
}: {
  kind: FinanceKind;
  remaining: number;
  accounts: FinanceAccount[];
  today: string;
  pending: boolean;
  register: (settlement: ManualSettlement) => void;
}) {
  const [method, setMethod] = useState<Method>("pix");
  const [amount, setAmount] = useState(() => (remaining / 100).toFixed(2).replace(".", ","));
  const [changes, setChanges] = useState({ interest: "", fine: "", discount: "" });
  const [fee, setFee] = useState<FinanceCardFee>({ unit: "percent", value: "" });
  const card = kind === "income" && (method === "debit_card" || method === "credit_card");
  let amounts: ReturnType<typeof financeSettlementAmounts> | undefined;
  let error: string | undefined;
  try {
    const principal = financeCents(amount);
    if (!principal || principal > remaining)
      throw new Error("Informe um valor dentro do saldo em aberto.");
    amounts = financeSettlementAmounts(
      principal,
      adjustment(changes.interest),
      adjustment(changes.fine),
      adjustment(changes.discount),
      remaining,
      card ? fee : undefined,
    );
  } catch (reason) {
    error = reason instanceof Error ? reason.message : "Confira os valores da baixa.";
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !amounts) return;
    const form = new FormData(event.currentTarget);
    register({
      ...amounts,
      payment_method: method,
      account_id: String(form.get("account") || "") || null,
      settled_on: String(form.get("date")),
    });
  }

  return (
    <form className="grid min-w-0 gap-3 rounded-lg border p-3" onSubmit={submit}>
      <h3 className="font-medium">Registrar baixa manual</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={fieldClass}>
          Principal da parcela em R$
          <Input
            name="amount"
            required
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>
        <label className={fieldClass}>
          Data da baixa
          <Input name="date" type="date" required max={today} defaultValue={today} />
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(adjustments).map(([name, label]) => (
          <label key={name} className={fieldClass}>
            {label} (R$)
            <Input
              name={name}
              inputMode="decimal"
              placeholder="0,00"
              value={changes[name as keyof typeof changes]}
              onChange={(event) => setChanges({ ...changes, [name]: event.target.value })}
            />
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        O principal reduz o saldo da parcela. Juros e multa aumentam o valor pago. O desconto reduz
        esse valor.
      </p>
      <label className={fieldClass}>
        Conta de recebimento ou pagamento
        <select name="account" className={selectClass} defaultValue="">
          <option value="">Sem conta informada</option>
          {accounts
            .filter((account) => account.active)
            .map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
        </select>
      </label>
      <label className={fieldClass}>
        Forma de pagamento
        <select
          name="method"
          className={selectClass}
          value={method}
          onChange={(event) => {
            setMethod(event.target.value as Method);
            setFee({ ...fee, value: "" });
          }}
        >
          {Object.entries(financePaymentMethods).map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {card && (
        <fieldset className="min-w-0 space-y-2 rounded-xl border bg-muted/30 p-3">
          <legend className="px-1 text-sm font-medium">Tarifa da maquininha</legend>
          <div className="grid gap-2 min-[440px]:grid-cols-2">
            <label className={fieldClass}>
              Informar em
              <select
                name="feeUnit"
                className={selectClass}
                value={fee.unit}
                onChange={(event) =>
                  setFee({ unit: event.target.value as FinanceCardFee["unit"], value: "" })
                }
              >
                <option value="percent">Percentual (%)</option>
                <option value="amount">Reais (R$)</option>
              </select>
            </label>
            <label className={fieldClass}>
              {fee.unit === "percent" ? "Taxa (%)" : "Tarifa (R$)"}
              <Input
                name="fee"
                inputMode="decimal"
                placeholder="0,00"
                value={fee.value}
                onChange={(event) => setFee({ ...fee, value: event.target.value })}
              />
            </label>
          </div>
          {amounts && (
            <dl className="space-y-1 text-sm tabular-nums" aria-live="polite">
              <div className="flex flex-wrap justify-between gap-x-2">
                <dt>Pago pelo cliente</dt>
                <dd>{currency(amounts.amount_cents + amounts.fee_cents)}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-2 text-muted-foreground">
                <dt>Tarifa</dt>
                <dd>{currency(0 - amounts.fee_cents)}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-2 border-t pt-2 font-semibold text-primary">
                <dt>Líquido na conta</dt>
                <dd>{currency(amounts.amount_cents)}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-2">
                <dt>Em aberto após a baixa</dt>
                <dd>{currency(remaining - amounts.principal_cents)}</dd>
              </div>
            </dl>
          )}
          <p className="text-xs text-muted-foreground">
            A tarifa já está descontada do líquido. Não é preciso lançar outra despesa.
          </p>
        </fieldset>
      )}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button disabled={pending || !amounts}>{pending ? "Registrando…" : "Registrar baixa"}</Button>
    </form>
  );
}
