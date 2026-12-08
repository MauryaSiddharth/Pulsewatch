import dotenv from 'dotenv'
dotenv.config();

import testqueue from '../queues/test.queue.js';

const addJob = async () => {
  try {
    const job = await testqueue.add(
      "hello-job",
      {
        message: "Hello from PulseWatch!",
        createdAt: new Date().toISOString(),
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: true,
        removeOnFail: 1000,
      }
    );

    console.log("Job added:", job.id);

  } catch (error) {
    console.error("Failed to add job:", error);
  } finally {
    await testqueue.close();
  }
};

addJob();
addJob();