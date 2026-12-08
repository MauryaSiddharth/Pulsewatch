
import Monitor from "../models/monitor.model.js";
import MonitorResult from "../models/monitorResult.model.js";

export const getMonitorHistory = async (req, res) => {
  try {
    const { monitorId } = req.params;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    // Verify that this monitor belongs to the logged-in user.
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
