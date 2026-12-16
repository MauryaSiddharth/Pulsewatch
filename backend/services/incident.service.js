import Monitor from "../models/monitor.model.js";
import Incident from "../models/incident.model.js";
import User from "../models/user.model.js";
import {
  sendWarningAlert,
  sendDownAlert,
  sendRecoveryAlert,
} from "./email.service.js";

const FAILURE_THRESHOLD = 2;

const getFailureReason = (result) =>
  result.errorMessage ||
  (result.statusCode
    ? `Received HTTP ${result.statusCode}`
    : "Website check failed");

export const updateIncidentState = async (monitorId, result) => {
  // Case 1: Website is UP -> reset failure count and resolve any open incident
  if (result.isUp) {
    const monitor = await Monitor.findByIdAndUpdate(
      monitorId,
      { $set: { consecutiveFailures: 0 } },
      { returnDocument: "after" }
    );

    const resolvedIncident = await Incident.findOneAndUpdate(
      {
        monitorId,
        status: "OPEN",
      },
      {
        $set: {
          status: "RESOLVED",
          resolvedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (resolvedIncident) {
      console.log("Incident resolved:", resolvedIncident._id);

      if (monitor && monitor.emailAlerts !== false) {
        const user = await User.findById(monitor.userId).select("email");
        if (user?.email) {
          await sendRecoveryAlert({
            to: user.email,
            monitorName: monitor.name,
            url: monitor.url,
            resolvedAt: resolvedIncident.resolvedAt,
          });
        }
      }
    }

    return;
  }

  // Case 2: Website is DOWN -> increment consecutive failures
  const monitor = await Monitor.findByIdAndUpdate(
    monitorId,
    {
      $inc: { consecutiveFailures: 1 },
    },
    { returnDocument: "after" }
  );

  if (!monitor) {
    throw new Error("Monitor not found while updating incident");
  }

  const reason = getFailureReason(result);
  console.log("Consecutive failures:", monitor.consecutiveFailures);

  // Send early warning email on the 1st failed check before opening an incident
  if (monitor.consecutiveFailures < FAILURE_THRESHOLD) {
    console.log("Sending warning and waiting for another failed check");
    if (monitor.consecutiveFailures === 1 && monitor.emailAlerts !== false) {
      const user = await User.findById(monitor.userId).select("email");
      if (user?.email) {
        await sendWarningAlert({
          to: user.email,
          monitorName: monitor.name,
          url: monitor.url,
          reason,
          checkedAt: new Date(),
        });
      }
    }
    return;
  }

  // Only create and email if an OPEN incident does not already exist
  const existingOpen = await Incident.findOne({ monitorId, status: "OPEN" });
  if (existingOpen) {
    return;
  }

  try {
    const incident = await Incident.create({
      monitorId,
      status: "OPEN",
      reason,
      startedAt: new Date(),
    });

    console.log("Incident is OPEN:", incident._id);

    if (monitor.emailAlerts !== false) {
      const user = await User.findById(monitor.userId).select("email");
      if (user?.email) {
        await sendDownAlert({
          to: user.email,
          monitorName: monitor.name,
          url: monitor.url,
          reason,
          startedAt: incident.startedAt,
        });
      }
    }
  } catch (error) {
    // Ignore duplicate key error if another worker opened the incident concurrently
    if (error.code !== 11000) {
      throw error;
    }
  }
};
