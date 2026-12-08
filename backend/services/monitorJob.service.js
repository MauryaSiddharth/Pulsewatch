import monitorQueue from "../queues/monitor.queue.js";

export const enqueueMonitorCheck = async (monitorId, nextCheckAt) => {
  try {
    const scheduledTime = nextCheckAt
      ? new Date(nextCheckAt).getTime()
      : 0;

    const job = await monitorQueue.add(
      "check-website",
      {
        monitorId: monitorId.toString(),
      },
      {
        jobId: `monitor-${monitorId}-${scheduledTime}`,
      }
    );

    console.log("Website check job added:", job.id);

    return job;
  } catch (error) {
    console.error("Failed to enqueue monitor:", error);
    throw error;
  }
};