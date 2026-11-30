/**
 * Multi-Signal Verdict Synthesis Engine
 * Combines ML Deep Learning probability, domain credibility, and fact-checking reviews.
 * 
 * Supports 3 verdicts:
 * - REAL: Strong probability of genuine reporting and reputable or neutral sourcing
 * - FAKE: High probability of fabrication, sensationalism, or debunked claims
 * - UNCERTAIN: Ambiguous score, borderline confidence, or conflicting signals
 */

const { VERDICTS, THRESHOLDS } = require('../config/constants');

class VerdictEngine {
  synthesize({ mlResult, domainResult, factCheckResult }) {
    const fakeProb = mlResult.fakeProbability !== undefined ? mlResult.fakeProbability : 0.50;
    const mlConfidence = mlResult.confidenceScore !== undefined ? mlResult.confidenceScore : 0.50;
    const mlLabel = mlResult.label || (fakeProb >= 0.5 ? 'FAKE' : 'REAL');

    const domainMatched = !!(domainResult && domainResult.matched);
    const domainCredibility = (domainResult && domainResult.credibilityScore) || 50;

    // Check external fact check claims for explicit ratings
    let factCheckFlag = null;
    if (factCheckResult && Array.isArray(factCheckResult.claims) && factCheckResult.claims.length > 0) {
      for (const claim of factCheckResult.claims) {
        const rating = (claim.textualRating || '').toLowerCase();
        if (
          rating.includes('false') ||
          rating.includes('pants on fire') ||
          rating.includes('debunk') ||
          rating.includes('incorrect') ||
          rating.includes('fake') ||
          rating.includes('hoax')
        ) {
          factCheckFlag = 'FALSE';
          break;
        } else if (
          rating.includes('true') ||
          rating.includes('correct') ||
          rating.includes('accurate') ||
          rating.includes('verified')
        ) {
          factCheckFlag = 'TRUE';
          break;
        }
      }
    }

    // 1. External fact-check override (Highest authority if present)
    if (factCheckFlag === 'FALSE') {
      return {
        verdict: VERDICTS.FAKE,
        predictedLabel: 'FAKE',
        confidenceScore: Math.max(mlConfidence, 0.90),
        rationale: 'External fact-checkers confirmed this claim has been debunked or rated false.',
      };
    }

    if (factCheckFlag === 'TRUE') {
      return {
        verdict: VERDICTS.REAL,
        predictedLabel: 'REAL',
        confidenceScore: Math.max(mlConfidence, 0.88),
        rationale: 'External fact-checking organizations verified this claim as accurate.',
      };
    }

    // 2. High fake probability (Linguistic indicators of fabrication/sensationalism)
    if (fakeProb >= THRESHOLDS.FAKE_PROBABILITY_HIGH) {
      if (domainMatched && domainCredibility >= THRESHOLDS.HIGH_TRUST_DOMAIN_MIN) {
        // Conflicting signals: ML flags sensationalist wording, but source is reputable
        return {
          verdict: VERDICTS.UNCERTAIN,
          predictedLabel: mlLabel,
          confidenceScore: 0.55,
          rationale: `Linguistic analysis detected sensational patterns (${(fakeProb * 100).toFixed(1)}%), but published on verified high-trust domain (${domainResult.name}). Marked UNCERTAIN to prevent false positives.`,
        };
      }

      return {
        verdict: VERDICTS.FAKE,
        predictedLabel: 'FAKE',
        confidenceScore: mlConfidence,
        rationale: `Deep learning pattern analysis identified high likelihood of misinformation (${(fakeProb * 100).toFixed(1)}% probability).`,
      };
    }

    // 3. Low fake probability (Linguistic indicators of factual reporting)
    if (fakeProb <= THRESHOLDS.FAKE_PROBABILITY_LOW) {
      if (domainCredibility <= THRESHOLDS.LOW_TRUST_DOMAIN_MAX) {
        return {
          verdict: VERDICTS.UNCERTAIN,
          predictedLabel: mlLabel,
          confidenceScore: 0.55,
          rationale: `Linguistic style appears neutral, but domain credibility is low or dubious (${domainCredibility}/100).`,
        };
      }

      return {
        verdict: VERDICTS.REAL,
        predictedLabel: 'REAL',
        confidenceScore: mlConfidence,
        rationale: `Deep learning analysis identified typical patterns of verified journalism (${((1 - fakeProb) * 100).toFixed(1)}% authenticity probability).`,
      };
    }

    // 4. Ambiguous intermediate range
    return {
      verdict: VERDICTS.UNCERTAIN,
      predictedLabel: mlLabel,
      confidenceScore: mlConfidence,
      rationale: `Model confidence is in the intermediate range (${(fakeProb * 100).toFixed(1)}%). Evidence is insufficient to definitively classify as Real or Fake without additional external confirmation.`,
    };
  }
}

module.exports = new VerdictEngine();
