const mongoose = require("mongoose");

const LabSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    program: {
      type: String,
      required: true
      // e.g. Molecular Biology, Bioinformatics, Fermentation
    },

    description: {
      type: String,
      default: ""
    },

    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },

    prerequisites: [
      {
        type: String
        // stores lab titles that must be completed before this lab unlocks
      }
    ],

    estimatedTime: {
      type: Number
      // minutes (for UX, not critical)
    },

    isActive: {
      type: Boolean,
      default: true
      // allows admin to disable labs without deleting
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lab", LabSchema);
