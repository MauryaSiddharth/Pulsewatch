import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getAllIncidents,
  getIncidentById,
  resolveIncident,
} from "../controllers/incident.controller.js";

const router = express.Router();

router.use(protect);

router.get("/", getAllIncidents);
router.get("/:id", getIncidentById);
router.patch("/:id/resolve", resolveIncident);

export default router;
