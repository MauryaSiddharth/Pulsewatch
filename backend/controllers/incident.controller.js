
import mongoose from "mongoose";
import Incident from "../models/incident.model.js";
import Monitor from "../models/monitor.model.js";

// GET /api/incidents
export const getAllIncidents = async (req, res) => {
  try {
    const { status, monitorId, page = 1, limit = 10 } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    if (status && !["OPEN", "RESOLVED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident status",
      });
    }

    if (monitorId && !mongoose.Types.ObjectId.isValid(monitorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    // Find monitors belonging to logged-in user
    const monitors = await Monitor.find({
      userId: req.user._id,
    }).select("_id");

    const monitorIds = monitors.map((m) => m._id);

    // If monitorId filter is provided, verify it belongs to this user
    if (monitorId) {
      const ownsMonitor = monitorIds.some((id) => id.toString() === monitorId);
      if (!ownsMonitor) {
        return res.status(404).json({
          success: false,
          message: "Monitor not found",
        });
      }
    }

    const filter = {
      monitorId: monitorId ? monitorId : { $in: monitorIds },
    };

    if (status) {
      filter.status = status;
    }

    const skip = (currentPage - 1) * pageLimit;

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .populate("monitorId", "name url")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Incident.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: incidents,
      pagination: {
        page: currentPage,
        limit: pageLimit,
        total,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    console.error("Get incidents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch incidents",
    });
  }
};

// GET /api/incidents/:id
export const getIncidentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(id).populate(
      "monitorId",
      "name url userId"
    );

    if (!incident || !incident.monitorId) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    if (incident.monitorId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this incident",
      });
    }

    const result = incident.toObject();
    delete result.monitorId.userId;

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Get incident error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch incident",
    });
  }
};

// PATCH /api/incidents/:id/resolve
export const resolveIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(id).populate(
      "monitorId",
      "name url userId"
    );

    if (!incident || !incident.monitorId) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    if (incident.monitorId.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to resolve this incident",
      });
    }

    if (incident.status === "RESOLVED") {
      return res.status(400).json({
        success: false,
        message: "Incident is already resolved",
      });
    }

    incident.status = "RESOLVED";
    incident.resolvedAt = new Date();
    await incident.save();

    const result = incident.toObject();
    delete result.monitorId.userId;

    return res.status(200).json({
      success: true,
      message: "Incident resolved",
      data: result,
    });
  } catch (error) {
    console.error("Resolve incident error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resolve incident",
    });
  }
};
