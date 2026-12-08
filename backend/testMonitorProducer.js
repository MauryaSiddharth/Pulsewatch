
import "dotenv/config";

import monitorQueue from "./queues/monitor.queue.js";
import { enqueueMonitorCheck } from "./services/monitorJob.service.js";

const testProducer = async () => {
  try {
    // Replace this with an existing Monitor ID from MongoDB
    const monitorId = "6af46e917ed694e1df29c456";

    await enqueueMonitorCheck(monitorId);

    const counts = await monitorQueue.getJobCounts(
      "waiting",
      "active",
      "completed",
      "failed"
    );

    console.log("Queue job counts:", counts);

  } catch (error) {
    console.error(error);
  } finally {
    await monitorQueue.close();
  }
};

testProducer();
