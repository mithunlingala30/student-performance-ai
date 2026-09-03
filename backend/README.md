# Prognosis API — FastAPI backend

The real backend for the Prognosis frontend: SQLite database, a trained
scikit-learn model, JWT auth, and every endpoint the frontend's
`src/services/api.js` expects.

```
Frontend  ->  FastAPI Backend  ->  Machine Learning Model  ->  SQLite (swap for Postgres/Firestore in prod)
```

## Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Train the model (creates app/ml/model.joblib). Optional — the API will
# auto-train on first request if you skip this.
python -m app.ml.train

# Run the API (auto-seeds ~120 students with predictions on first startup)
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs
Health check: http://localhost:8000/health

## Connect the frontend

In the frontend project root, create `.env`:

```
VITE_API_BASE_URL=http://localhost:8000
```

Restart `npm run dev` (Vite only reads `.env` at startup). The frontend will
now call this backend for every prediction, KPI, student list, insight,
assistant reply, and report — instead of its local mock-data fallback.

## What's real vs. what's a placeholder

**Real:**
- A trained `RandomForestRegressor` (`app/ml/train.py` / `predict.py`) —
  not a hardcoded formula. Confidence is derived from agreement across the
  forest's individual trees; factor weights come from the model's learned
  `feature_importances_`.
- SQLite persistence via SQLAlchemy (`app/models.py`) with Student,
  Prediction, Recommendation, and User tables.
- JWT auth with bcrypt password hashing (`app/auth.py`,
  `routers/auth.py`).
- AI Insights and the AI Assistant are rule-based over live query results
  (not an LLM) — they read real attendance/score/risk data from the
  database and generate the copy dynamically. Swap in a real LLM call in
  `routers/assistant.py` if you want free-form conversation.

**Placeholder / extension points:**
- `routers/reports.py` returns report *metadata* (id, summary stats) rather
  than a rendered PDF/CSV file. Wire in `reportlab` or `weasyprint` for PDF,
  and `csv`/`pandas.to_csv` for CSV, and return a `FileResponse`.
- The synthetic training dataset in `train.py` approximates realistic
  academic data. Replace `generate_synthetic_dataset()` with a loader over
  your real historical records (attendance, marks, assignments, GPA, study
  hours -> final score) and retrain — nothing else needs to change, since
  the API contract stays the same.
- SQLite is fine for a demo; for production, set `DATABASE_URL` to a
  Postgres DSN (SQLAlchemy handles the rest), or migrate to Firestore using
  the schema already documented in the frontend's `src/services/firebase.js`.

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./prognosis.db` | SQLAlchemy connection string |
| `JWT_SECRET_KEY` | `dev-secret-change-me-in-production` | **Change this in production** |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed origins |

## Project structure

```
backend/
  app/
    main.py              FastAPI app, CORS, startup seeding
    database.py           SQLAlchemy engine/session
    models.py              Student, Prediction, Recommendation, User
    schemas.py              Pydantic request/response models
    auth.py                  bcrypt hashing + JWT helpers
    seed.py                   Generates ~120 students with live predictions
    ml/
      train.py                 Synthetic dataset + RandomForest training
      predict.py                 Inference, confidence, factors, recommendations
    routers/
      auth.py, dashboard.py, students.py, predictions.py,
      insights.py, assistant.py, reports.py
  requirements.txt
```
