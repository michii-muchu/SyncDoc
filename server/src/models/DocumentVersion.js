
const mongoose = require("mongoose");

const documentVersionSchema = new mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
    },

    versionNumber: {
      type: Number,
      required: true,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate version numbers for the same document
documentVersionSchema.index(
  { document: 1, versionNumber: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "DocumentVersion",
  documentVersionSchema
);
