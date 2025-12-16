export type Currency = "GEL" | "USD";

export interface LineItem {
  description: string;
  amountInCents: number;
}

export interface BillState {
  billID: string;
  currency: Currency;
  status: "Open" | "Closed";
  lineItems: LineItem[];
  totalAmountInCents: number;
}

export interface CreateBillParams {
  currency: Currency;
}

export interface AddLineItemParams {
  billID: string;
  description: string;
  amountInCents: number;
  currency: Currency;
}

export interface BillSummary {
  billID: string;
  status: "Open" | "Closed";
  totalAmountInCents: number;
  currency: Currency;
}

export interface ClosedBillSummary extends BillSummary {
  lineItems: LineItem[];
}
