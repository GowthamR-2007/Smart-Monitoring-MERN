const mongoose = require("mongoose");

const inspectionSchema = new mongoose.Schema(
  {
    machine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Machine",
      required: true,
    },
    inspector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    checklistResults: [
      {
        item: {
          type: String,
          required: true,
        },
        status: {
          type: String,
          enum: ["Pass", "Fail", "N/A"],
          required: true,
        },
        remarks: String,
      },
    ],
    result: {
      type: String,
      enum: ["Pass", "Fail"],
      required: true,
    },
    photos: [String],
    inspectedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Inspection", inspectionSchema);