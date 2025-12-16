import { Client, Connection, WorkflowExecutionDescription } from '@temporalio/client';
import { AddLineItemParams, BillSummary, Currency, LineItem } from '../types';
import { BillingWorkflow } from '../../temporal/workflows';

const WORKFLOW_NAME = 'BillingWorkflow';
const ADD_LINE_ITEM_SIGNAL = 'addLineItem';
const CLOSE_BILL_SIGNAL = 'closeBill';
const GET_SUMMARY_QUERY = 'getSummary';
const GET_LINE_ITEMS_QUERY = 'getLineItems';

let temporalClient: Client;

async function initializeClient(): Promise<Client> {
    if (temporalClient) {
        return temporalClient;
    }
    
    const connection = await Connection.connect();
    temporalClient = new Client({ connection });
    
    return temporalClient;
}

export async function startBillingWorkflow(currency: Currency): Promise<string> {
    const client = await initializeClient();
    
    const billID = `bill-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    const handle = await client.workflow.start(BillingWorkflow, {
        args: [currency], 
        taskQueue: 'fees-task-queue',
        workflowId: billID,
    });

    console.log(`Started Billing Workflow: ${handle.workflowId}`);
    return handle.workflowId;
}

export async function signalAddLineItem(billID: string, item: AddLineItemParams): Promise<void> {
    const client = await initializeClient();

    const handle = client.workflow.getHandle(billID);

    await handle.signal(ADD_LINE_ITEM_SIGNAL, [item]);
}

export async function signalCloseBill(billID: string): Promise<void> {
    const client = await initializeClient();

    const handle = client.workflow.getHandle(billID);
    await handle.signal(CLOSE_BILL_SIGNAL, []);
}

export async function queryBillSummary(billID: string): Promise<BillSummary> {
    const client = await initializeClient();
    const handle = client.workflow.getHandle(billID);
    
    const state = await handle.query<BillSummary>(GET_SUMMARY_QUERY);
    
    return state;
}

export async function queryLineItems(billID: string): Promise<LineItem[]> {
    const client = await initializeClient();
    const handle = client.workflow.getHandle(billID);
    
    const lineItems = await handle.query<LineItem[]>(GET_LINE_ITEMS_QUERY);
    
    return lineItems;
}