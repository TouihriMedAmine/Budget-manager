## Budget Manager (Django + React)

### Prerequisites
- Python 3.11+
- Node.js 18+

### Backend (Django)
- Create `.env` from `backend/.env.example` (optional)
- Run the backend dev server:

```bash
python backend/run_dev.py
```

This applies migrations automatically and starts at `http://127.0.0.1:8000`.

### Frontend (React + Vite + Tailwind)
- Install deps and start dev server:

```bash
cd frontend && npm install && npm run dev
```

Vite runs on `http://127.0.0.1:5173` and proxies `/api` to Django.

### API
- Health: `GET /health/`
- Admin: `/admin/`
- REST: `/api/{accounts,categories,transactions,budgets}/`

### Notes
- Desktop later: add `desktop/` with Electron/Tauri and spawn the Django backend on a local port.
- For production, switch to Postgres and configure env vars in `backend/budget_manager/settings.py`.

