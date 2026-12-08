import express from "express";
import {
  getMonitorHistory,
  getMonitorStats,
} from "../controllers/monitorHistory.controller.js";
import {
  createMonitor,
  getMonitors,
  getDashboardSummary,
  getMonitorById,
  updateMonitor,
  toggleMonitor,
  deleteMonitor,
} from "../controllers/monitor.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/summary", getDashboardSummary);

router.route("/").post(createMonitor).get(getMonitors);

router
  .route("/:id")
  .get(getMonitorById)
  .patch(updateMonitor)
  .delete(deleteMonitor);

router.patch("/:id/toggle", toggleMonitor);

router.get("/:monitorId/history", getMonitorHistory);
router.get("/:monitorId/stats", getMonitorStats);

export default router;