import { api, HttpStatus } from 'encore.dev/api';
import { db } from '../db';
import type { LineItem } from '../../src/types';

interface CreateInvoiceParams {
  billID: string;
  currency: string;
  status: 'Open' | 'Closed';
  totalAmountInCents: number;
  lineItems: LineItem[];
}

export const createInvoice = api(
  {
    method: 'POST',
    path: '/api/invoices',
    expose: true,
  },
  async (params: CreateInvoiceParams) => {
    const { billID, currency, status, totalAmountInCents, lineItems } = params;

    await db.exec`
      INSERT INTO invoices (id, currency, status, total_amount_in_cents)
      VALUES (${billID}, ${currency}, ${status}, ${totalAmountInCents})
      `;

    for (const li of lineItems) {
      await db.exec`
        INSERT INTO line_items (bill_id, description, amount_in_cents)
        VALUES (${billID}, ${li.description}, ${li.amountInCents})
        `;
    }

    return {
      status: HttpStatus.Created,
      message: 'Invoice saved',
    };
  }
);
