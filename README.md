# Fake News Detection Using Deep Learning
**B.Tech Final Year Project — Backend, Database & ML Inference System**

An end-to-end full-stack MERN application with a persistent Python Deep Learning inference engine (BiLSTM + Attention mechanism) and MongoDB Atlas cloud database.

---

## Architecture Overview

```
                      ┌────────────────────────────────────────────────┐
                      │            React Frontend (Client)             │
                      │               (Prompt 2 Build)                 │
                      └───────────────────────┬────────────────────────┘
                                              │ HTTP / JSON
                                              ▼
                      ┌────────────────────────────────────────────────┐
                      │          Node.js & Express API Server          │
                      │               (server/server.js)               │
                      └───────┬───────────────┬────────────────┬───────┘
                              │               │                │
            JSON Lines (IPC)  │               │ Mongoose       │ External API
             stdin / stdout   │               ▼                ▼
┌─────────────────────────────▼────┐  ┌───────────────┐  ┌──────────────────┐
│     Python Inference Worker      │  │ MongoDB Atlas │  │ Google FactCheck │
│    (inference-service/app/)      │  │ Cloud Cluster │  │    (Optional)    │
│  - Real: BiLSTM + Attention      │  └───────────────┘  └──────────────────┘
│  - Fallback: Deterministic Mock  │
└──────────────────────────────────┘
```

### Key Architectural Decisions
1. **Persistent Python Process**: Node.js does **not** make HTTP requests to a Python web server (no Flask/FastAPI). Instead, Node.js manages a persistent background Python worker using `child_process.spawn()` and communicates through high-speed JSON Lines over `stdin`/`stdout`.
2. **Zero Laptop Training**: Deep learning models are trained exclusively on Google Colab using free cloud GPUs. The laptop only performs lightweight inference.
3. **Deterministic Mock Mode**: If deep learning artifacts (`model.keras`, `tokenizer.pkl`, `config.json`) are absent or TensorFlow is not installed, the system boots into deterministic Mock Mode with `mockMode: true` without crashing.

---

## Project Structure

```
fake-news/
├── client/                     # React frontend (Prompt 2)
│   └── README.md
├── server/                     # Node.js & Express backend
│   ├── config/
│   │   ├── constants.js        # Verdict thresholds and system enums
│   │   └── db.js               # MongoDB Atlas connection
│   ├── controllers/            # Route business logic (auth, analyze, history, admin, report)
│   ├── middleware/             # Auth JWT, admin role guard, rate limiters, validation, error handler
│   ├── models/                 # Mongoose schemas (User, Article, Prediction, VerificationLog, TrustedSource, RetrainingRequest)
│   ├── routes/                 # Express API endpoints
│   ├── scripts/
│   │   └── seed.js             # Seeds initial admin & 16 trusted news/fact-checking publishers
│   ├── services/
│   │   ├── pythonWorkerManager.js  # Persistent child_process worker manager (stdin/stdout)
│   │   ├── urlExtractor.js         # Web scraper and HTML text extractor
│   │   ├── verificationService.js  # Domain credibility and FactCheck API caller
│   │   ├── verdictEngine.js        # Synthesizes ML score, domain trust & fact-checks
│   │   └── pdfReportService.js     # PDFKit PDF report generator
│   ├── tests/                  # Jest & Supertest automated test suite
│   ├── utils/                  # Text sanitization and logging utilities
│   ├── .env.example            # Environment variables template
│   ├── package.json
│   └── server.js               # Server entry point
├── inference-service/          # Python Deep Learning inference worker
│   ├── app/
│   │   ├── worker.py           # Persistent JSON Lines stdin/stdout worker
│   │   ├── model_loader.py     # Custom Attention layer & model artifact loader
│   │   └── mock_inference.py   # Deterministic heuristic engine for Mock Mode
│   ├── artifacts/              # Location for model.keras, tokenizer.pkl, config.json
│   │   └── README.md
│   ├── tests/                  # Standalone Python worker protocol tests
│   │   └── test_worker.py
│   └── requirements.txt        # Optional TensorFlow CPU dependencies
├── colab/                      # Model training resources
│   ├── train_model.ipynb       # Complete, self-contained Google Colab notebook
│   └── README.md               # Step-by-step Colab training instructions
├── .gitignore
└── README.md                   # This documentation
```

---

## Prerequisites & Installation

