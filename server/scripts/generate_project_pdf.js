/**
 * Professional PDF Generator for Final Year Viva Guide & Deployment Manual
 */

const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const outputPath = path.resolve(__dirname, "../../PROJECT_VIVA_AND_DEPLOYMENT_GUIDE.pdf");
const doc = new PDFDocument({
  size: "A4",
  margins: { top: 50, bottom: 50, left: 50, right: 50 },
  bufferPages: true,
});

const writeStream = fs.createWriteStream(outputPath);
doc.pipe(writeStream);

// Colors
const COLOR_PRIMARY = "#0284c7"; // Cyan 600
const COLOR_SECONDARY = "#0f172a"; // Slate 900
const COLOR_TEXT = "#334155"; // Slate 700
const COLOR_MUTED = "#64748b"; // Slate 500
const COLOR_ACCENT = "#10b981"; // Emerald 500
const COLOR_BOX = "#f8fafc"; // Slate 50

function addHeader(title, subtitle) {
  doc.rect(50, 45, 495, 4).fill(COLOR_PRIMARY);
  doc.moveDown(0.8);
  doc.fontSize(22).font("Helvetica-Bold").fillColor(COLOR_SECONDARY).text(title, { align: "left" });
  if (subtitle) {
    doc.fontSize(11).font("Helvetica").fillColor(COLOR_MUTED).text(subtitle, { align: "left" });
  }
  doc.moveDown(1);
}

function addSectionTitle(title) {
  doc.moveDown(0.8);
  doc.fontSize(15).font("Helvetica-Bold").fillColor(COLOR_PRIMARY).text(title);
  doc.strokeColor(COLOR_PRIMARY).lineWidth(1).moveTo(50, doc.y + 2).lineTo(545, doc.y + 2).stroke();
  doc.moveDown(0.6);
}

function addSubsectionTitle(title) {
  doc.moveDown(0.5);
  doc.fontSize(12).font("Helvetica-Bold").fillColor(COLOR_SECONDARY).text(title);
  doc.moveDown(0.3);
}

function addParagraph(text) {
  doc.fontSize(10).font("Helvetica").fillColor(COLOR_TEXT).lineGap(2.5).text(text, { align: "justify" });
  doc.moveDown(0.4);
}

function addBullet(bulletTitle, text) {
  doc.fontSize(10).font("Helvetica-Bold").fillColor(COLOR_SECONDARY).text(`• ${bulletTitle}: `, { continued: true });
  doc.font("Helvetica").fillColor(COLOR_TEXT).text(text);
  doc.moveDown(0.3);
}

function addQA(qNum, question, answer) {
  doc.fontSize(10.5).font("Helvetica-Bold").fillColor(COLOR_PRIMARY).text(`Q${qNum}: ${question}`);
  doc.moveDown(0.2);
  doc.fontSize(9.5).font("Helvetica").fillColor(COLOR_TEXT).lineGap(2).text(answer, { align: "justify" });
  doc.moveDown(0.6);
}

function addCodeBlock(code) {
  const y = doc.y;
  doc.rect(50, y, 495, 20).fill("#1e293b");
  doc.fontSize(8.5).font("Courier").fillColor("#38bdf8").text(code, 60, y + 5);
  doc.y = y + 26;
  doc.moveDown(0.3);
}

// ================= PAGE 1: COVER & EXECUTIVE SUMMARY =================
addHeader(
  "Fake News Detection Using Deep Learning",
  "B.Tech Computer Science Final Year Project — Comprehensive Viva Voce & Production Deployment Manual"
);

doc.rect(50, doc.y, 495, 80).fillAndStroke(COLOR_BOX, "#e2e8f0");
doc.fillColor(COLOR_SECONDARY).fontSize(10).font("Helvetica-Bold").text("PROJECT OVERVIEW & SPECIFICATIONS", 65, doc.y - 70);
doc.font("Helvetica").fontSize(9).fillColor(COLOR_TEXT);
doc.text("• Candidate: Final Year B.Tech Computer Science & Engineering", 65, doc.y - 55);
doc.text("• Architecture: React.js (Vite) + Node.js (Express) + Python BiLSTM Worker + MongoDB Atlas", 65, doc.y - 42);
doc.text("• Machine Learning Model: Bidirectional Long Short-Term Memory (BiLSTM) with Custom Attention Layer", 65, doc.y - 29);
doc.text("• Synthesis Engine: Multi-Signal Decision Matrix (Neural Probability + Domain Reputation + FactCheck API)", 65, doc.y - 16);

