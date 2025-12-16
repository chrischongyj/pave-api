// Client file for testing, run with:  npx ts-node --esm ./src/client.ts

import { Client } from '@temporalio/client';
import {
    AddLineItemSignal,
    CloseBillSignal,
    GetSummaryQuery,
} from '../temporal/workflows.ts';

import { v4 as uuidv4 } from 'uuid';

const workflowId = `bill-${uuidv4()}`;

async function run() {
    const client = new Client();

    const handle = await client.workflow.start('BillingWorkflow', {
        args: ['USD', 1 * 60 * 60 * 1000],
        taskQueue: 'billing-queue',
        workflowId: workflowId,
    });

    await handle.signal(AddLineItemSignal, {
        description: 'Item A',
        amountInCents: 1000,
        billID: workflowId,
        currency: 'USD',
    });

    await handle.signal(AddLineItemSignal, {
        description: 'Item B',
        amountInCents: 2500,
        billID: workflowId,
        currency: 'USD',
    });



    await handle.signal(CloseBillSignal);

    const summary = await handle.query(GetSummaryQuery);
    console.log('Summary:', summary);

    await handle.result();
    console.log('Workflow completed');
}

run().catch(console.error);
