# SkillSync — Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement

A full-stack MERN competency intelligence and campus placement portal connecting **Students**, **College Training & Placement Officers (TPOs)**, and **Industry Recruiters** across a 4-collection MongoDB Atlas database (`users`, `benchmarks`, `opportunities`, `applications`).

Live Architecture: **Vercel** (React 19 + Vite 6) &rarr; **Render** (Node.js + Express 4) &rarr; **MongoDB Atlas** (`skillsync` database).

---

## Key Features & Workspaces

| Route | Stakeholder / Purpose | Highlights |
| :--- | :--- | :--- |
| **`/`** | **Desktop Home Page** | Hero overview, live MongoDB telemetry (`/api/portal/stats`), stakeholder pillars, role benchmark explorer, and open campus drives. |
| **`/skills`** | **Student Skill Engine** | 3-tab workflow: Profile Builder + Resume Text Skill Extractor, Weighted Gap Analysis + 4-Track Readiness Comparator + Printable Report, and 1-click Drive Applications persisted to MongoDB. |
| **`/tpo`** | **College / TPO Portal** | Real-time student cohort metrics (avg CGPA, avg match score), top batch skill deficiencies radar, digital student credential verification (`verifiedByTpo`), and campus applications monitor. |
| **`/recruiter`** | **Industry Recruiter ATS** | Publish new internship/placement drives directly to MongoDB `opportunities` and manage ranked student applicants (`Applied` &rarr; `Shortlisted` &rarr; `Interview Scheduled` &rarr; `Offered` / `Rejected`). |
| **`/login`, `/register`, `/logout`** | **Multi-Role Auth** | Salted bcrypt + 7-day JWT auth with compact 2-column desktop registration across Student, College TPO, and Industry Recruiter roles. |

---

## MongoDB Database Structure (`skillsync`)

1. **`users`** (`server/src/models/User.js`) — Multi-role accounts (`student`, `institution_tpo`, `industry_recruiter`), CGPA, batch, skills, projects, certifications, `verifiedByTpo`.
2. **`benchmarks`** (`server/src/models/Benchmark.js`) — Auto-seeded 4 industry role tracks (`fullstack_mern`, `ai_ml_engineer`, `cloud_devops`, `backend_engineer`) with weighted required skills & courses.
3. **`opportunities`** (`server/src/models/Opportunity.js`) — Auto-seeded partner drives plus custom drives published by Recruiters/TPOs.
4. **`applications`** (`server/src/models/Application.js`) — Student applications linked to users & drives with `matchScore`, `cgpaAtApply`, `isEligible`, and ATS hiring `status`.

---

## Local Setup

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL=http://localhost:5173`.
2. Copy `client/.env.example` to `client/.env` (leave `VITE_API_URL=` empty locally to use the Vite `/api` proxy).
3. Install dependencies from the repository root (`d:\Capstone`):
   ```powershell
   npm install
   ```
4. Start both apps simultaneously:
   ```powershell
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000` (`GET /api/health` shows live `"database": "connected"` status)

---

## Deployment Guide (MongoDB Atlas + Render + Vercel)

### 1. MongoDB Atlas
- Whitelist `0.0.0.0/0` in **Security &rarr; Network Access** so Render servers can connect.
- Use a database name path in your URI (e.g. `.../skillsync?retryWrites=true&w=majority`).

### 2. Backend API — Render (`render.yaml`)
- **Root Directory:** `server`
- **Build Command:** `npm install` (or `npm install && npm run build`)
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `PORT=10000`
  - `MONGODB_URI=<your-atlas-uri>`
  - `MONGODB_TIMEOUT_MS=15000`
  - `JWT_SECRET=<your-secret>`
  - `CLIENT_URL=<your-vercel-url>` (e.g. `https://capstone-nine-alpha.vercel.app`)

### 3. Frontend — Vercel (`client/vercel.json`)
- **Root Directory:** `client`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build` | **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL=<your-render-url>` (e.g. `https://capstone-sq3i.onrender.com`)

> After updating `VITE_API_URL` in Vercel, click **Redeploy** so Vite bakes the Render API URL into the production bundle. Update Render's `CLIENT_URL` to match your live Vercel URL.

---

## Demo Seeding & Credentials

Seed sample students, a College TPO, an Industry Recruiter, and sample applications across all 4 MongoDB collections:
```powershell
npm run seed --workspace server
```

All seeded demo accounts use password **`Password@123`**:
- **Student:** `ananya_verma` (`ananya.verma@apex.edu`) &rarr; `/skills`
- **Student (AI/ML):** `rohit_mehta` (`rohit.mehta@apex.edu`) &rarr; `/skills`
- **Student (Cloud):** `kavya_nair` (`kavya.nair@apex.edu`) &rarr; `/skills`
- **College / TPO:** `tpo_apex` (`tpo@apex.edu`) &rarr; `/tpo`
- **Industry Recruiter:** `recruiter_razorpay` (`talent@razorpay-demo.com`) &rarr; `/recruiter`

