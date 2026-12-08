import dotenv from "dotenv";
dotenv.config();

import { Worker } from "bullmq";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

connection.on("connect", () => {
  console.log("Redis connected successfully!");
});

connection.on("error", (error) => {
  console.error("Redis error:", error.message);
});

const worker = new Worker(
  "pulsewatch-test",

  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job data:", job.data);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log("Job processing completed!");

    return {
      success: true,
      message: job.data.message,
    };
  },

  {
    connection,
    concurrency: 2,
  }
);

worker.on("completed", (job, result) => {
  console.log("Completed:", job.id, result);
});

worker.on("failed", (job, error) => {
  console.log("Failed:", job?.id, error.message);
});

worker.on("error", (error) => {
  console.error("Worker error:", error.message);
});