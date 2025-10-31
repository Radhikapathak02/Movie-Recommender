Movie Recommender

A minimal movie recommendation app with a FastAPI backend and a Next.js frontend. Enter a movie title and get similar movies based on TF‑IDF vectors and cosine similarity.

Features
- Recommendations for similar titles
- Lightweight TF‑IDF + cosine approach
- Simple REST API and minimal UI

Project Structure
movie-recommender/
- backend/Untitled.py
- backend/TMDB  IMDB Movies Dataset.csv
- backend/requirements.txt
- frontend/app/page.tsx
- frontend/package.json

Prerequisites
- Python 3.10+
- Node.js 18+

Local Setup
Backend (FastAPI)
```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn Untitled:app --reload --port 8000
```

Frontend (Next.js)
```bash
cd frontend
npm i
npm run dev
```
Open http://localhost:3000

API
- GET / → health/info
- GET /recommend/?movie=Inception → returns recommended titles
Example
```bash
curl "http://127.0.0.1:8000/recommend?movie=Inception"
```
Response
```json
{
  "movie": "Inception",
  "recommended": ["Shutter Island", "Interstellar", "Memento"]
}
```

Dataset
- Expected columns: id, title, genres, cast, directors
- Location: backend/TMDB  IMDB Movies Dataset.csv

Deployment (quick)
- Backend: uvicorn Untitled:app --host 0.0.0.0 --port 8000
- Frontend: npm run build then host on a Next.js platform (e.g., Vercel)