doc.y = 220;
addSectionTitle("1. Executive Summary & Problem Statement");
addParagraph(
  "The exponential proliferation of misinformation, deep-faked journalistic narratives, and coordinated clickbait campaigns on digital platforms represents an acute threat to democratic institutions, public health, and social stability. Conventional automated detection systems suffer from critical failure modes: single-model text classifiers lack real-world source awareness, while basic keyword heuristics fail against nuanced synthetic phrasing."
);
addParagraph(
  "This project establishes a unified, enterprise-grade verification ecosystem: Veritas AI. The architecture pairs an advanced Bidirectional LSTM deep neural network enhanced with a custom Bahdanau-style Attention mechanism alongside a real-time domain credibility knowledge base and external ClaimReview fact-checking APIs. An automated Verdict Synthesis Engine synthesizes these three independent signals into calibrated verdicts (REAL, FAKE, UNCERTAIN) with token-level visual heatmaps and forensic PDF audit dossiers."
);

addSectionTitle("2. Key Project Objectives");
addBullet("Sequence Modeling with Explainability", "Implement a BiLSTM + Attention neural network that classifies text authenticity while exposing exact attention weights to highlight deceptive phrasing.");
addBullet("Multi-Signal Synthesis", "Eliminate false positives by synthesizing linguistic patterns, domain reputation scores (16+ publishers), and third-party fact checks.");
addBullet("Industrial IPC Architecture", "Connect an Express.js API gateway to a persistent Python inference worker over atomic JSON Lines (stdin/stdout) without relying on heavy HTTP microservice overhead.");
addBullet("Production Web Application", "Deliver an interactive cybersecurity dashboard built in React 18 and Tailwind CSS with authentication, history audit logs, and PDF export.");

// ================= PAGE 2: ARCHITECTURE & DEEP LEARNING =================
doc.addPage();
addSectionTitle("3. System Architecture & Component Interaction");
addParagraph(
  "The system utilizes a 4-tier modular architecture designed for high throughput, maintainability, and clean separation of concerns:"
);
addBullet("Tier 1 - Presentation Layer (client/)", "React 18 single-page application built on Vite, styled with Tailwind CSS, featuring Recharts telemetry, Lucide icons, responsive navigation, and token attention highlight rendering.");
addBullet("Tier 2 - Orchestration Gateway (server/)", "Express.js REST API providing JWT authentication, Cheerio-powered URL scraping, MongoDB Atlas Mongoose persistence, rate limiting, and PDFKit report generation.");
addBullet("Tier 3 - Inference Service (inference-service/)", "A persistent Python 3 process loaded with TensorFlow CPU. Communicates with Node.js via child_process.spawn() using newline-delimited JSON over stdio streams.");
addBullet("Tier 4 - Cloud Database (MongoDB Atlas)", "Stores user credentials (bcrypt-hashed), submitted articles, model predictions, token weights, verification logs, and trusted media publisher registries.");

addSectionTitle("4. Deep Learning Formulation: BiLSTM with Attention");
addParagraph(
  "Sequence classification in natural language processing requires retaining temporal dependencies across arbitrary sentence lengths. Standard Recurrent Neural Networks (RNNs) suffer from vanishing and exploding gradients. Long Short-Term Memory (LSTM) mitigates this via input, forget, and output gating mechanisms."
);
addSubsectionTitle("Mathematical Formulation:");
addParagraph(
  "1. Embedding Layer: Maps word indices into dense continuous vector space: x_t = Embedding(w_t) in R^128 across vocabulary V = 25,000."
);
addParagraph(
  "2. Bidirectional LSTM: Processes input sequence in both forward (->) and backward (<-) directions, yielding contextual hidden states: H_t = [h_forward_t ; h_backward_t] in R^256."
);
addParagraph(
  "3. Custom Attention Layer: Not all words contribute equally to deception detection. The attention mechanism computes scalar importance weights alpha_t for each token:"
);
addParagraph(
  "   u_t = tanh(W_a * H_t + b_a)\n   alpha_t = exp(u_t^T * u_w) / sum(exp(u_i^T * u_w))\n   v = sum(alpha_t * H_t)"
);
addParagraph(
  "   The context vector v aggregates the sequence into a fixed-length representation weighted by token relevance."
);
addParagraph(
  "4. Dense Sigmoid Output: P(Fake | x) = sigma(W_o * v + b_o), where values >= 0.50 indicate deceptive classification and values < 0.50 represent authentic journalism."
);

