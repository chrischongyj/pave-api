// Worker file to run Temporal workflows and activities, run with:  npx ts-node --esm ./temporal/worker.ts

import { Worker } from '@temporalio/worker';
import { fileURLToPath } from 'node:url';
import * as activities from './activities.ts';

async function run() {
  const workflowsPath = fileURLToPath(new URL('./workflows.ts', import.meta.url));

  const worker = await Worker.create({
    workflowsPath,
    activities,
    taskQueue: 'billing-queue'
  });

  await worker.run();
}

run().catch(console.error);
