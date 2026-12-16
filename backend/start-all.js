// Combined entrypoint for free-tier hosting (runs API server, scheduler, and worker in one process)
import "./server.js";
import "./scheduler/monitor.schedule.js";
import "./workers/monitor.worker.js";
