import { Worker } from '@temporalio/worker';
import * as path from 'path';


const TASK_QUEUE_NAME = 'fees-task-queue';

async function runWorker() {
  
  const worker = await Worker.create({
    taskQueue: TASK_QUEUE_NAME,
    
    workflowBundle: {
      codePath: require.resolve('./workflows'), 
    },
    
  });

  console.log(`Temporal Worker connected to Task Queue: ${TASK_QUEUE_NAME}`);
  
  await worker.run();
  
  console.log('Temporal Worker stopped.');
}

runWorker().catch((err) => {
  console.error(err);
  process.exit(1);
});