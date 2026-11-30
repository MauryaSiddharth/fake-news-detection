/**
 * Text Cleaning and Sanitization Utilities
 */

const cleanHtmlAndWhitespace = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    return '';
  }

  return rawText
    // Remove HTML tags
    .replace(/<[^>]*>/g, ' ')
    // Decode common HTML entities
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    // Remove invisible control characters
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Normalize repeated whitespace/newlines
    .replace(/\s+/g, ' ')
    .trim();
};

const extractDomainFromUrl = (urlStr) => {
  if (!urlStr || typeof urlStr !== 'string') {
    return null;
  }

  try {
    let normalized = urlStr.trim();
    if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
      normalized = 'https://' + normalized;
    }
    const parsed = new URL(normalized);
    // Remove leading 'www.'
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
};

module.exports = {
  cleanHtmlAndWhitespace,
  extractDomainFromUrl,
};
