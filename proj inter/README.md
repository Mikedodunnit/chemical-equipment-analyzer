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

### 1. Backend (Django)

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
```

Then run the server:

```bash
python manage.py runserver
```

API: `http://127.0.0.1:8000/api/` — endpoints use Django session cookies. Use the provided auth endpoints to sign up / sign in from the frontend.

### 2. Web frontend (React)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`. Use the web app's **Sign up** or **Sign in** forms which call the backend session endpoints. The frontend sends cookies with requests so authenticated API calls work automatically.

### 3. Desktop app (PyQt5)

The desktop app still uses **Basic auth** (username/password). For a quick test without Clerk on desktop, you can create a Django superuser and use those credentials:

```bash
cd backend && source venv/bin/activate && python manage.py createsuperuser
```

Then run the desktop app and sign in with that user. Alternatively, the desktop client can be updated later to use Clerk (e.g. OAuth or embedded Clerk).

```bash
cd desktop
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

## Sample data

Use `sample_equipment_data.csv` in the project root for testing and demo.

## API

Endpoints require an authenticated session cookie. Use the web auth endpoints (`/api/auth/`) to sign in so the browser sends cookies with subsequent API requests.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/upload/` | POST | Upload CSV (multipart `file`) |
| `/api/summary/` | GET | Summary of latest dataset |
| `/api/summary/<id>/` | GET | Summary of dataset by id |
| `/api/summary-with-data/` | GET | Summary + full table (for charts) |
| `/api/history/` | GET | Last 5 datasets |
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
