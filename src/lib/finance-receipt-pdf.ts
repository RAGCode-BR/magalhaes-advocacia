import { jsPDF } from "jspdf";
import logoUrl from "@/assets/magalhaes-logo-gold.png";
import { firm, firmAddress, firmContact } from "./finance-letterhead";
import { receiptAmountInWords, type Receipt } from "./finance-receipt";

const wine = "#51161D";
const gold = "#D9B672";
const bronze = "#885E26";
const ink = "#301F21";
const muted = "#635456";
const rule = "#E3D6C6";
const left = 21,
  right = 189,
  center = 105;
const date = (iso: string) => iso.split("-").reverse().join("/");
const longDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "UTC" });
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

// The built-in PDF fonts use WinAnsi. Keep Portuguese accents and normalize
// typographic separators pasted from word processors before measuring lines.
function printable(text: string) {
  const value = text
    .normalize("NFC")
    .replace(/[‐‑–—−]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, "...");
  if (/[^\x20-\x7e\xA0-\xFF]/.test(value))
    throw new Error("Confira os caracteres do nome e da descrição antes de emitir o recibo.");
  return value;
}

export async function receiptPdf(doc: Receipt) {
  const response = await fetch(logoUrl);
  if (!response.ok) throw new Error("Não foi possível carregar o timbre. Tente novamente.");
  const logo = new Uint8Array(await response.arrayBuffer());
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const title = "Recibo de pagamento";
  pdf.setProperties({ title: title + " " + doc.number, author: firm });

  function font(size: number, color = ink, style = "normal", family = "helvetica") {
    pdf.setFont(family, style).setFontSize(size).setTextColor(color);
  }
  function label(text: string, x: number, y: number) {
    font(8.2, bronze, "bold");
    pdf.text(text, x, y, { charSpace: 0.46 });
  }
  function divider(y: number) {
    pdf.setDrawColor(rule).setLineWidth(0.25).line(left, y, right, y);
  }
  function diamond(x: number, y: number) {
    pdf.setFillColor(gold).lines(
      [
        [1.35, 1.35],
        [-1.35, 1.35],
        [-1.35, -1.35],
      ],
      x,
      y - 1.35,
      [1, 1],
      "F",
      true,
    );
  }
  function block(
    text: string,
    x: number,
    y: number,
    width: number,
    lines: number,
    size: number,
    color: string,
    style = "normal",
    family = "helvetica",
  ) {
    const value = printable(text);
    for (let pt = size; pt >= 9; pt -= 0.5) {
      font(pt, color, style, family);
      const rows: string[] = pdf.splitTextToSize(value, width);
      if (rows.length > lines || rows.some((row) => pdf.getTextWidth(row) > width + 0.2)) continue;
      pdf.text(rows, x, y, { lineHeightFactor: 1.25 });
      return y + ((rows.length - 1) * pt * 1.25 * 25.4) / 72;
    }
    throw new Error("O texto é longo demais para o recibo. Confira o nome e a descrição.");
  }

  pdf.setFillColor(wine).rect(0, 0, 210, 46, "F");
  pdf.setFillColor(gold).rect(0, 46, 210, 0.75, "F");
  pdf.addImage(logo, "PNG", 70.71, 7, 68.58, 32);
  pdf.setDrawColor(gold).setLineWidth(0.2).line(left, 23, 58, 23).line(152, 23, right, 23);
  diamond(60, 23);
  diamond(150, 23);
  font(27, wine, "normal", "times");
  pdf.text(title, left, 67);
  font(9.5, muted, "bold");
  pdf.text("Nº " + doc.number, right, 65.7, { align: "right" });

  pdf.setFillColor("#FBF6EE").rect(left, 76, right - left, 40, "F");
  pdf.setFillColor(gold).rect(left, 76, 1.15, 40, "F");
  label("VALOR PAGO", left + 8, 85);
  font(25, wine, "bold");
  pdf.text(currency.format(doc.paidCents / 100).replace(/\s/g, " "), left + 8, 97);
  block(receiptAmountInWords(doc.paidCents), left + 8, 105, 152, 2, 12, muted, "italic", "times");

  const compact = doc.payer.length > 60 || doc.description.length > 100;
  label("RECEBEMOS DE", left, compact ? 127 : 130);
  let y = block(
    doc.payer,
    left,
    compact ? 135 : 139,
    168,
    3,
    compact ? 13 : 16,
    ink,
    "bold",
    "times",
  );
  if (doc.document) {
    font(10, muted);
    pdf.text(doc.document, left, (y += 6.5));
  }
  label("REFERENTE A", left, (y += compact ? 9 : 12));
  y = block(doc.description, left, y + (compact ? 7 : 8), 168, 4, compact ? 10 : 11.5, ink);
  if (doc.reference) {
    font(10, wine, "bold");
    pdf.text(doc.reference, left, (y += 6.5));
  }
  divider((y += compact ? 5 : 8));
  label("DATA DO PAGAMENTO", left, y + 9);
  label("FORMA DE PAGAMENTO", center + 1, y + 9);
  font(12, ink, "bold");
  pdf.text(date(doc.paidOn), left, y + 17);
  pdf.text(doc.method, center + 1, y + 17);
  divider((y += compact ? 22 : 24));
  font(10, muted);
  pdf.text("Este recibo comprova exclusivamente o pagamento indicado acima.", left, y + 9);
  font(11, ink);
  pdf.text(
    "Juara/MT, " + longDate.format(new Date(doc.issuedOn + "T12:00:00Z")) + ".",
    left,
    y + (compact ? 17 : 20),
  );

  pdf.setDrawColor("#AF9182").setLineWidth(0.25).line(54, 254, 156, 254);
  font(12.5, wine, "bold", "times");
  pdf.text(firm, center, 261, { align: "center" });
  pdf.setDrawColor(rule).line(left, 272, 100, 272).line(110, 272, right, 272);
  diamond(center, 272);
  font(9, muted);
  pdf.text(firmAddress, center, 280, { align: "center" });
  font(9, wine);
  pdf.text(firmContact, center, 286, { align: "center" });
  pdf.setFillColor(wine).rect(0, 295, 210, 2, "F");
  return new File([pdf.output("blob")], `Recibo-Magalhaes-${doc.number}.pdf`, {
    type: "application/pdf",
  });
}
