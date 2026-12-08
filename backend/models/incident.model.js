
import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    monitorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },

    status: {
      type: String,
      enum: ["OPEN", "RESOLVED"],
      default: "OPEN",
    },

    reason: {
      type: String,
      required: true,
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Enforce at most one open incident per monitor
incidentSchema.index(
  { monitorId: 1 ,status:1},
  {
    unique: true,
    partialFilterExpression: { status: "OPEN" },
  }
);

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