// ================= PAGE 3: MULTI-SIGNAL & VIVA QUESTIONS =================
doc.addPage();
addSectionTitle("5. Multi-Signal Verdict Synthesis Engine");
addParagraph(
  "To prevent the typical vulnerabilities of standalone ML models, Veritas AI incorporates a 3-signal decision matrix:"
);
addBullet("Signal A (Deep Learning)", "Computes linguistic probability of misinformation (fakeProbability in [0.0, 1.0]).");
addBullet("Signal B (Domain Reputation)", "Checks publisher domain against MongoDB registry (e.g., Reuters = 96, AP = 96, BBC = 92).");
addBullet("Signal C (FactCheck ClaimReview)", "Queries external fact-checking databases for authoritative debunks or verifications.");

addSubsectionTitle("Conflict Resolution Rules:");
addBullet("Sensational Op-Ed Guard", "If Fake Probability >= 0.62 but Domain Credibility >= 85, verdict is UNCERTAIN (prevents false-positive flagging of reputable journalism using strong rhetoric).");
addBullet("Propaganda Camouflage Guard", "If Fake Probability <= 0.38 but Domain Credibility <= 40, verdict is UNCERTAIN (prevents false-negative acceptance of calmly worded disinformation from dubious origins).");
addBullet("Fact-Check Precedence", "An authoritative external rating (e.g., PolitiFact 'Pants on Fire') takes absolute precedence, immediately locking the verdict to FAKE.");

addSectionTitle("6. Comprehensive Viva Voce Questions & Answers (Part 1)");
addQA(
  1,
  "Why did you choose BiLSTM with Attention instead of standard LSTM or Naive Bayes?",
  "Naive Bayes and SVM treat text as a bag-of-words, ignoring word order and context. Standard LSTM only reads text left-to-right, missing retroactive context (e.g. how the end of a headline alters the meaning of the beginning). BiLSTM processes text in both forward and reverse directions. The Attention layer assigns dynamic mathematical weights to individual words, enabling explainability and visual heatmaps."
);
addQA(
  2,
  "Why not use a large Transformer model like BERT or GPT?",
  "While BERT offers state-of-the-art representation, it requires substantial GPU memory (often 500MB+ for model weights and gigabytes of RAM during inference), introducing significant latency on consumer hardware. BiLSTM with Attention achieves over 98% accuracy on standard benchmark datasets while executing in milliseconds on a standard lightweight CPU, making it vastly more cost-effective for practical production deployment."
);
addQA(
  3,
  "How does Node.js interact with Python, and why not use FastAPI or Flask?",
  "Spinning up a secondary HTTP server (FastAPI/Flask) introduces network latency, port management conflicts, reverse-proxy overhead, and increased memory usage. Our architecture spawns a single persistent Python child process via child_process.spawn() communicating via newline-delimited JSON over stdio streams. Request IDs prevent concurrency corruption, providing sub-millisecond IPC latency with automatic crash recovery."
);

// ================= PAGE 4: VIVA QUESTIONS (PART 2) =================
doc.addPage();
addSectionTitle("6. Comprehensive Viva Voce Questions & Answers (Part 2)");
addQA(
  4,
  "What is the difference between training on Google Colab vs running inference locally?",
  "Training involves millions of matrix multiplications, backpropagation across thousands of epochs, optimizer state updates, and gradient descent—requiring cloud GPUs on Google Colab. Inference, however, is purely read-only matrix multiplication: loading the pre-calculated weights (model.keras) and passing a single vectorized sequence through the network. Therefore, local execution only requires lightweight tensorflow-cpu."
);
addQA(
  5,
  "How does the system handle Out-Of-Vocabulary (OOV) tokens?",
  "During preprocessing, the Keras Tokenizer converts known words into their integer dictionary IDs. Any word not seen during training is mapped to the OOV token index or masked out. If an input consists entirely of unknown or colloquial words, the model outputs a probability near 0.50, which our Verdict Engine safely marks as UNCERTAIN."
);
addQA(
  6,
  "How does the Cheerio URL scraper handle paywalls and bot-blockers?",
  "urlExtractor.js configures modern Chromium desktop User-Agent headers, Accept-Language, and Upgrade-Insecure-Requests headers to emulate real browser requests. For sites with strict Akamai or Cloudflare bot challenges (HTTP 401/403 like Reuters), the system gracefully intercepts the status code and guides the user to paste the article text directly into the Text Analysis tab."
);
addQA(
  7,
  "What role does MongoDB Atlas play in this application?",
  "MongoDB Atlas persists user authentication accounts (with bcrypt salted hashes), all article submissions, model prediction scores, token attention vectors, verification logs, and the TrustedSource domain registry. It enables paginated historical audits, role-based access control, and user retraining feedback workflows."
);
addQA(
  8,
  "What is the retraining request workflow?",
  "When a user identifies a misclassified article, they can submit a Retraining Request with explanatory notes. In the Admin Portal (/admin/retraining-requests), administrators can review the sample, inspect the linguistic score, and approve or reject the request. Approved samples are archived for periodic batch fine-tuning in Google Colab."
);
addQA(
  9,
  "What security measures are implemented in the Express backend?",
  "The backend implements Helmet for HTTP security headers, CORS origin restrictions, Express-Rate-Limit to mitigate denial-of-service attempts, MongoDB injection prevention, JWT signature verification on protected routes, and role-based middleware (requireAdmin) guarding administrative endpoints."
);
addQA(
  10,
  "How does the system generate forensic PDF audit dossiers?",
  "Using PDFKit directly on the server, reportController.js streams a structured vector PDF document featuring institutional watermarks, verdict badges, probability gauges, top-10 attention keyword highlights, domain credibility ratings, and a cryptographic verification hash."
);

