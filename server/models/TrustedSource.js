const mongoose = require('mongoose');

const trustedSourceSchema = new mongoose.Schema(
  {
    domain: {
      type: String,
      required: [true, 'Domain name is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Source name is required'],
      trim: true,
    },
    credibilityScore: {
      type: Number,
      required: [true, 'Credibility score is required'],
      min: [0, 'Score cannot be less than 0'],
      max: [100, 'Score cannot exceed 100'],
      default: 85,
    },
    category: {
      type: String,
      default: 'General News',
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('TrustedSource', trustedSourceSchema);
