import { Queue } from "bullmq";
import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || process.env.REDIS_URI;

if (!redisUrl) {
  throw new Error("REDIS_URL is missing from environment variables");
}

const connection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,
  connectTimeout: 10000,
  retryStrategy(times) {
    const delay = Math.min(times * 1000, 10000);
    console.log(`Queue Redis reconnecting in ${delay}ms`);
    return delay;
  },
});

connection.on("connect", () => {
  console.log("Queue Redis connected");
});

connection.on("ready", () => {
  console.log("Queue Redis ready");
});

connection.on("error", (error) => {
  console.error("Queue Redis error:", error.message);
});

connection.on("close", () => {
  console.error("Queue Redis connection closed");
});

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

// import path from "path";
// import { fileURLToPath } from "url";
// import dotenv from "dotenv";
// import { Queue } from "bullmq";
// import Redis from "ioredis";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// dotenv.config({ path: path.resolve(__dirname, "../.env") });
// dotenv.config();

// const redisUrl = process.env.REDIS_URL || process.env.REDIS_URI;
// const connection = redisUrl
//   ? new Redis(redisUrl, { maxRetriesPerRequest: null })
//   : new Redis({
//       host: process.env.REDIS_HOST || "127.0.0.1",
//       port: Number(process.env.REDIS_PORT) || 6379,
//       maxRetriesPerRequest: null,
//     });

// connection.on("error", (error) => {
//   console.error("Queue Redis error:", error.message);
// });

// const monitorQueue = new Queue("pulsewatch-website-checks", {
//   connection,
//   defaultJobOptions: {
//     attempts: 3,
//     backoff: {
//       type: "exponential",
//       delay: 1000,
//     },
//     removeOnComplete: 1000,
//     removeOnFail: 1000,
//   },
// });

// monitorQueue.on("error", (error) => {
//   console.error("Monitor Queue error:", error.message);
// });

// export default monitorQueue;