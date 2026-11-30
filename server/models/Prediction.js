const mongoose = require('mongoose');

const attentionTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true },
    weight: { type: Number, required: true },
  },
  { _id: false }
);

const predictionSchema = new mongoose.Schema(
  {
    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Article',
      required: true,
      index: true,
    },
    label: {
      type: String,
      enum: ['REAL', 'FAKE', 'UNCERTAIN'],
      required: true,
    },
    confidenceScore: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    fakeProbability: {
      type: Number,
      default: 0.5,
    },
    attentionHighlights: [attentionTokenSchema],
    verdict: {
      type: String,
      enum: ['REAL', 'FAKE', 'UNCERTAIN'],
      required: true,
      index: true,
    },
    mockMode: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

module.exports = mongoose.model('Prediction', predictionSchema);
