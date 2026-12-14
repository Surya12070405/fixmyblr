# FixMyBLR – Bangalore Civic Complaint Tracker

MERN app where **citizens** report civic issues (potholes, garbage, water, streetlights, lakes),
**officials** resolve complaints in their ward, and **admins** create officials and monitor stats.

- Live frontend: _add Vercel link_
- Live backend: _add Render link_

## Team
| Member | Role |
|---|---|
| | Scrum Master |
| | Pre-Development Lead |
| | Front-End Developer |
| | Back-End Developer |
| | Tester/Deployer |

## Run locally
```bash
cd server
cp .env.example .env      # fill MONGO_URI and JWT_SECRET
npm install
npm run seed              # creates the admin
npm run dev

cd ../client
cp .env.example .env
npm install
npm run dev
```

## Deploy
1. MongoDB Atlas: create a free cluster, add a DB user, allow 0.0.0.0/0, copy the URI.
2. Render (backend): Root Directory `server`, Build `npm install`, Start `npm start`.
   Env vars: MONGO_URI, JWT_SECRET, CLIENT_URL, ADMIN_EMAIL, ADMIN_PASSWORD. Then run `npm run seed`.
3. Vercel (frontend): Root Directory `client`, framework Vite. Env var: VITE_API_URL=https://<render-app>.onrender.com/api

See `/docs` for the sprint plan, worklog and test report.
