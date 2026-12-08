import express from "express";
import { getMonitorHistory } from "../controllers/monitorHistory.controller.js";

import {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  toggleMonitor,
  deleteMonitor,
} from "../controllers/monitor.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
  .post(createMonitor)
  .get(getMonitors);

router.route("/:id")
  .get(getMonitorById)
  .patch(updateMonitor)
  .delete(deleteMonitor);

router.patch("/:id/toggle", toggleMonitor);

router.get("/:monitorId/history", protect, getMonitorHistory);

export default router;