/**
 * Global Constants and Configuration Values for Fake News Detection System
 */

module.exports = {
  VERDICTS: {
    REAL: 'REAL',
    FAKE: 'FAKE',
    UNCERTAIN: 'UNCERTAIN',
  },

  ROLES: {
    USER: 'user',
    ADMIN: 'admin',
  },

  RETRAINING_STATUS: {
    PENDING: 'pending',
    REVIEWED: 'reviewed',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  },

  VERIFICATION_STATUS: {
    VERIFIED: 'VERIFIED',
    UNVERIFIED: 'UNVERIFIED',
    NO_DATA: 'NO_DATA',
    UNAVAILABLE: 'UNAVAILABLE',
  },

  // Decision Thresholds for Verdict Engine
  THRESHOLDS: {
    // If fake probability >= 0.62 and no high-trust override, verdict is FAKE
    FAKE_PROBABILITY_HIGH: 0.62,
    // If fake probability <= 0.38 and no conflict, verdict is REAL
    FAKE_PROBABILITY_LOW: 0.38,
    // Scores between 0.38 and 0.62 indicate ambiguity -> UNCERTAIN
    CONFIDENCE_AMBIGUOUS_LOWER: 0.38,
    CONFIDENCE_AMBIGUOUS_UPPER: 0.62,
    // High-trust domain minimum score
    HIGH_TRUST_DOMAIN_MIN: 80,
    // Low-trust domain maximum score
    LOW_TRUST_DOMAIN_MAX: 40,
  },
};
