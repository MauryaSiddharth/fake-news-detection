/**
 * Verification and Fact-Checking Service
 * 
 * - Verifies domain against the TrustedSource database
 * - Queries external Fact Check API if FACT_CHECK_API_KEY is configured
 * - Clearly distinguishes domain reputation from content-level fact checks
 * - Transparent fallback when external API is not configured or offline
 */

const axios = require('axios');
const TrustedSource = require('../models/TrustedSource');
const { VERIFICATION_STATUS } = require('../config/constants');

class VerificationService {
  /**
   * Checks domain credibility against the TrustedSource collection
   */
  async checkDomainCredibility(domain) {
    if (!domain) {
      return {
        domain: null,
        name: 'Unknown / Direct Input',
        credibilityScore: 50,
        matched: false,
        note: 'Direct text submission without source domain',
      };
    }

    try {
      const cleanDomain = domain.toLowerCase().trim().replace(/^www\./, '');

      let source = null;
      if (TrustedSource.db && TrustedSource.db.readyState === 1) {
        // Direct exact match
        source = await TrustedSource.findOne({ domain: cleanDomain });

        // Suffix / parent domain match (e.g. bbc.co.uk vs bbc.com)
        if (!source) {
          const parts = cleanDomain.split('.');
          if (parts.length > 2) {
            const rootDomain = parts.slice(-2).join('.');
            source = await TrustedSource.findOne({ domain: rootDomain });
          }
        }
      }

      if (source) {
        return {
          domain: source.domain,
          name: source.name,
          credibilityScore: source.credibilityScore,
          category: source.category,
          matched: true,
          note: `Matched trusted publisher database with credibility ${source.credibilityScore}/100`,
        };
      }

      return {
        domain: cleanDomain,
        name: cleanDomain,
        credibilityScore: 50,
        matched: false,
        note: 'Domain not in verified publisher registry. Default neutral baseline applied.',
      };
    } catch (err) {
      console.warn(`[VerificationService] DB lookup error for domain ${domain}: ${err.message}`);
      return {
        domain,
        name: domain,
        credibilityScore: 50,
        matched: false,
        note: 'Database lookup unavailable',
      };
    }
  }

  /**
   * Queries external Fact Check Tools API (Google ClaimReview API) if API key is provided
   */
  async queryExternalFactCheck(queryText) {
    const apiKey = process.env.FACT_CHECK_API_KEY;

    if (!apiKey) {
      return {
        status: VERIFICATION_STATUS.UNAVAILABLE,
        provider: 'None configured',
        message: 'External fact-check API is not configured. Add FACT_CHECK_API_KEY in server/.env to enable automated ClaimReview lookup.',
        claims: [],
      };
    }

    // Prepare search query: extract up to 15 key words
    const queryWords = (queryText || '')
      .replace(/[^\w\s]/gi, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 10)
      .join(' ');

    if (!queryWords) {
      return {
        status: VERIFICATION_STATUS.NO_DATA,
        provider: 'Google Fact Check Tools API',
        message: 'Insufficient query keywords to perform claim search.',
        claims: [],
      };
    }

    try {
      const url = `https://factchecktools.googleapis.com/v1alpha1/claims:search`;
      const response = await axios.get(url, {
        params: {
          query: queryWords,
          key: apiKey,
          languageCode: 'en',
        },
        timeout: 6000,
      });

      const claimsData = response.data.claims || [];
      if (claimsData.length === 0) {
        return {
          status: VERIFICATION_STATUS.NO_DATA,
          provider: 'Google Fact Check Tools API',
          message: 'No published fact-check claims found matching these keywords.',
          claims: [],
        };
      }

      // Format claims
      const claims = claimsData.slice(0, 3).map((item) => {
        const review = (item.claimReview && item.claimReview[0]) || {};
        return {
          text: item.text,
          claimant: item.claimant || 'Unknown',
          publisher: (review.publisher && review.publisher.name) || 'Independent Fact-Checker',
          textualRating: review.textualRating || 'Unrated',
          url: review.url || null,
        };
      });

      return {
        status: VERIFICATION_STATUS.VERIFIED,
        provider: 'Google Fact Check Tools API',
        message: `Found ${claims.length} relevant external fact-check reviews.`,
        claims,
      };
    } catch (err) {
      console.warn(`[VerificationService] Fact check API failed: ${err.message}`);
      return {
        status: VERIFICATION_STATUS.UNAVAILABLE,
        provider: 'Google Fact Check Tools API',
        message: `External fact check service unavailable: ${err.message}`,
        claims: [],
      };
    }
  }

  /**
   * Main verification handler combining domain credibility and fact checking
   */
  async verify({ domain, text, title }) {
    const domainResult = await this.checkDomainCredibility(domain);
    const factCheckResult = await this.queryExternalFactCheck(title || text);

    const sourceReferences = [
      {
        domain: domainResult.domain || 'direct_input',
        name: domainResult.name,
        credibilityScore: domainResult.credibilityScore,
        matched: domainResult.matched,
      },
    ];

    let overallStatus = factCheckResult.status;
    if (domainResult.matched && overallStatus === VERIFICATION_STATUS.UNAVAILABLE) {
      overallStatus = VERIFICATION_STATUS.UNVERIFIED;
    }

    return {
      domainResult,
      factCheckResult,
      sourceReferences,
      status: overallStatus,
    };
  }
}

module.exports = new VerificationService();
