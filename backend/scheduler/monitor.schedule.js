import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

import connectDB from "../config/db.js";
import Monitor from "../models/monitor.model.js";
import { enqueueMonitorCheck } from "../services/monitorJob.service.js";

await connectDB();

let isRunning = false;

const scheduleDueMonitors = async () => {
  if (isRunning) return;

  isRunning = true;

  try {
    const now = new Date();

    // Find active monitors whose checking time has arrived
    const dueMonitors = await Monitor.find({
      isActive: true,
      $or: [
        { nextCheckAt: { $lte: now } },
        { nextCheckAt: null },
      ],
    });

    console.log("Due monitors found:", dueMonitors.length);

    for (const monitor of dueMonitors) {
      await enqueueMonitorCheck(
        monitor._id,
        monitor.nextCheckAt
      );
    }

  } catch (error) {
    console.error("Scheduler error:", error);

  } finally {
    isRunning = false;
  }
};

// Run once immediately
await scheduleDueMonitors();

// Run every 10 seconds
setInterval(scheduleDueMonitors, 10000);

console.log("PulseWatch scheduler started");