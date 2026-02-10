const mongoose = require("mongoose");

const LabAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    labTitle: {
      type: String,
      required: true
    },

    metrics: {
      accuracy: {
        type: Number,
        min: 0,
        max: 100
      },
      decisionQuality: {
        type: Number,
        min: 0,
        max: 100
      },
      efficiency: {
        type: Number,
        min: 0,
        max: 100
      },
      timeManagement: {
        type: Number,
        min: 0,
        max: 100
      }
    },

    overallSkillScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },

    remediation: [
      {
        type: String
      }
    ],

    passed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("LabAttempt", LabAttemptSchema);
