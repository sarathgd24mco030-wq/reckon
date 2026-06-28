# ReckonIQ — AI-Powered Financial Reconciliation Engine

**Reconcile Smarter. Recover Faster.**

ReckonIQ is a state-of-the-art multi-marketplace automated auditing and financial reconciliation system designed for merchants selling across Indian e-commerce portals (Amazon, Flipkart, Meesho, Myntra, Jiomart).

---

## 🚀 Key Features Built-in

1. **AI-Powered Column Mapping (Claude/Gemini API)**: Automatically identifies semantic columns across multi-source files (Client sales ledger, settlement credits, bank references).
2. **Automated Slabs Auditing**: Checks platform commissions, client-sponsored campaign discounts, shipping parameters, and GST deductions against agreed contract terms.
3. **Discrepancy Analytics**: Automatically isolates underpayments and platform over-deductions.
4. **AI-Assisted Claims Generator**: Drafts automated dispute letters and support emails based on audit variances.
5. **Role-Guarded Workspace (JWT Auth)**: Admin, Finance Manager, Accountant, and Auditor modes.

---

## 🛠️ Architecture Stack

* **Frontend**: React 19 + Vite + Tailwind CSS + Recharts + Lucide Icons
* **Backend**: Python 3.10 + FastAPI + Pandas + Uvicorn
* **Database**: PostgreSQL + SQLAlchemy ORM (and Redis for workers)
* **Background Processing**: Celery (handles massive 100,000+ file uploads asynchronously)
* **AI Engine**: Claude Sonnet 3.5 / Gemini 2.5 API
* **Docker Containerization**: Compose orchestrating frontend, backend, workers, redis, and Postgres

---

## 🐳 Quickstart Setup (Docker Compose)

The easiest way to boot ReckonIQ in production or sandbox is using Docker:

```bash
# 1. Clone the repository and navigate inside the folder
cd reconciliation-app

# 2. Configure credentials in environment file
cp .env.example .env
# Edit .env and paste your GEMINI_API_KEY / CLAUDE_API_KEY!

# 3. Spin up all multi-container elements with a single build command
docker-compose up --build -d
```

Once loaded, access these interfaces in your browser:
* **Frontend Application**: `http://localhost:5173`
* **FastAPI Live Swagger docs**: `http://localhost:8000/docs`
* **Redis Instance**: `http://localhost:6379`

---

## 🐍 Manual Backend Setup

If running without Docker:

```bash
# Navigate to backend
cd backend

# Initialize and source virtual environment
python3 -m venv venv
source venv/bin/activate

# Install pandas, fastapi, celery, and packages
pip install -r requirements.txt

# Start backend api server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

---

## ⚛️ Manual Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install Vite package bundles
npm install

# Boot local Vite development server
npm run dev
```
