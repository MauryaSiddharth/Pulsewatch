import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { Queue } from "bullmq";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

const connection = process.env.REDIS_URL
  ? { url: process.env.REDIS_URL }
  : {
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT) || 6379,
    };

const monitorQueue = new Queue("pulsewatch-website-checks", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: 1000,
    removeOnFail: 1000,
  },
});

monitorQueue.on("error", (error) => {
  console.error("Monitor Queue error:", error.message);
});

export default monitorQueue;