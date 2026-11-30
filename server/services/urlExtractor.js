/**
 * URL Article Extractor
 * Fetches HTML from article URLs and cleanly extracts title, main text body, and domain.
 */

const axios = require('axios');
const cheerio = require('cheerio');
const { cleanHtmlAndWhitespace, extractDomainFromUrl } = require('../utils/textCleaner');

const extractArticleFromUrl = async (targetUrl) => {
  if (!targetUrl || typeof targetUrl !== 'string') {
    throw new Error('A valid URL must be provided');
  }

  let formattedUrl = targetUrl.trim();
  if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
    formattedUrl = 'https://' + formattedUrl;
  }

  const domain = extractDomainFromUrl(formattedUrl);
  if (!domain) {
    throw new Error('Could not parse a valid domain from the provided URL');
  }

  try {
    const response = await axios.get(formattedUrl, {
      timeout: 12000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Upgrade-Insecure-Requests': '1',
      },
      maxRedirects: 5,
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Remove noise elements
    $('script, style, noscript, nav, footer, header, aside, .advertisement, .ad, .social-share, .comments, iframe').remove();

    // Extract title
    let title =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('h1').first().text() ||
      $('title').text() ||
      '';
    title = cleanHtmlAndWhitespace(title);

    // Extract text content from article-specific containers or paragraph elements
    let paragraphs = [];
    
    // Check semantic containers first
    const containers = $('article, [role="main"], .article-body, .article-content, .story-body, .entry-content, main');
    if (containers.length > 0) {
      containers.find('p').each((i, el) => {
        const pText = cleanHtmlAndWhitespace($(el).text());
        if (pText.length > 20) {
          paragraphs.push(pText);
        }
      });
    }

    // Fallback: collect all body paragraphs if semantic container was not found
    if (paragraphs.length === 0) {
      $('body p').each((i, el) => {
        const pText = cleanHtmlAndWhitespace($(el).text());
        if (pText.length > 25) {
          paragraphs.push(pText);
        }
      });
    }

    let extractedText = paragraphs.join('\n\n');

    // If still empty or minimal, fallback to cleaned body text
    if (extractedText.length < 50) {
      extractedText = cleanHtmlAndWhitespace($('body').text());
    }

    if (!extractedText || extractedText.length < 30) {
      throw new Error('Unable to extract sufficient article text from this URL. Please paste the text directly.');
    }

    return {
      title: title || 'Extracted Article',
      text: extractedText,
      domain,
      sourceUrl: formattedUrl,
    };
  } catch (err) {
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      throw new Error(
        `This website (${domain}) blocks automated scrapers with HTTP ${err.response.status}. Please copy and paste the article text directly into the Text Analysis tab.`
      );
    }
    if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
      throw new Error(`Timeout fetching URL (${targetUrl}). The website took too long to respond.`);
    }
    throw new Error(`Article extraction failed: ${err.message}`);
  }
};

module.exports = { extractArticleFromUrl };
