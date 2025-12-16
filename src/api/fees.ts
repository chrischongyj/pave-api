// src/api/fees.ts
import { api } from "encore.dev/api";
import { CreateBillParams, AddLineItemParams, BillSummary, ClosedBillSummary } from "../types";
import * as temporalClient from "../billing"; // Import Temporal client logic


export const createBill = api(
    { expose: true, method: "POST", path: "/bills" },
    async (params: CreateBillParams): Promise<BillSummary> => {
        const workflowID = await temporalClient.startBillingWorkflow(params.currency);

        return { 
            billID: workflowID, 
            status: "Open", 
            totalAmountInCents: 0,  
            currency: params.currency
        };
    }
);


export const addLineItem = api(
    { expose: true, method: "POST", path: "/bills/:billID/line-items" },
    async (params: AddLineItemParams): Promise<void> => {
        await temporalClient.signalAddLineItem(params.billID, {
            billID: params.billID,
            description: params.description, 
            amountInCents: params.amountInCents,
            currency: params.currency,}
        );
    }
);

interface CloseBillRequest {
    billID: string;
}

export const closeBill = api(
    { expose: true, method: "POST", path: "/bills/:billID/close" },
    async (params: CloseBillRequest): Promise<ClosedBillSummary> => {
        await temporalClient.signalCloseBill(params.billID);

        const summary = await temporalClient.queryBillSummary(params.billID);
        const lineItems = await temporalClient.queryLineItems(params.billID);

        return { ...summary, lineItems };
    }
);

interface GetBillRequest {
    billID: string;
}

export const getBill = api(
    { expose: true, method: "GET", path: "/bills/:billID" },
    async (params: GetBillRequest): Promise<BillSummary> => {
        return temporalClient.queryBillSummary(params.billID);
    }
);