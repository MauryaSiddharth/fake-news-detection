const mongoose = require('mongoose');

const sourceReferenceSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true },
    name: { type: String, required: true },
    credibilityScore: { type: Number, required: true },
    matched: { type: Boolean, default: false },
  },
  { _id: false }
);

const verificationLogSchema = new mongoose.Schema(
  {
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
      index: true,
    },
    factCheckResult: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    sourceReferences: [sourceReferenceSchema],
    status: {
      type: String,
      enum: ['VERIFIED', 'UNVERIFIED', 'NO_DATA', 'UNAVAILABLE'],
      default: 'UNAVAILABLE',
    },
    domainChecked: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('VerificationLog', verificationLogSchema);
