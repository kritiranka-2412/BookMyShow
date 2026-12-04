# Deployment Guide

The app is deployment-ready in three ways:

1. **Docker Compose** (one command, whole stack) — easiest
2. **Render / Railway** (backend + MySQL) + **Vercel / Netlify** (frontend) — free tiers
3. **Any VPS** with Java 17, Node, MySQL

All configuration comes from environment variables — no code edits needed.

## Environment variables (backend)

| Variable | Required | Default (local dev) |
|---|---|---|
| `DATABASE_URL` | ✅ | `jdbc:mysql://localhost:3306/bookmyshow_db?useSSL=false&allowPublicKeyRetrieval=true` |
| `DB_USERNAME` | ✅ | `bms_user` |
| `DB_PASSWORD` | ✅ | `BmsUser@2026` |
| `FRONTEND_URL` | ✅ prod | `http://localhost:5173` (comma-separated list allowed) |
| `JWT_SECRET` | ✅ prod | dev default (set 64+ random chars in production!) |
| `PORT` | — | `8080` |
| `HOLD_MINUTES` | — | `10` |

Frontend build arg: `VITE_API_URL` = your deployed backend URL (no trailing slash).

---

## Option 1 — Docker Compose (local or any server with Docker)

```bash
docker compose up --build
```

That's it. MySQL initialises itself from `database/*.sql` (schema, data, views,
procedures, triggers), the backend starts, and the frontend is served at
http://localhost:5173 (talking to the API at :8080).

To point the frontend at a custom backend URL:
```bash
VITE_API_URL=https://your-api.example.com docker compose up --build
```

## Option 2 — Render (backend) + Vercel (frontend)

### MySQL (pick one)
- Render → New → MySQL (free 90-day instance), or
- Railway / Aiven free MySQL. Note host, port, db name, user, password.

Build the JDBC URL: `jdbc:mysql://HOST:3306/DBNAME?useSSL=true&allowPublicKeyRetrieval=true`

Import the database: run the 5 scripts in `database/` in order against your
cloud MySQL (MySQL Workbench → connect with the public host → Open SQL script).

### Backend (Render Web Service)
1. New → Web Service → connect your GitHub repo `kritiranka-2412/BookMyShow`
2. Root directory: `backend`
3. Runtime: **Docker** (Dockerfile is provided)
4. Environment variables: `DATABASE_URL`, `DB_USERNAME`, `DB_PASSWORD`,
   `JWT_SECRET` (random 64 chars), `FRONTEND_URL` (your Vercel URL, set later)
5. Deploy → note the backend URL, e.g. `https://bookmyshow-api.onrender.com`

### Frontend (Vercel)
1. New project → import the repo
2. Root directory: `frontend`
3. Framework preset: **Vite**
4. Environment variable: `VITE_API_URL` = the Render backend URL
5. Deploy, then go back to Render and set `FRONTEND_URL` = your Vercel URL
   (e.g. `https://bookmyshow.vercel.app`) so CORS accepts it, and redeploy.

## Option 3 — VPS (manual)

```bash
# Backend
cd backend && mvn package -DskipTests
DB_USERNAME=... DB_PASSWORD=... DATABASE_URL=jdbc:mysql://... \
FRONTEND_URL=https://yourdomain.com JWT_SECRET=... \
java -jar target/bookmyshow-1.0.0.jar

# Frontend
cd frontend && npm ci && VITE_API_URL=https://api.yourdomain.com npm run build
# serve dist/ with nginx (see frontend/nginx.conf)
```

## Production checklist
- [ ] Strong `JWT_SECRET` (64+ random characters)
- [ ] `FRONTEND_URL` set to the exact public URL of the frontend
- [ ] `VITE_API_URL` baked into the frontend build
- [ ] Database seeded: schema → data → views → procedures → triggers
- [ ] Change default `bms_user` password or create a dedicated cloud user
- [ ] MySQL only reachable by the backend (private network / firewall)
