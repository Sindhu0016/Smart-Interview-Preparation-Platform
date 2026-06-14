# How to Run — Smart Interview Preparation Platform

## What you need

| Requirement | Status |
|-------------|--------|
| **Python 3.10+** | Required |
| **Node.js** | Optional (only for React dev mode) |
| **Docker** | Not needed |

---

## Quick start (recommended)

### Option A — Double-click (File Explorer)

1. Double-click **`setup.bat`** (first time only)
2. Double-click **`START.bat`** (every time)

### Option B — PowerShell (use `.\` prefix)

PowerShell does **not** run `setup.bat` by itself. You must use:

```powershell
cd "C:\Users\User\Desktop\Smart Interview Preparation Platform"

# First time only
.\setup.bat
# OR
.\setup.ps1

# Every time you run the app
.\START.bat
# OR
.\START.ps1
```

### Step 3 — Login

**Admin account:**
- Email: `admin@interviewprep.com`
- Password: `admin123`

Or click **Register** to create a student account.

---

## Manual run (PowerShell)

```powershell
cd "C:\Users\User\Desktop\Smart Interview Preparation Platform\backend"
venv\Scripts\activate
python seed.py
uvicorn app.main:app --reload --port 8000
```

Open **http://localhost:8000**

---

## Errors you had & fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `docker-compose not recognized` | Docker not installed | Project now uses **SQLite** — skip Docker |
| `WinError 10013` on port 8000 | Old server still running | `START.bat` auto-stops old process |
| `npm not recognized` | Node.js not installed | **Not needed** — UI runs from Python at port 8000 |
| bcrypt / seed failed | Old library conflict | Fixed — uses `bcrypt` directly |

---

## Optional: React frontend (needs Node.js)

Only if you installed Node.js from https://nodejs.org:

```powershell
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173**

---

## Optional: OpenAI AI features

Edit `backend\.env`:

```
OPENAI_API_KEY=sk-your-key-here
```

Without a key, the app still works with sample questions and feedback.

---

## Stop the app

Press **Ctrl+C** in the terminal window running the server.

---

## Project URLs

| URL | Purpose |
|-----|---------|
| http://localhost:8000 | Main app (login, dashboard, mock interview) |
| http://localhost:8000/docs | API documentation |
| http://localhost:5173 | React dev UI (optional) |
