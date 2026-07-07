# 🚀 GrowEasy AI-Powered CSV Importer

An intelligent CSV importer that uses AI (Google Gemini) to map arbitrary CSV column structures into GrowEasy CRM format. Upload leads from Facebook, Google Ads, custom spreadsheets, or any CSV source — the AI handles the mapping.

## 🔗 Live Deployments
* **Live Application URL**: [https://groweasy-assessment.vercel.app/](https://groweasy-assessment.vercel.app/)
* **API Backend URL**: [https://groweasy-assessment.onrender.com](https://groweasy-assessment.onrender.com)
* **API Health Check (Backend Status)**: [https://groweasy-assessment.onrender.com/api/health](https://groweasy-assessment.onrender.com/api/health)

![Tech Stack](https://img.shields.io/badge/Next.js-16-black?logo=next.js) ![Express](https://img.shields.io/badge/Express-4.x-green?logo=express) ![Gemini](https://img.shields.io/badge/AI-Gemini%202.5-blue?logo=google) ![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-yellow?logo=javascript) ![SCSS](https://img.shields.io/badge/SCSS-Modules-pink?logo=sass)

## ✨ Features

### Core
- **AI-Powered Field Mapping** — Gemini AI intelligently maps any CSV column to CRM fields
- **4-Step Import Flow** — Upload → Preview → Confirm → Results
- **Batch Processing** — Records processed in batches with retry mechanism
- **Skip Logic** — Records without email or mobile are automatically skipped
- **CSV Export** — Download processed records as CRM-formatted CSV

### UI/UX
- **Drag & Drop Upload** — Intuitive file upload with drag & drop support
- **Virtualized Tables** — Smooth scrolling with large datasets (1000+ rows)
- **Sticky Headers** — Table headers stay visible during scroll
- **Dark Mode** — Premium dark-mode UI inspired by GrowEasy CRM
- **Progress Indicators** — Real-time batch processing progress
- **Responsive Design** — Works on mobile, tablet, and desktop
- **Loading States** — Smooth transitions and loading animations

### Technical
- **JavaScript (ES2022)** — Modern ES modules across frontend and backend
- **SCSS Modules** — Scoped component styling with Sass features
- **Zod Validation** — AI response validation with schema enforcement
- **Retry Mechanism** — Exponential backoff for failed AI batches (3 retries)
- **Error Handling** — Comprehensive error handling with user-friendly messages
- **Docker Support** — Docker Compose setup for containerized deployment
- **Clean Architecture** — Separation of concerns with services, routes, and middleware

## 🏗 Project Structure

```
groweasy-csv-importer/
├── backend/                    # Express API server
│   ├── src/
│   │   ├── config/            # Environment configuration
│   │   ├── middleware/        # Error handling middleware
│   │   ├── routes/            # API routes (upload, process)
│   │   ├── services/          # CSV parser, AI extractor, prompt
│   │   ├── types/             # Zod schemas & validation
│   │   └── index.js           # Server entry point
│   ├── .env.example           # Environment template
│   ├── Dockerfile
│   └── package.json
├── frontend/                   # Next.js 16 application
│   ├── src/
│   │   ├── app/               # App router (layout, page, globals.css)
│   │   ├── components/        # UI components (JSX + SCSS modules)
│   │   │   ├── CSVImporter/   # Main orchestrator
│   │   │   ├── UploadZone/    # Drag & drop upload
│   │   │   ├── DataTable/     # Virtualized data table
│   │   │   ├── ProgressBar/   # AI processing progress
│   │   │   ├── ResultsView/   # Import results with stats
│   │   │   └── StepIndicator/ # Step flow indicator
│   │   └── lib/               # API client
│   ├── Dockerfile
│   └── package.json
├── samples/                    # Sample CSV files for testing
├── docker-compose.yml
└── README.md
```

## 🛠 Setup Instructions

### Prerequisites
- **Node.js** 18+ (recommended: 20.x)
- **npm** 9+
- **Google Gemini API Key** — Get one free at [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/groweasy-csv-importer.git
cd groweasy-csv-importer
```

### 2. Install Dependencies

```bash
# Install root dependencies (concurrently)
npm install

# Install all project dependencies
npm run install:all
```

### 3. Configure Environment Variables

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` and add your Gemini API key:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Start Development Servers

```bash
# Run both frontend and backend concurrently
npm run dev
```

This starts:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

### 5. Test with Sample CSVs

The `samples/` directory contains test CSV files:
- `sample_basic.csv` — Simple lead data with standard columns
- `sample_facebook_leads.csv` — Facebook Lead Ads export format
- `sample_real_estate_crm.csv` — Complex CRM export with multiple emails/phones

## 🐳 Docker Setup

```bash
# Set your API key
export GEMINI_API_KEY=your_key_here

# Build and run
docker-compose up --build
```

## 🔌 API Documentation

### `POST /api/upload`
Upload and parse a CSV file (no AI processing).

**Request:** `multipart/form-data` with `file` field

**Response:**
```json
{
  "success": true,
  "data": {
    "headers": ["Name", "Email", "Phone"],
    "records": [{"Name": "John", "Email": "john@example.com", "Phone": "9876543210"}],
    "totalRows": 1,
    "fileName": "leads.csv",
    "fileSize": 1234
  }
}
```

### `POST /api/process`
Process parsed records through AI extraction.

**Request:**
```json
{
  "headers": ["Name", "Email", "Phone"],
  "records": [{"Name": "John", "Email": "john@example.com", "Phone": "+919876543210"}]
}
```

**Response:**
```json
{
  "success": true,
  "importedRecords": [...],
  "skippedRecords": [...],
  "totalProcessed": 10,
  "totalImported": 8,
  "totalSkipped": 2
}
```

### `GET /api/health`
Health check endpoint.

## 🧠 AI Prompt Engineering

The AI prompt is carefully engineered to:
1. **Semantically map** arbitrary column names to CRM fields (e.g., "Phone Number" → `mobile_without_country_code`)
2. **Enforce enums** for `crm_status` and `data_source` fields
3. **Handle edge cases** — multiple emails/phones, missing data, date format conversion
4. **Skip invalid records** without email or mobile number
5. **Aggregate extra info** into `crm_note` field

## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npx vercel --prod
```

Set environment variable: `NEXT_PUBLIC_API_URL=https://your-backend-url.com/api`

### Backend → Render / Railway
1. Connect your GitHub repo
2. Set root directory to `backend/`
3. Start command: `npm start`
4. Set environment variables: `GEMINI_API_KEY`, `FRONTEND_URL`, `PORT`

## 📋 CRM Fields Reference

| Field | Description |
|-------|-------------|
| `created_at` | Lead creation date |
| `name` | Full name |
| `email` | Primary email |
| `country_code` | Country calling code (e.g., +91) |
| `mobile_without_country_code` | Mobile number without country code |
| `company` | Company name |
| `city` | City |
| `state` | State/Province |
| `country` | Country |
| `lead_owner` | Lead owner email |
| `crm_status` | Status: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE |
| `crm_note` | Notes, remarks, extra contacts |
| `data_source` | Source: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots |
| `possession_time` | Property possession timeline |
| `description` | Additional description |

## 📄 License

MIT

---

**Position Applied For:** Software Developer Intern

**Built by:** Ayush Thakur
