import type { Client } from "@/hooks/use-data";
import { financePaymentLabels, type FinanceEntry, type FinanceSettlement } from "./office-finance";

export type ReceiptClient = Pick<
  Client,
  "id" | "name" | "legal_name" | "person_type" | "cpf" | "cnpj"
>;
export type Receipt = {
  number: string;
  payer: string;
  document: string;
  description: string;
  paidOn: string;
  issuedOn: string;
  method: string;
  reference: string;
  paidCents: number;
};

const clean = (value?: string | null) => value?.normalize("NFC").trim().replace(/\s+/g, " ") ?? "";

function maskedDocument(document?: string | null) {
  const id = document?.replace(/[.\s/-]/g, "").toUpperCase() ?? "";
  if (/^\d{11}$/.test(id)) return `CPF ***.${id.slice(3, 6)}.${id.slice(6, 9)}-**`;
  if (/^[A-Z0-9]{12}\d{2}$/.test(id))
    return `CNPJ **.${id.slice(2, 5)}.${id.slice(5, 8)}/${id.slice(8, 12)}-**`;
  return "";
}

export function receiptAmount(payment: FinanceSettlement) {
  // The settlement holds net cash. The processing fee is paid by the firm.
  return payment.amount_cents + (payment.fee_cents ?? 0);
}

export function canIssueReceipt(entry: FinanceEntry, payment: FinanceSettlement, today: string) {
  return (
    entry.kind === "income" &&
    !entry.cancelled_at &&
    payment.entry_id === entry.id &&
    !payment.reversed_at &&
    payment.settled_on <= today &&
    payment.amount_cents > 0 &&
    Number.isSafeInteger(receiptAmount(payment))
  );
}

export function paymentReceipt(
  entry: FinanceEntry,
  payment: FinanceSettlement,
  client: ReceiptClient | undefined,
  today: string,
): Receipt {
  if (!canIssueReceipt(entry, payment, today))
    throw new Error("Confira o lançamento. Esta baixa não está disponível para emissão de recibo.");
  // Never combine the document of an imported payer with a different linked client.
  const party = entry.client_id ? client : undefined;
  if (entry.client_id && party?.id !== entry.client_id)
    throw new Error("Atualize o financeiro para conferir o cliente vinculado.");
  const company = party?.person_type !== "individual" && !!clean(party?.legal_name);
  const payer = party
    ? clean(company ? party.legal_name : party.name)
    : clean(entry.counterparty_name);
  if (!payer) throw new Error("Vincule o cliente em Detalhes antes de emitir o recibo.");
  const document = party
    ? party.person_type === "company"
      ? party.cnpj
      : party.cpf || party.cnpj
    : entry.counterparty_document;
  const principal = payment.principal_cents ?? receiptAmount(payment);
  const parts = [];
  if (entry.installment_count > 1) {
    parts.push(
      `${entry.recurrence_frequency ? "Ocorrência" : "Parcela"} ${entry.installment} de ${entry.installment_count}`,
    );
  }
  if (principal < entry.amount_cents) parts.push("Pagamento parcial");
  const code = payment.id.replaceAll("-", "").slice(0, 12).toUpperCase();
  return {
    number: payment.settled_on.slice(0, 4) + "-" + code,
    payer,
    document: maskedDocument(document),
    description: clean(entry.description),
    paidOn: payment.settled_on,
    issuedOn: today,
    method: payment.payment_method
      ? (financePaymentLabels[payment.payment_method] ?? "Outros")
      : "Não informada",
    reference: parts.join(" · "),
    paidCents: receiptAmount(payment),
  };
}

const units = [
  "",
  "um",
  "dois",
  "três",
  "quatro",
  "cinco",
  "seis",
  "sete",
  "oito",
  "nove",
  "dez",
  "onze",
  "doze",
  "treze",
  "quatorze",
  "quinze",
  "dezesseis",
  "dezessete",
  "dezoito",
  "dezenove",
];
const tens = [
  "",
  "",
  "vinte",
  "trinta",
  "quarenta",
  "cinquenta",
  "sessenta",
  "setenta",
  "oitenta",
  "noventa",
];
const hundreds = [
  "",
  "cento",
  "duzentos",
  "trezentos",
  "quatrocentos",
  "quinhentos",
  "seiscentos",
  "setecentos",
  "oitocentos",
  "novecentos",
];

function group(value: number): string {
  if (value === 100) return "cem";
  if (value < 20) return units[value];
  const divisor = value >= 100 ? 100 : 10;
  const prefix = (divisor === 100 ? hundreds : tens)[Math.floor(value / divisor)];
  return value % divisor ? prefix + " e " + group(value % divisor) : prefix;
}

export function receiptAmountInWords(cents: number) {
  if (!Number.isSafeInteger(cents) || cents <= 0 || cents >= 100_000_000_000)
    throw new Error("Valor de recibo inválido.");
  const reais = Math.floor(cents / 100);
  const millions = Math.floor(reais / 1_000_000);
  const thousands = Math.floor(reais / 1_000) % 1000;
  const rest = reais % 1000;
  const fraction = cents % 100;
  let words = millions ? group(millions) + (millions === 1 ? " milhão" : " milhões") : "";
  if (thousands) {
    if (millions) words += !rest && (thousands < 100 || thousands % 100 === 0) ? " e " : " ";
    words += thousands === 1 ? "mil" : group(thousands) + " mil";
  }
  if (rest) {
    if (words) words += rest < 100 || rest % 100 === 0 ? " e " : " ";
    words += group(rest);
  }
  if (reais) words += reais === 1 ? " real" : reais % 1_000_000 ? " reais" : " de reais";
  if (fraction)
    words += (words ? " e " : "") + group(fraction) + (fraction === 1 ? " centavo" : " centavos");
  return words;
}
