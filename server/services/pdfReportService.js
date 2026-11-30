/**
 * PDF Verification Report Generator using PDFKit
 */

const PDFDocument = require('pdfkit');

class PdfReportService {
  generateReport({ article, prediction, verification, user }, outputStream) {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 40,
      info: {
        Title: 'Fake News Verification Report',
        Author: 'Fake News Detection System',
        Subject: `Prediction Report #${prediction._id || 'Preview'}`,
      },
    });

    doc.pipe(outputStream);

    // Color definitions
    const primaryColor = '#1e3a8a';    // Deep Navy
    const realColor = '#15803d';       // Green
    const fakeColor = '#b91c1c';       // Red
    const uncertainColor = '#b45309';  // Amber/Yellow
    const textColor = '#1f2937';       // Dark Slate
    const lightBg = '#f3f4f6';         // Light Gray

    let verdictColor = uncertainColor;
    if (prediction.verdict === 'REAL') verdictColor = realColor;
    if (prediction.verdict === 'FAKE') verdictColor = fakeColor;

    // --- Header ---
    doc
      .fillColor(primaryColor)
      .fontSize(20)
      .font('Helvetica-Bold')
      .text('FAKE NEWS DETECTION SYSTEM', { align: 'center' });

    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('#6b7280')
      .text('B.Tech Final Year Project — Deep Learning & Verification Intelligence Report', {
        align: 'center',
      });

    doc.moveDown(0.8);
    doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.8);

    // --- Mock Mode Warning Banner ---
    if (prediction.mockMode) {
      const bannerTop = doc.y;
      doc
        .rect(40, bannerTop, 515, 34)
        .fillAndStroke('#fef3c7', '#f59e0b');

      doc
        .fillColor('#92400e')
        .font('Helvetica-Bold')
        .fontSize(9)
        .text('⚠️  MOCK MODE ACTIVE (DEMONSTRATION ONLY)', 50, bannerTop + 6);

      doc
        .font('Helvetica')
        .fontSize(8)
        .text(
          'Trained model artifacts are pending. This evaluation was calculated using deterministic heuristics.',
          50,
          bannerTop + 18
        );

      doc.y = bannerTop + 44;
    }

    // --- Metadata Row ---
    doc.fillColor(textColor).fontSize(9).font('Helvetica-Bold');
    doc.text(`Report ID: `, 40, doc.y, { continued: true });
    doc.font('Helvetica').text(`${prediction._id || 'N/A'}`);

    doc.font('Helvetica-Bold').text(`Date & Time: `, { continued: true });
    doc.font('Helvetica').text(`${new Date(prediction.createdAt || Date.now()).toLocaleString()}`);

    if (user && user.email) {
      doc.font('Helvetica-Bold').text(`Analyzed By: `, { continued: true });
      doc.font('Helvetica').text(`${user.name || user.email}`);
    }

    if (article.sourceUrl) {
      doc.font('Helvetica-Bold').text(`Source URL: `, { continued: true });
      doc.font('Helvetica').text(`${article.sourceUrl}`);
    }

    doc.moveDown(1);

    // --- Verdict Box ---
    const verdictTop = doc.y;
    doc
      .rect(40, verdictTop, 515, 60)
      .fillAndStroke(lightBg, '#d1d5db');

    doc
      .fillColor(textColor)
      .fontSize(11)
      .font('Helvetica-Bold')
      .text('SYNTHESIZED FINAL VERDICT', 55, verdictTop + 10);

    doc
      .fillColor(verdictColor)
      .fontSize(22)
      .font('Helvetica-Bold')
      .text(`${prediction.verdict}`, 55, verdictTop + 26);

    const confidencePct = ((prediction.confidenceScore || 0) * 100).toFixed(1);
    doc
      .fillColor(textColor)
      .fontSize(10)
      .font('Helvetica-Bold')
      .text(`Confidence Score: ${confidencePct}%`, 330, verdictTop + 14);

    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#4b5563')
      .text(`ML Label: ${prediction.label} (Prob: ${((prediction.fakeProbability || 0.5) * 100).toFixed(1)}%)`, 330, verdictTop + 32);

    doc.y = verdictTop + 72;

    // --- Submitted Article Content ---
    doc
      .fillColor(primaryColor)
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Submitted Content Summary');

    doc.moveDown(0.3);

    const articleText = (article.submittedText || '').trim();
    const truncatedText = articleText.length > 500 ? articleText.slice(0, 500) + '... [truncated for report]' : articleText;

    doc
      .fillColor(textColor)
      .fontSize(9)
      .font('Helvetica')
      .text(truncatedText, { lineGap: 3, align: 'justify' });

    doc.moveDown(1);

    // --- Attention Highlights ---
    doc
      .fillColor(primaryColor)
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Deep Learning Attention Highlights (Salient Tokens)');

    doc.moveDown(0.3);

    if (prediction.attentionHighlights && prediction.attentionHighlights.length > 0) {
      doc
        .fontSize(8.5)
        .font('Helvetica')
        .fillColor('#4b5563')
        .text('Tokens with highest attention weights influencing the neural sequence prediction:');

      doc.moveDown(0.3);

      const highlights = prediction.attentionHighlights.slice(0, 8);
      let tokensLine = highlights
        .map((h) => `• ${h.token} (${((h.weight || 0) * 100).toFixed(1)}%)`)
        .join('    ');

      doc
        .fontSize(9)
        .font('Helvetica-Bold')
        .fillColor(textColor)
        .text(tokensLine, { lineGap: 4 });
    } else {
      doc
        .fontSize(9)
        .font('Helvetica-Oblique')
        .fillColor('#6b7280')
        .text('No token-level attention highlights recorded.');
    }

    doc.moveDown(1);

    // --- Verification & Source Intelligence ---
    doc
      .fillColor(primaryColor)
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Source Credibility & Fact-Check Verification');

    doc.moveDown(0.3);

    if (verification && verification.sourceReferences && verification.sourceReferences.length > 0) {
      const src = verification.sourceReferences[0];
      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor(textColor)
        .text(`• Domain Verified: ${src.domain} (${src.name})`);
      doc.text(`• Credibility Score: ${src.credibilityScore}/100 [Database Registry: ${src.matched ? 'Verified Publisher' : 'Unregistered'}]`);
    } else {
      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor(textColor)
        .text('• Domain: No external domain attached (direct text input).');
    }

    const factStatus = (verification && verification.status) || 'UNAVAILABLE';
    doc.text(`• Fact-Check Status: ${factStatus}`);

    if (verification && verification.factCheckResult && verification.factCheckResult.message) {
      doc
        .fontSize(8.5)
        .font('Helvetica-Oblique')
        .fillColor('#6b7280')
        .text(`  Note: ${verification.factCheckResult.message}`);
    }

    // --- Footer ---
    doc.moveDown(2);
    doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);

    doc
      .fontSize(8)
      .font('Helvetica')
      .fillColor('#9ca3af')
      .text(
        'Fake News Detection System — Computer Science & Engineering Final Year Project. Verification outputs provide probabilistic risk guidance and should be complemented by critical human evaluation.',
        { align: 'center' }
      );

    doc.end();
  }
}

module.exports = new PdfReportService();