### Required Software
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **Python**: 3.9 to 3.13
- **MongoDB Atlas Account** (free tier at [mongodb.com/atlas](https://www.mongodb.com/atlas))

---

## Quick Start (Windows Setup)

### 1. Clone or Navigate to Project
```powershell
cd c:\Users\abhishek\Desktop\fake-news
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env`:
```powershell
copy server\.env.example server\.env
```
Open `server\.env` and configure:
```ini
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/fake_news_db?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
PYTHON_PATH=python
```

### 3. Install Server Dependencies
```powershell
cd server
npm install
```

### 4. Seed the Database
Ensure your MongoDB Atlas cluster is running and your current IP is whitelisted under **Network Access** (`0.0.0.0/0` for development):
```powershell
npm run seed
```
This creates:
- Default Admin: `admin@fakenewsproject.org` (Password: `AdminSecurePass@2024`)
- 16 Trusted News & Fact-Checking domains (Reuters, BBC, AP News, The Hindu, Indian Express, Snopes, PolitiFact, etc.)

### 5. Start Backend Server
```powershell
# Development mode with hot-reloading:
npm run dev

# Or standard production start:
npm start
```
The server will start at `http://localhost:5000`.

---

## Mock Mode vs Real Model Inference

| Feature | Mock Mode (Default) | Real Inference Mode |
| :--- | :--- | :--- |
| **Artifacts Needed** | None | `model.keras`, `tokenizer.pkl`, `config.json` |
| **TensorFlow Needed** | No (pure standard library) | Yes (`pip install -r inference-service/requirements.txt`) |
| **Inference Source** | Lexical cues & deterministic hash heuristics | Bidirectional LSTM + Multi-Head Attention layer |
| **Response Flag** | `mockMode: true` | `mockMode: false` |
| **Attention Highlights** | Salient lexical cue weights | Layer-derived neural sequence weights |

---

## Training on Google Colab & Connecting Real Artifacts

1. Open [Google Colab](https://colab.research.google.com/).
2. Upload `colab/train_model.ipynb`.
3. Set runtime to **T4 GPU** (`Runtime` > `Change runtime type` > `T4 GPU`).
4. Click `Runtime` > `Run all` (`Ctrl + F9`).
5. After training completes, the notebook automatically packages and triggers download of:
   - `model.keras`
   - `tokenizer.pkl`
   - `config.json`
6. Unzip and copy these 3 files to:
   ```
   fake-news/inference-service/artifacts/
   ```
7. Install TensorFlow CPU in your local Python environment:
   ```powershell
   pip install -r inference-service/requirements.txt
   ```
8. Restart the server (`npm run dev`). The worker will automatically load the neural network and switch to **Real Deep Learning Mode**!

---

## API Endpoints Reference

### 1. Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `GET` | `/api/auth/me` | Private | Retrieve current user profile |

### 2. Content Analysis (`/api/analyze`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/analyze/text` | Private | Analyze full article text (`text`, `title`, `domain`) |
| `POST` | `/api/analyze/headline` | Private | Analyze news headline (`headline`) |
| `POST` | `/api/analyze/url` | Private | Scrape web page and analyze article content (`url`) |

#### Sample Response:
```json
{
  "success": true,
  "data": {
    "verdict": "REAL",
    "predictedLabel": "REAL",
    "confidenceScore": 0.94,
    "fakeProbability": 0.06,
    "mockMode": true,
    "attentionHighlights": [
      { "token": "reuters", "weight": 0.85 },
      { "token": "official", "weight": 0.75 }
    ],
    "factCheckResult": { "status": "UNAVAILABLE", "message": "Domain credibility active." },
    "sourceReferences": [
      { "domain": "reuters.com", "name": "Reuters", "credibilityScore": 96, "matched": true }
    ],
    "articleId": "665c71a3d9f1a234b5c67890",
    "predictionId": "665c71a3d9f1a234b5c67891",
    "rationale": "Deep learning analysis identified typical patterns of verified journalism."
  }
}
```

### 3. History & Reports (`/api/history`, `/api/report`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/history` | Private | List past analyses (paginated, user-isolated) |
| `GET` | `/api/history/:id` | Private | View specific prediction record |
| `DELETE` | `/api/history/:id` | Private | Delete prediction record (owner or admin only) |
| `GET` | `/api/report/:predictionId` | Private | Download generated PDF verification report |

### 4. Admin Management (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Admin | System statistics (verdicts count, users, worker status) |
| `GET` | `/api/admin/users` | Admin | List all registered users |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Change user role (`user` or `admin`) |
| `GET` | `/api/admin/sources` | Admin | List trusted source domains |
| `POST` | `/api/admin/sources` | Admin | Add new trusted publisher domain |
| `PUT` | `/api/admin/sources/:id` | Admin | Update trusted source |
| `DELETE` | `/api/admin/sources/:id` | Admin | Remove trusted source |
| `GET` | `/api/admin/worker/status` | Admin | Python worker health and mode diagnostics |
| `GET` | `/api/admin/retraining-requests`| Admin | View user requests for model retraining |
| `PATCH`| `/api/admin/retraining-requests/:id` | Admin | Update retraining request status |

---

## Testing

### Run Server Tests (Jest & Supertest)
```powershell
cd server
npm test
```
Tests cover:
- User registration and login validation
- JWT authorization middleware and token verification
- Input validation on all analysis endpoints
- Analysis pipeline with mock inference
- Graceful worker timeout and crash handling
- Authorization isolation for user history

### Run Standalone Python Worker Tests
```powershell
python inference-service/tests/test_worker.py
```

---

## Common Issues & Troubleshooting

### 1. `MongooseServerSelectionError: connect ECONNREFUSED`
- **Cause**: Invalid MongoDB Atlas connection string or your computer's IP is not whitelisted.
- **Fix**: Log in to MongoDB Atlas, navigate to **Security** > **Network Access**, and add IP `0.0.0.0/0` (Allow access from anywhere). Update `server/.env` with your actual username, password, and database cluster.

### 2. `Python executable not found`
- **Cause**: `python` command is not in your system PATH or you are using `py`/`python3`.
- **Fix**: In `server/.env`, specify the full path:
  ```ini
  PYTHON_PATH=C:\Users\abhishek\AppData\Local\Programs\Python\Python313\python.exe
  ```

### 3. `Article extraction failed: Timeout fetching URL`
- **Cause**: The targeted news website blocks automated scrapers or took longer than 10 seconds.
- **Fix**: Copy and paste the article text directly into `/api/analyze/text`.
