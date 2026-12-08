import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { updateIncidentState } from "../services/incident.service.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

import connectDB from "../config/db.js";
import { Worker } from "bullmq";
import Redis from "ioredis";

import Monitor from "../models/monitor.model.js";
import MonitorResult from "../models/monitorResult.model.js";
import checkWebsite from "../services/checkWebsite.service.js";

const redisUrl = process.env.REDIS_URL || process.env.REDIS_URI;
const connection = redisUrl
  ? new Redis(redisUrl, { maxRetriesPerRequest: null })
  : new Redis({
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT) || 6379,
      maxRetriesPerRequest: null,
    });

connection.on("error", (error) => {
  console.error("Redis connection error:", error.message);
});

await connectDB();

const monitorWorker = new Worker(
  "pulsewatch-website-checks",
  async (job) => {
    console.log("processing job", job.id);

    const { monitorId } = job.data;

    const monitor = await Monitor.findById(monitorId);

    if (!monitor) {
      console.log("Monitor not found:", monitorId);
      return {
        skipped: true,
        reason: "Monitor not found",
      };
    }

    if (!monitor.isActive) {
      console.log("monitor is paused", monitorId);
      return { skipped: true, reason: "Monitor is inactive" };
    }

    const timeoutMs = Number(monitor.timeout) || 10000;
    const result = await checkWebsite(monitor.url, timeoutMs);

    console.log("website check result", result);

    // save monitoring result
    await MonitorResult.create({
      monitorId: monitor._id,
      statusCode: result.statusCode,
      responseTime: result.responseTime,
      isUp: result.isUp,
      errorMessage: result.errorMessage,
      checkedAt: new Date(),
    });


    await updateIncidentState(monitor._id, result);
     


    const checkedAt = new Date();
    const intervalMinutes = Number(monitor.interval) || 5;

    await Monitor.findByIdAndUpdate(monitor._id, {
      $set: {
        status: result.isUp ? "UP" : "DOWN",
        lastCheckedAt: checkedAt,
        nextCheckAt: new Date(
          checkedAt.getTime() + intervalMinutes * 60 * 1000
        ),
      },
    });

    console.log(
      `${monitor.name} is ${result.isUp ? "UP" : "DOWN"}`
    );

    // Return job result
    return {
      monitorId: monitor._id.toString(),
      isUp: result.isUp,
      responseTime: result.responseTime,
    };
  },
  {
    connection,
    concurrency: 5,
  }
);

// Worker events
monitorWorker.on("completed", (job, result) => {
  console.log("Job completed:", job.id, result);
});

monitorWorker.on("failed", (job, error) => {
  console.error("Job failed:", job?.id, error?.message || error);
});

monitorWorker.on("error", (error) => {
  console.error("Worker error:", error);
});

console.log("PulseWatch monitoring worker started");