# Equipment Data – Full Stack

**Tech stack:** React + Chart.js (web), PyQt5 + Matplotlib (desktop), Django REST (backend), Pandas, SQLite, Git.

## Features

- **CSV upload** – Web and desktop clients upload CSV to the backend
- **Data summary API** – Total count, averages, equipment type distribution
- **Visualization** – Charts (Chart.js on web, Matplotlib on desktop) and data table
- **History** – Last 5 uploaded datasets with summary
- **PDF report** – Generate and download report from API
- **Session authentication** – Web app uses the backend's sign up / sign in endpoints (Django sessions).

## Quick start
### Quick start (dev)

Prerequisites: Python 3.8+, Node.js (16+), npm.

1) Backend (Django)

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
```

Optional: create a superuser for desktop/basic auth tests:

```bash
python manage.py createsuperuser
```

Run the backend (default port 8000):

```bash
python manage.py runserver 8001
```

API base: `http://127.0.0.1:8001/api/`.

Notes:
- The backend uses Django session authentication. The frontend will request a CSRF cookie from `/api/auth/csrf/` before POSTs. If you run the frontend on a different port, add that origin to `CSRF_TRUSTED_ORIGINS` in `backend/config/settings.py` (e.g. `http://localhost:5173`).

2) Frontend (React + Vite)

```bash
cd frontend
cp .env.example .env    # optional
npm install
npm run dev
```

Open the dev site (the exact host/port is printed by Vite). The frontend proxies `/api` to the Django server (see `vite.config.js`). Use the app's **Upload Equipment Data** form or the auth pages to sign up / sign in. The app sends cookies and the `X-CSRFToken` header automatically.

3) Desktop app (PyQt5)

The desktop client still uses Basic auth (username/password). To test:

```bash
cd backend && source venv/bin/activate && python manage.py createsuperuser
# then run the desktop app in the `desktop/` folder
```

## Sample data

Use `sample_equipment_data.csv` in the project root for testing and demo.

## API

Endpoints require an authenticated session cookie. Use the web auth endpoints (`/api/auth/`) to sign in so the browser sends cookies with subsequent API requests.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/csrf/` | GET | Returns a short JSON and sets the `csrftoken` cookie (frontend calls this before POSTs)
| `/api/auth/signup/` | POST | Sign up (JSON body: `username`, `password`, optional `email`)
| `/api/auth/signin/` | POST | Sign in (JSON body: `username`, `password`)
| `/api/auth/signout/` | POST | Sign out
| `/api/auth/me/` | GET | Current authenticated user
| `/api/upload/` | POST | Upload CSV (multipart `file`) |
| `/api/summary/` | GET | Summary of latest dataset |
| `/api/summary/<id>/` | GET | Summary of dataset by id |
| `/api/summary-with-data/` | GET | Summary + full table (for charts) (optional query `?dataset_id=`)
| `/api/history/` | GET | Last 5 datasets for current user |
| `/api/report/` | GET | PDF report (latest) |
| `/api/report/<id>/` | GET | PDF report for dataset |

## Version control

Git is used for collaboration and submission. Initialize and push to GitHub as needed:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```