// ================= PAGE 5: STEP-BY-STEP PRODUCTION DEPLOYMENT =================
doc.addPage();
addSectionTitle("7. Step-by-Step Production Cloud Deployment Guide");
addParagraph(
  "This guide outlines the deployment of Veritas AI to industry-standard cloud providers: MongoDB Atlas (Database), Render.com (Backend Docker Service), and Vercel (Frontend Global CDN)."
);

addSubsectionTitle("Step 1: MongoDB Atlas Configuration");
addBullet("1.1 Network Access", "Log in to cloud.mongodb.com. Under 'Security' -> 'Network Access', add IP Address 0.0.0.0/0 (Allow access from anywhere).");
addBullet("1.2 Database User", "Under 'Database Access', ensure a database user exists with readWriteAnyDatabase privileges.");
addBullet("1.3 URI Verification", "Copy your connection string and ensure it is saved in your deployment environment variables as MONGO_URI.");

addSubsectionTitle("Step 2: Backend Containerization (Render.com via Docker)");
addParagraph(
  "Because the backend requires both Node.js 20 and Python 3 with TensorFlow CPU, deploying via a standardized Dockerfile guarantees identical runtime behavior in the cloud."
);
addBullet("2.1 Dockerfile Structure", "The root Dockerfile installs Debian packages for python3, pip, and nodejs, installs inference-service/requirements.txt, copies server files, and exposes port 5000.");
addBullet("2.2 Create Render Web Service", "Go to render.com -> New -> Web Service -> Connect GitHub repository. Select Docker environment.");
addBullet("2.3 Set Environment Variables on Render", "Configure PORT=5000, NODE_ENV=production, MONGODB_URI=your_atlas_uri, JWT_SECRET=your_jwt_secret, WORKER_TIMEOUT_MS=45000, CLIENT_URL=https://your-frontend.vercel.app.");
addBullet("2.4 Seed Database on First Deploy", "In the Render Shell terminal, execute 'npm run seed' to populate the admin account and trusted domains.");

addSubsectionTitle("Step 3: Frontend Deployment (Vercel CDN)");
addBullet("3.1 Import Repository", "Go to vercel.com -> Add New Project -> Select your GitHub repository.");
addBullet("3.2 Configure Build Settings", "Framework Preset: Vite | Root Directory: client | Build Command: npm run build | Output Directory: dist.");
addBullet("3.3 Environment Variable", "Add VITE_API_URL = https://your-backend.onrender.com/api.");
addBullet("3.4 Deploy", "Click Deploy. Vercel generates an optimized global HTTPS link (e.g., https://veritas-ai.vercel.app).");

addSubsectionTitle("Step 4: Post-Deployment Verification Checklist");
addBullet("[ ] API Health Check", "Visit https://your-backend.onrender.com/api/health and verify worker.ready = true and worker.mockMode = false.");
addBullet("[ ] User Registration & Login", "Register a test account on the Vercel frontend and verify JWT authentication.");
addBullet("[ ] Real-Time Analysis", "Test Text Analysis and verify that real news returns REAL and clickbait returns FAKE.");
addBullet("[ ] PDF Dossier Export", "Download a verification PDF dossier to confirm PDFKit streaming across HTTPS.");

// Add page numbers
const range = doc.bufferedPageRange();
for (let i = range.start; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  doc.fontSize(8).font("Helvetica").fillColor(COLOR_MUTED).text(
    `Veritas AI — Academic Viva & Deployment Manual | Page ${i + 1} of ${range.count}`,
    50,
    795,
    { align: "center", width: 495 }
  );
}

doc.end();

writeStream.on("finish", () => {
  console.log("PDF generated successfully at: " + outputPath);
});
