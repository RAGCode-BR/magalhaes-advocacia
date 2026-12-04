import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BankTransaction } from "@/lib/office-bank";
import { financeCents } from "@/lib/office-finance";
import { currency, displayDate, financeRpc, selectClass } from "@/lib/office-finance-data";
import { sameDayCombination, type CompositionOption } from "@/lib/finance-reconciliation";
import type { FinanceAction } from "./FinanceActionDialog";

const keyOf = (row: CompositionOption) => row.kind + row.id;
const decimal = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function BankCompositionDetails({ parts }: { parts: BankTransaction["parts"] }) {
  if (!parts?.length) return null;
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer font-medium">
        {parts.length} lançamentos vinculados
      </summary>
      <ul className="mt-1 space-y-1">
        {parts.map((part, i) => (
          <li key={i}>
            {[part.description, part.party, currency(part.cents)].filter(Boolean).join(" · ")}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function BankComposition({
  transaction,
  account,
  userId,
  confirm,
}: {
  transaction: BankTransaction;
  account: { id: string; name: string };
  userId: string;
  confirm: (action: FinanceAction) => void;
}) {
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("month");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [limit, setLimit] = useState(30);
  const query = useQuery({
    queryKey: ["office-bank-parts", userId, transaction.id],
    queryFn: async () =>
      (await financeRpc("office_bank_composition_options", {
        p_transaction: transaction.id,
      })) as CompositionOption[],
  });
  const options = query.data ?? [];
  const amount = Math.abs(transaction.amount_cents);
  const selected = options.filter((item) => keyOf(item) in picked);
  const value = (item: CompositionOption) => financeCents(picked[keyOf(item)] ?? "");
  const sum = selected.reduce((total, item) => total + value(item), 0);
  const terms = normalize(search).trim().split(/\s+/);
  const filtered = options.filter((item) => {
    const name = normalize([item.party, item.description, decimal(item.cents)].join(" "));
    return (
      !(keyOf(item) in picked) &&
      terms.every((term) => name.includes(term)) &&
      (period === "all" ||
        (period === "day"
          ? item.day === transaction.booked_on
          : item.day.slice(0, 7) === transaction.booked_on.slice(0, 7)))
    );
  });
  const suggestion = selected.length
    ? []
    : sameDayCombination(filtered, transaction.booked_on, amount);
  const ready =
    selected.length >= 2 &&
    sum === amount &&
    selected.every((item) => value(item) > 0 && value(item) <= item.cents);
  const choose = (item: CompositionOption) =>
    setPicked((prev) => ({
      ...prev,
      [keyOf(item)]: decimal(
        item.kind === "entry" ? Math.min(item.cents, Math.max(0, amount - sum)) : item.cents,
      ),
    }));
  const title = (item: CompositionOption) =>
    [item.description, item.party].filter(Boolean).join(" · ");
  return (
    <section className="space-y-3 rounded-lg border p-3">
      <h4 className="font-semibold">Compor o valor do extrato</h4>
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          aria-label="Buscar na composição"
          placeholder="Nome, descrição ou valor"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(30);
          }}
        />
        <select
          className={selectClass}
          aria-label="Período dos lançamentos"
          value={period}
          onChange={(e) => {
            setPeriod(e.target.value);
            setLimit(30);
          }}
        >
          <option value="day">Mesmo dia do movimento</option>
          <option value="month">Mesmo mês</option>
          <option value="all">Todas as datas</option>
        </select>
      </div>
      {query.isPending ? (
        <p role="status">Buscando lançamentos…</p>
      ) : query.isError ? (
        <Button variant="outline" onClick={() => query.refetch()}>
          Falha na consulta · tentar novamente
        </Button>
      ) : (
        <>
          {suggestion.length > 0 && (
            <div className="space-y-1 rounded border p-2 text-sm">
              <strong>Possível combinação do mesmo dia</strong>
              {suggestion.map((item) => (
                <p key={keyOf(item)}>
                  {title(item)} · {currency(item.cents)}
                </p>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setPicked(
                    Object.fromEntries(
                      suggestion.map((item) => [keyOf(item), decimal(item.cents)]),
                    ),
                  )
                }
              >
                Selecionar combinação
              </Button>
            </div>
          )}
          <div className="max-h-60 space-y-1 overflow-auto">
            {filtered.slice(0, limit).map((item) => (
              <button
                type="button"
                key={keyOf(item)}
                onClick={() => choose(item)}
                className="block w-full rounded border p-2 text-left text-sm hover:bg-muted"
              >
                <strong>{currency(item.cents)}</strong> · {title(item)}
                <br />
                {displayDate(item.day)} · {item.kind === "entry" ? "Em aberto" : "Baixa registrada"}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-sm">Nenhum outro lançamento neste filtro.</p>
            )}
            {filtered.length > limit && (
              <Button variant="outline" size="sm" onClick={() => setLimit(limit + 30)}>
                Mostrar mais
              </Button>
            )}
          </div>
        </>
      )}
      {selected.map((item) => (
        <div key={keyOf(item)} className="space-y-1 rounded border p-2 text-sm">
          <strong>{title(item)}</strong>
          <p>
            {item.kind === "entry" ? "Registrar baixa" : "Vincular baixa existente"} ·{" "}
            {displayDate(item.day)}
            {item.assign_account && ` · Atribuir à conta ${account.name}`}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {item.kind === "entry" ? (
              <label>
                Valor a baixar (R$)
                <Input
                  inputMode="decimal"
                  value={picked[keyOf(item)]}
                  onChange={(e) => setPicked({ ...picked, [keyOf(item)]: e.target.value })}
                />
              </label>
            ) : (
              currency(item.cents)
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                const next = { ...picked };
                delete next[keyOf(item)];
                setPicked(next);
              }}
            >
              Remover
            </Button>
          </div>
        </div>
      ))}
      <p aria-live="polite">
        Selecionado {currency(sum)} de {currency(amount)} · {sum > amount ? "Excede em" : "Falta"}{" "}
        {currency(Math.abs(amount - sum))}
      </p>
      <Button
        disabled={!ready || query.isFetching || query.isError}
        onClick={() =>
          confirm({
            title: "Confirmar conciliação composta",
            confirmLabel: "Confirmar vínculos",
            explanation: `${account.name} · ${displayDate(transaction.booked_on)}. ${selected.map((item) => `${title(item)} (${currency(value(item))}, ${item.kind === "entry" ? "registrar baixa" : "vincular baixa"}${item.assign_account ? ", atribuir conta" : ""})`).join(" + ")}. Total de ${currency(sum)}.`,
            run: () =>
              financeRpc("office_bank_reconcile_parts", {
                p_transaction: transaction.id,
                p_account: account.id,
                p_parts: selected.map((item) => ({
                  kind: item.kind,
                  id: item.id,
                  cents: value(item),
                })),
              }),
          })
        }
      >
        Revisar composição
      </Button>
    </section>
  );
}
