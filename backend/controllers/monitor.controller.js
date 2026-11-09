
import Monitor from "../models/monitor.model.js";

export const createMonitor = async (req, res) => {
  try {
    const { name, url, interval, timeout } = req.body;

    // 1. Validate required fields
    if (!name || !url) {
      return res.status(400).json({
        success: false,
        message: "Name and URL are required",
      });
    }

    // 2. Validate URL
    let parsedUrl;

    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid URL",
      });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        success: false,
        message: "Only HTTP and HTTPS URLs are allowed",
      });
    }

    // 3. Validate interval
    const selectedInterval = interval ?? 5;

    if (![1, 5, 10].includes(selectedInterval)) {
      return res.status(400).json({
        success: false,
        message: "Interval must be 1, 5 or 10 minutes",
      });
    }

    // 4. Create monitor
    const monitor = await Monitor.create({
      userId: req.user._id,
      name: name.trim(),
      url: parsedUrl.toString(),
      interval: selectedInterval,
      timeout: timeout ?? 10000,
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




    // all monitors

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



        //   single monitors

export const getMonitorById = async (req, res) => {
  try {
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




       // update monitor 


export const updateMonitor = async (req, res) => {
  try {
    const allowedFields = ["name", "url", "interval", "timeout"];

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
      if (typeof updates.url !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid URL",
        });
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(updates.url);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid URL",
        });
      }

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({
          success: false,
          message: "Only HTTP and HTTPS URLs are allowed",
        });
      }

      updates.url = parsedUrl.toString();
    }

    if (updates.interval !== undefined &&
        ![1, 5, 10].includes(updates.interval)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interval",
      });
    }

    if (updates.timeout !== undefined &&
        (!Number.isInteger(updates.timeout) ||
         updates.timeout < 1000 ||
         updates.timeout > 30000)) {
      return res.status(400).json({
        success: false,
        message: "Timeout must be between 1000 and 30000 ms",
      });
    }

    const monitor = await Monitor.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      {
        $set: {
          ...updates,
          ...(updates.interval !== undefined ||
              updates.url !== undefined ||
              updates.timeout !== undefined
            ? { nextCheckAt: new Date() }
            : {}),
        },
      },
      {
        new: true,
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





//  pause and resume monitor 

export const toggleMonitor = async (req, res) => {
  try {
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

    if (monitor.isActive) {
      monitor.nextCheckAt = new Date();
    } else {
      monitor.nextCheckAt = null;
    }

    await monitor.save();

    return res.status(200).json({
      success: true,
      message: monitor.isActive
        ? "Monitor resumed"
        : "Monitor paused",
      monitor,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to toggle monitor",
    });
  }
};




//  delete monitor 
export const deleteMonitor = async (req, res) => {
  try {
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