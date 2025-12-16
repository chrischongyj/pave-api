import fetch from 'node-fetch';
import type { BillState } from '../src/types.ts';

export async function saveFinalInvoice(state: BillState): Promise<void> {
  const resp = await fetch('http://localhost:8080/api/invoices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      billID: state.billID,
      currency: state.currency,
      status: state.status,
      totalAmountInCents: state.totalAmountInCents,
      lineItems: state.lineItems,
    }),
  });

  if (!resp.ok) {
    throw new Error(`Failed to save invoice: ${resp.statusText}`);
  }

  console.log(`Final invoice saved for bill ${state.billID}`);
}
