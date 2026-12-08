
import mongoose from "mongoose";
import Monitor from "../models/monitor.model.js";
import MonitorResult from "../models/monitorResult.model.js";
import Incident from "../models/incident.model.js";

// GET /api/monitors/:monitorId/history
export const getMonitorHistory = async (req, res) => {
  try {
    const { monitorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(monitorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    // Verify that this monitor belongs to the logged-in user
    const monitor = await Monitor.findOne({
      _id: monitorId,
      userId: req.user._id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    const [results, total] = await Promise.all([
      MonitorResult.find({ monitorId: monitor._id })
        .sort({ checkedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      MonitorResult.countDocuments({ monitorId: monitor._id }),
    ]);

    return res.status(200).json({
      success: true,
      data: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get monitor history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch monitor history",
    });
  }
};

// GET /api/monitors/:monitorId/stats
export const getMonitorStats = async (req, res) => {
  try {
    const { monitorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(monitorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid monitor ID",
      });
    }

    const monitor = await Monitor.findOne({
      _id: monitorId,
      userId: req.user._id,
    });

    if (!monitor) {
      return res.status(404).json({
        success: false,
        message: "Monitor not found",
      });
    }

    const [totalChecks, upChecks, avgAgg, openIncidents] = await Promise.all([
      MonitorResult.countDocuments({ monitorId: monitor._id }),
      MonitorResult.countDocuments({ monitorId: monitor._id, isUp: true }),
      MonitorResult.aggregate([
        { $match: { monitorId: monitor._id } },
        { $group: { _id: null, avgResponseTime: { $avg: "$responseTime" } } },
      ]),
      Incident.countDocuments({ monitorId: monitor._id, status: "OPEN" }),
    ]);

    const downChecks = totalChecks - upChecks;
    const uptimePercentage =
      totalChecks > 0 ? Number(((upChecks / totalChecks) * 100).toFixed(2)) : 0;
    const avgResponseTime =
      avgAgg.length > 0 ? Math.round(avgAgg[0].avgResponseTime) : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalChecks,
        upChecks,
        downChecks,
        uptimePercentage,
        avgResponseTime,
        openIncidents,
      },
    });
  } catch (error) {
    console.error("Get monitor stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch monitor stats",
    });
  }
};
