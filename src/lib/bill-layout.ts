import { format } from "date-fns";
import type { BillPreviewData } from "@/components/bill/bill-preview";
import { lineAmountRupees } from "@/components/bill/money-preview";
import { directTools } from "@/lib/direct-tools";
import { taxRows } from "@/lib/tax";
import { amountInWords } from "@/lib/utils/numberToWords";

/**
 * What the "Machine Bill" layout prints, row by row. The one source for the
 * on-screen bill, print / PDF (BillPreview) and Excel (billExcel.ts).
 */
export type BillRow = {
  sr: string;
  text: string;
  /** Smaller second line: dates, site, tax. */
  note?: string;
  hours?: string;
  rate?: string;
  amount?: string;
};
export type BillTotalRow = { label: string; detail?: string; value: string };

type Bill = Omit<BillPreviewData, "letterhead">;

/** 1,23,456.00 */
export const billMoney = (v: number) => v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** 20-Dec-26 */
export const billDay = (d: Date) => format(d, "dd-MMM-yy");

const dmy = (d: Date) => format(d, "dd-MM-yyyy");
const period = (from: Date, to: Date) => (dmy(from) === dmy(to) ? `(${dmy(from)})` : `(${dmy(from)} To ${dmy(to)})`);
const cents = (v: number) => Math.round(v * 100) / 100;

const hiring = (name?: string | null, number?: string | null) =>
  `Hiring Of ${name ?? ""}${/machine$/i.test(name ?? "") ? "" : " Machine"}${number ? ` (${number})` : ""}`;

/** The charges on a bill: those added to it, or those deducted from its total. */
export const chargesOf = (b: Omit<Bill, "items">, deducted = false) =>
  [
    { label: "Transportation Charges", amount: b.transportCharges, deduct: b.deductTransport },
    { label: "Fuel Charges", amount: b.fuelCharges, deduct: b.deductFuel },
    { label: "Extra Charges", amount: b.extraCharges, deduct: b.deductExtra },
    { label: "Bucket Charge", amount: b.bucketCharge, deduct: false },
    { label: "Breaker Charge", amount: b.breakerCharge, deduct: false },
  ].filter((c) => c.amount > 0 && !!c.deduct === deducted);

export function billRows(bill: Bill): BillRow[] {
  const rows: BillRow[] = [];
  let sr = 0;
  const line = (text: string, hours: number, rate: number, amount: number, note?: string) =>
    rows.push({ sr: String(++sr), text, note, hours: String(hours), rate: billMoney(rate), amount: billMoney(amount) });

  if (bill.isDirect) {
    rows.push({ sr: "*", text: hiring(bill.excavatorName, bill.machineNumber) });
    for (const t of directTools(bill)) line(`${t.name} Hours`, t.hours, t.rate, lineAmountRupees(t.hours, t.rate));
    if (bill.fromDate && bill.toDate) rows.push({ sr: ".", text: period(bill.fromDate, bill.toDate) });
    if (bill.startMeter != null && bill.endMeter != null) rows.push({ sr: "", text: `(${bill.startMeter} - ${bill.endMeter})` });
  } else {
    const machines = new Map<string, Bill["items"]>();
    for (const i of bill.items) {
      const key = hiring(i.excavatorName, i.machineNumber);
      machines.set(key, [...(machines.get(key) ?? []), i]);
    }
    const manySites = new Set(bill.items.map((i) => i.siteName)).size > 1;
    const manyTaxes = !!bill.taxLines && new Set(bill.items.map((i) => i.taxName ?? null)).size > 1;
    for (const [machine, items] of machines) {
      rows.push({ sr: "*", text: machine });
      for (const i of items) {
        const note = [period(i.fromDate, i.toDate), manySites && i.siteName, manyTaxes && (i.taxName ?? "No tax")];
        line(`${i.attachment || "Other"} Hours`, i.hours, i.ratePerHour, i.amount, note.filter(Boolean).join(" · "));
      }
    }
  }
  for (const c of chargesOf(bill)) {
    rows.push({ sr: String(++sr), text: c.label, rate: billMoney(c.amount), amount: billMoney(c.amount) });
  }
  return rows;
}

export function billTotalRows(bill: Bill): BillTotalRow[] {
  const total = cents(chargesOf(bill).reduce((s, c) => s + c.amount, bill.subtotal));
  const rows: BillTotalRow[] = [{ label: "Total", value: billMoney(total) }];
  if (bill.discount > 0) rows.push({ label: "Discount", value: `- ${billMoney(bill.discount)}` });
  if (bill.billType === "GST") rows.push({ label: "TAXABLE VALUE", value: billMoney(cents(total - bill.discount)) });
  for (const t of taxRows(bill)) rows.push({ label: t.label, value: billMoney(t.amount) });
  if ((bill.dieselAdvance ?? 0) > 0) {
    rows.push({
      label: "Advance (Diesel)",
      detail: bill.dieselLiters ? `${bill.dieselLiters} L × ${billMoney(bill.dieselPricePerLiter ?? 0)}` : undefined,
      value: `- ${billMoney(bill.dieselAdvance ?? 0)}`,
    });
  }
  for (const c of chargesOf(bill, true)) rows.push({ label: `Less: ${c.label}`, value: `- ${billMoney(c.amount)}` });
  return rows;
}

/** Where the work was done; a direct bill has no site, so the customer's address. */
export const placeOfSupply = (bill: Bill): string =>
  [...new Set(bill.items.map((i) => i.siteName).filter(Boolean))].join(", ") || bill.customerAddress || "";

/** "Rupees Thirty One Thousand Four Hundred Eighty Only" */
export const billWords = (total: number) => `Rupees ${amountInWords(total).replace(" Rupees", "")}`;
