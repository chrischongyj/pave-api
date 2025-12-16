import {
    defineSignal,
    defineQuery,
    setHandler,
    condition,
    workflowInfo,
    log,
    sleep,
    proxyActivities
} from '@temporalio/workflow';

import type {
    AddLineItemParams,
    LineItem,
    BillState,
    BillSummary,
    Currency,
} from '../src/types.ts';

import type * as activities from './activities.ts';

const { saveFinalInvoice } = proxyActivities<typeof activities>({
    startToCloseTimeout: '1 minute', // set as needed
});

export const AddLineItemSignal = defineSignal<[AddLineItemParams]>('addLineItem');
export const CloseBillSignal = defineSignal('closeBill');

export const GetSummaryQuery = defineQuery<BillSummary>('getSummary');
export const GetLineItemsQuery = defineQuery<LineItem[]>('getLineItems');

export async function BillingWorkflow(currency: string, autoCloseAfterMs: number = 0): Promise<void> {
    const billID = workflowInfo().workflowId;

    let state: BillState = {
        billID,
        currency: currency as Currency,
        status: 'Open',
        lineItems: [],
        totalAmountInCents: 0,
    };

    // Signals
    setHandler(AddLineItemSignal, (item) => {
        if (state.status !== 'Open') {
            log.warn(`AddLineItem ignored for closed bill ${state.billID}`);
            return;
        }
        if (item.billID !== billID) {
            log.warn(`AddLineItem ignored: billID mismatch`);
            return;
        }
        if (item.amountInCents <= 0) {
            log.warn(`AddLineItem ignored: invalid amount`);
            return;
        }
        if (item.currency !== state.currency) {
            log.warn(`Line item currency mismatch for bill ${state.billID}`);
            return;
        }


        state.lineItems.push({
            description: item.description,
            amountInCents: item.amountInCents,
        });
        state.totalAmountInCents += item.amountInCents;

        log.info(`Added line item to bill ${billID}. Total: ${state.totalAmountInCents} ${state.currency}`);
    });

    setHandler(CloseBillSignal, () => {
        if (state.status === 'Open') {
            state.status = 'Closed';
            log.info(`Bill ${billID} closed. Final total: ${state.totalAmountInCents} ${state.currency}`);
        }
    });

    // Queries
    setHandler(GetSummaryQuery, () => ({
        billID: state.billID,
        status: state.status,
        totalAmountInCents: state.totalAmountInCents,
        currency: state.currency,
    }));

    setHandler(GetLineItemsQuery, () => state.lineItems);

    // Optional auto-close
    if (autoCloseAfterMs > 0) {
        sleep(autoCloseAfterMs).then(() => {
            if (state.status === 'Open') {
                state.status = 'Closed';
                log.info(`Bill ${billID} auto-closed. Total: ${state.totalAmountInCents} ${state.currency}`);
            }
        });
    }

    await condition(() => state.status === 'Closed');

    await saveFinalInvoice(state);
}
