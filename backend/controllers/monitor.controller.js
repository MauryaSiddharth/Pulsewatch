
import mongoose from "mongoose";
import Monitor from "../models/monitor.model.js";
import MonitorResult from "../models/monitorResult.model.js";
import Incident from "../models/incident.model.js";
import { validateMonitorUrl } from "../utils/validateUrl.js";

// POST /api/monitors
export const createMonitor = async (req, res) => {
  try {
    const { name, url, interval, timeout, emailAlerts } = req.body;

    if (!name || typeof name !== "string" || !name.trim() || !url) {
      return res.status(400).json({
        success: false,
        message: "Name and URL are required",
      });
    }

    const urlCheck = await validateMonitorUrl(url);
    if (!urlCheck.valid) {
      return res.status(400).json({
        success: false,
        message: urlCheck.message,
      });
    }

    const selectedInterval = interval ?? 5;
    if (![1, 5, 10].includes(selectedInterval)) {
      return res.status(400).json({
        success: false,
        message: "Interval must be 1, 5 or 10 minutes",
      });
    }

    const selectedTimeout = timeout ?? 10000;
    if (
      !Number.isInteger(selectedTimeout) ||
      selectedTimeout < 1000 ||
      selectedTimeout > 30000
    ) {
      return res.status(400).json({
        success: false,
        message: "Timeout must be between 1000 and 30000 ms",
      });
    }

    const monitor = await Monitor.create({
      userId: req.user._id,
      name: name.trim(),
      url: urlCheck.url,
      interval: selectedInterval,
      timeout: selectedTimeout,
      emailAlerts: typeof emailAlerts === "boolean" ? emailAlerts : true,
      status: "UNKNOWN",
      isActive: true,
      nextCheckAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Monitor created successfully",
      monitor,
    });
  } catch (error) {
    console.error("Create monitor error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create monitor",
    });
  }
};

// GET /api/monitors
export const getMonitors = async (req, res) => {
  try {
    const monitors = await Monitor.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: monitors.length,
      monitors,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch monitors",
    });
  }
};

// GET /api/monitors/summary
export const getDashboardSummary = async (req, res) => {
  try {
    const userMonitors = await Monitor.find({ userId: req.user._id }).select(
      "_id status isActive"
    );

    const monitorIds = userMonitors.map((m) => m._id);

    const openIncidents = await Incident.countDocuments({
      monitorId: { $in: monitorIds },
      status: "OPEN",
    });

    const totalMonitors = userMonitors.length;
    const activeMonitors = userMonitors.filter((m) => m.isActive).length;
    const upMonitors = userMonitors.filter((m) => m.status === "UP").length;
    const downMonitors = userMonitors.filter((m) => m.status === "DOWN").length;

    return res.status(200).json({
      success: true,
      summary: {
        totalMonitors,
        activeMonitors,
        upMonitors,
        downMonitors,
        openIncidents,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard summary",
    });
  }
};

// GET /api/monitors/:id
export const getMonitorById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    const monitor = await Monitor.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    return res.status(200).json({
      success: true,
      monitor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch monitor",
    });
  }
};

// PATCH /api/monitors/:id
export const updateMonitor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    const allowedFields = ["name", "url", "interval", "timeout", "emailAlerts"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid monitor name",
        });
      }
      updates.name = updates.name.trim();
    }

    if (updates.url !== undefined) {
      const urlCheck = await validateMonitorUrl(updates.url);
      if (!urlCheck.valid) {
        return res.status(400).json({
          success: false,
          message: urlCheck.message,
        });
      }
      updates.url = urlCheck.url;
    }

    if (
      updates.interval !== undefined &&
      ![1, 5, 10].includes(updates.interval)
    ) {
      return res.status(400).json({
        success: false,
        message: "Interval must be 1, 5 or 10 minutes",
      });
    }

    if (
      updates.timeout !== undefined &&
      (!Number.isInteger(updates.timeout) ||
        updates.timeout < 1000 ||
        updates.timeout > 30000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Timeout must be between 1000 and 30000 ms",
      });
    }

    if (
      updates.emailAlerts !== undefined &&
      typeof updates.emailAlerts !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "emailAlerts must be a boolean",
      });
    }

    const shouldReschedule =
      updates.interval !== undefined ||
      updates.url !== undefined ||
      updates.timeout !== undefined;

    const monitor = await Monitor.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      {
        $set: {
          ...updates,
          ...(shouldReschedule ? { nextCheckAt: new Date() } : {}),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Monitor updated",
      monitor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update monitor",
    });
  }
};

// PATCH /api/monitors/:id/toggle
export const toggleMonitor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    const monitor = await Monitor.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    monitor.isActive = !monitor.isActive;
    monitor.nextCheckAt = monitor.isActive ? new Date() : null;

    await monitor.save();

    return res.status(200).json({
      success: true,
      message: monitor.isActive ? "Monitor resumed" : "Monitor paused",
      monitor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to toggle monitor",
    });
  }
};

// DELETE /api/monitors/:id
export const deleteMonitor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    const monitor = await Monitor.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    // Clean up check history and incidents for this deleted monitor
    await Promise.all([
      MonitorResult.deleteMany({ monitorId: monitor._id }),
      Incident.deleteMany({ monitorId: monitor._id }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Monitor deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete monitor",
    });
  }
};