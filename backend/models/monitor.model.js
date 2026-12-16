
import mongoose from "mongoose";

const monitorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    method: {
      type: String,
      enum: ["GET"],
      default: "GET",
    },

    interval: {
      type: Number,
      enum: [1, 5, 10],
      default: 5,
    },

    timeout: {
      type: Number,
      default: 10000,
      min: 1000,
      max: 30000,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    emailAlerts: {
      type: Boolean,
      default: true,
    },

    status: {
      type: String,
      enum: ["UNKNOWN", "UP", "DOWN"],
      default: "UNKNOWN",
    },

    consecutiveFailures: {
  type: Number,
  default: 0,
  min: 0,
},

    lastCheckedAt: {
      type: Date,
      default: null,
    },

    nextCheckAt: {
      type: Date,
      default: null,
    },
    
  },
  { timestamps: true }
);

// Helps the scheduler find active monitors due for checking
monitorSchema.index({ isActive: 1, nextCheckAt: 1 });

const Monitor = mongoose.model("Monitor", monitorSchema);

export default Monitor;
