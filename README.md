## Budget Manager (Django + React)

> Live demo & project dossier: https://touihrimedamine.github.io/portfolio/work/budget-manager/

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

## Deploy without servers (recommended)

### Backend on Render
1) Click “New +” → “Blueprint” in Render and point to this repo. It will detect `render.yaml`.
2) Render provisions a free Postgres and a Python web service in `backend/`.
3) After first deploy, set env vars on the web service:
   - `DJANGO_SECRET_KEY`: strong random string
   - `DEBUG`: `0`
   - `ALLOWED_HOSTS`: your Render domain (e.g. `your-service.onrender.com`),`localhost`,`127.0.0.1`
   - `CORS_ALLOWED_ORIGINS`: your frontend origin (e.g. `https://<user>.github.io`)
   - `CSRF_TRUSTED_ORIGINS`: same as above
   - `DATABASE_URL`: pre-filled by Render via the attached DB
4) Health check path: `/health/`

### Frontend on GitHub Pages
1) Repo Settings → Pages: Source = GitHub Actions
2) Repo Settings → Variables: add `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/`
3) Push to `main`; the workflow builds `frontend` and deploys to Pages.

### Optional: Kubernetes
The workflow is gated with `DEPLOY_TO_K8S='false'`. When ready, set it to `'true'` and add `KUBE_CONFIG`, `DOMAIN`, `DJANGO_SECRET_KEY`, `DATABASE_URL` secrets. Then `kubectl apply` will run.

