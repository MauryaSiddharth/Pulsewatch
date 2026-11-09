
import mongoose from "mongoose";

const monitorResultSchema = new mongoose.Schema({
  monitorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Monitor",
    required: true,
  },

  statusCode: {
    type: Number,
    default: null,
  },

  responseTime: {
    type: Number,
    required: true,
  },

  isUp: {
    type: Boolean,
    required: true,
  },

  errorMessage: {
    type: String,
    default: null,
  },

  checkedAt: {
    type: Date,
    default: Date.now,
  },
});

// Retrieve recent history for a monitor efficiently
monitorResultSchema.index({
  monitorId: 1,
  checkedAt: -1,
});

const MonitorResult = mongoose.model(
  "MonitorResult",
  monitorResultSchema
);

export default MonitorResult;
