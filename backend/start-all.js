import "dotenv/config";

await import("./server.js");
await import("./scheduler/monitor.schedule.js");
await import("./workers/monitor.worker.js");

// // Combined entrypoint for free-tier hosting (runs API server, scheduler, and worker in one process)
// import "./server.js";
// import "./scheduler/monitor.schedule.js";
// import "./workers/monitor.worker.js";
