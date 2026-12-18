import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, ExternalLink, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { currency, displayDate, isoToday, selectClass, table } from "@/lib/office-finance-data";
import {
  financePaymentLabels,
  type FinanceEntry,
  type FinanceSettlement,
} from "@/lib/office-finance";
import {
  canIssueReceipt,
  paymentReceipt,
  receiptAmount,
  type ReceiptClient,
} from "@/lib/finance-receipt";

export type ReceiptRequest = { entryId: string; paymentId?: string };

// Recheck each payment when opening the dialog, even if the list is already cached.
// No bank details, private notes or attachments are needed to issue a receipt.
async function loadPayments(entryId: string) {
  const [entryResult, paymentResult] = await Promise.all([
    table("office_finance_entries")
      .select(
        "id,kind,cancelled_at,description,client_id,counterparty_name,counterparty_document,installment,installment_count,recurrence_frequency,amount_cents",
      )
      .eq("id", entryId)
      .single(),
    table("office_finance_settlements")
      .select(
        "id,entry_id,settled_on,amount_cents,fee_cents,principal_cents,payment_method,reversed_at",
      )
      .eq("entry_id", entryId)
      .order("settled_on", { ascending: false })
      .order("id"),
  ]);
  if (entryResult.error || paymentResult.error || !entryResult.data || !paymentResult.data)
    throw new Error("Não foi possível conferir os recebimentos.");
  const entry = entryResult.data as FinanceEntry;
  const today = isoToday();
  const payments = (paymentResult.data as FinanceSettlement[]).filter((item) =>
    canIssueReceipt(entry, item, today),
  );
  return { entry, payments, today };
}

export function PaymentReceiptDialog({
  request,
  clients,
  close,
}: {
  request: ReceiptRequest;
  clients: ReceiptClient[];
  close: () => void;
}) {
  const [paymentId, setPaymentId] = useState(request.paymentId);
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["office-finance-receipt", request.entryId],
    queryFn: () => loadPayments(request.entryId),
    gcTime: 0,
    retry: false,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });
  const payments = data?.payments ?? [];
  const payment = paymentId ? payments.find((item) => item.id === paymentId) : payments[0];
  const client = clients.find((item) => item.id === data?.entry.client_id);
  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-h-[94dvh] max-w-4xl gap-3 overflow-y-auto p-4 sm:p-5">
        <DialogHeader className="pr-8">
          <DialogTitle>Recibo de pagamento</DialogTitle>
          <DialogDescription>
            Confira o cliente e o valor antes de compartilhar o PDF.
          </DialogDescription>
        </DialogHeader>
        {isFetching ? (
          <p role="status">Conferindo o pagamento…</p>
        ) : isError || !data ? (
          <div className="space-y-3">
            <p role="alert">Não foi possível conferir os recebimentos.</p>
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : (
          <>
            {payments.length > 1 && (
              <label className="grid min-w-0 gap-1.5 text-sm font-medium">
                Pagamento do recibo
                <select
                  className={selectClass}
                  value={payment?.id ?? ""}
                  onChange={(event) => setPaymentId(event.target.value)}
                >
                  {!payment && <option value="">Escolha uma baixa ativa</option>}
                  {payments.map((item) => (
                    <option key={item.id} value={item.id}>
                      {displayDate(item.settled_on)} · {currency(receiptAmount(item))} ·{" "}
                      {item.id.slice(0, 6).toUpperCase()}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {payment ? (
              <ReceiptViewer
                key={payment.id}
                entry={data.entry}
                payment={payment}
                client={client}
                today={data.today}
              />
            ) : (
              <p role="alert">
                Este pagamento não está disponível. Confira se houve estorno ou cancelamento.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReceiptViewer({
  entry,
  payment,
  client,
  today,
}: {
  entry: FinanceEntry;
  payment: FinanceSettlement;
  client?: ReceiptClient;
  today: string;
}) {
  const [pdf, setPdf] = useState<{ file: File; url: string; payer: string; number: string }>();
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState("");
  const [shareError, setShareError] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    setPdf(undefined);
    setPreview(undefined);
    setError("");
    setShareError(false);
    async function generate() {
      const doc = paymentReceipt(entry, payment, client, today);
      const { receiptPdf } = await import("@/lib/finance-receipt-pdf");
      const file = await receiptPdf(doc);
      if (cancelled) return;
      url = URL.createObjectURL(file);
      setPdf({ file, url, payer: doc.payer, number: doc.number });
      // Show the actual page on phones too, without depending on a PDF browser plug-in.
      try {
        const { renderPageAsImage } = await import("unpdf");
        const image = await renderPageAsImage(new Uint8Array(await file.arrayBuffer()), 1, {
          width: 1100,
          toDataURL: true,
        });
        if (!cancelled) setPreview(image);
      } catch {
        if (!cancelled) setPreview("");
      }
    }
    generate().catch((failure: Error) => {
      if (!cancelled) setError(failure.message || "Não foi possível gerar o PDF.");
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [entry, payment, client, today]);

  if (error)
    return (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    );
  if (!pdf) return <p role="status">Preparando o recibo…</p>;
  const shareData = { files: [pdf.file], title: "Recibo de pagamento" };
  const canShare = !!navigator.share && navigator.canShare?.(shareData);
  const share = async () => {
    setSharing(true);
    setShareError(false);
    try {
      await navigator.share(shareData);
    } catch (reason) {
      if (!(reason instanceof Error && reason.name === "AbortError")) setShareError(true);
    } finally {
      setSharing(false);
    }
  };
  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="order-last flex min-w-0 items-center justify-center rounded-xl border bg-muted/50 p-3 md:order-first">
        {preview === undefined ? (
          <p role="status" className="p-4 text-sm">
            Carregando prévia…
          </p>
        ) : preview ? (
          <a href={pdf.url} target="_blank" rel="noopener" aria-label="Ampliar o recibo">
            <img
              className="max-h-[64dvh] w-auto max-w-full shadow-md"
              src={preview}
              alt={"Recibo nº " + pdf.number}
            />
          </a>
        ) : (
          <iframe src={pdf.url} title="Prévia do recibo" className="h-[60dvh] w-full" />
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-3 text-sm">
        <div className="space-y-1 rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Recibo nº {pdf.number}</p>
          <p className="break-words font-medium">{pdf.payer}</p>
          <p className="text-2xl font-semibold tabular-nums text-primary">
            {currency(receiptAmount(payment))}
          </p>
          <p>
            {displayDate(payment.settled_on)} ·{" "}
            {payment.payment_method
              ? financePaymentLabels[payment.payment_method]
              : "Não informada"}
          </p>
          {!!payment.fee_cents && (
            <p className="text-xs text-muted-foreground">
              Valor pago pelo cliente, antes da tarifa.
            </p>
          )}
        </div>
        {canShare && (
          <Button onClick={share} disabled={sharing}>
            <Share2 /> Compartilhar PDF
          </Button>
        )}
        <Button variant={canShare ? "outline" : "default"} asChild>
          <a href={pdf.url} download={pdf.file.name}>
            <Download /> Baixar PDF
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href={pdf.url} target="_blank" rel="noopener">
            <ExternalLink /> Abrir para imprimir
          </a>
        </Button>
        {(!canShare || shareError) && (
          <p role="status" className="text-xs text-muted-foreground">
            {shareError
              ? "Não foi possível compartilhar."
              : "Este navegador não compartilha arquivos diretamente."}{" "}
            Baixe o PDF e anexe ao WhatsApp ou e-mail do cliente.
          </p>
        )}
      </div>
    </div>
  );
}
