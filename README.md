# Smart Interview Preparation Platform (AI-Powered)

Full-stack interview preparation platform for students. Combines React frontend, FastAPI backend, MySQL database, and OpenAI for AI-powered questions, mock interviews, and feedback.

## Features

- **Authentication** — Register, login, JWT-based auth
- **Skill Selection** — Choose skills (Python, SQL, DSA, etc.)
- **AI Question Generator** — Generate interview questions by skill and difficulty
- **Coding Challenges** — Online editor with code submission (Judge0 optional)
- **Mock Interview** — AI asks questions, evaluates answers, scores technical/communication/confidence
- **Voice Input** — Web Speech API for mock interview answers
- **Progress Dashboard** — Chart.js graphs, readiness score, recommendations
- **Resume Analyzer** — ATS score, missing keywords, resume-based questions
- **Company Prep** — Google, Amazon, Microsoft-specific questions
- **Admin Panel** — User management and platform stats

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, Chart.js, Axios |
| Backend | FastAPI, SQLAlchemy |
| Database | MySQL |
| AI | OpenAI API (gpt-4o-mini) |
| Auth | JWT (python-jose + bcrypt) |
| Code Execution | Judge0 API (optional) |

## Project Structure

```
Smart Interview Preparation Platform/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── auth/
│   ├── seed.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── api/
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Quick Start (Windows — no Docker required)

The project uses **SQLite** by default, so you do **not** need Docker or MySQL.

### Option A — Double-click (easiest)

1. Run **`setup.bat`** once (installs dependencies + seeds database)
2. Run **`run-backend.bat`** (keeps terminal open — API on port 8000)
3. Run **`run-frontend.bat`** (keeps terminal open — app on port 5173)
4. Open **http://localhost:5173**

### Option B — Manual commands

**Backend:**
```powershell
cd backend
venv\Scripts\activate
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```powershell
cd frontend
npm install
npm run dev
```

### Optional — MySQL with Docker

Only if you want MySQL instead of SQLite:

```powershell
docker compose up -d
```

Then set in `backend/.env`:
`DATABASE_URL=mysql+pymysql://root:password@localhost:3306/interview_prep`

### Default Admin Account

- Email: `admin@interviewprep.com`
- Password: `admin123`

## Environment Variables

Create `backend/.env` (copy from `.env.example`):

```env
DATABASE_URL=sqlite:///./interview_prep.db
SECRET_KEY=your-secret-key
OPENAI_API_KEY=sk-your-openai-key
JUDGE0_API_KEY=optional
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /auth/register` | Register user |
| `POST /auth/login` | Login |
| `GET /skills` | List skills |
| `POST /skills/select` | Select user skills |
| `POST /questions/generate` | AI generate questions |
| `GET /coding/problems` | List coding challenges |
| `POST /coding/submit` | Submit code |
| `POST /mock-interview/start` | Start mock interview |
| `POST /mock-interview/submit-answer` | Submit & get AI feedback |
| `GET /progress/dashboard` | Dashboard stats |
| `POST /resume/analyze` | Resume ATS analysis |
| `POST /resume/company-prep` | Company-specific questions |
| `GET /admin/users` | Admin: list users |
| `GET /admin/stats` | Admin: platform stats |

API docs: **http://localhost:8000/docs**

## Database Tables

- `users` — id, name, email, password, role
- `skills` — id, skill_name
- `user_skills` — user_id, skill_id
- `questions` — id, skill_id, question, difficulty
- `coding_challenges` — id, title, description, difficulty
- `progress` — id, user_id, question_attempted, score, date
- `mock_interviews` — id, user_id, question, answer, feedback, score

## For Your Portfolio / Viva

Highlight these points:

1. **Full stack** — React + FastAPI + MySQL
2. **AI integration** — OpenAI for questions, evaluation, resume analysis
3. **JWT authentication** with role-based access (student/admin)
4. **Real-time voice input** via Web Speech API
5. **Progress analytics** with Chart.js dashboards
6. **RESTful API design** with FastAPI auto-docs

## License

MIT — Free for academic and portfolio use.
