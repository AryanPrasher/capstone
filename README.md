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


---

## Complete Feature Catalog (Viva Presentation Guide)

### 1. Landing & Navigation Experience (`/`)
- **Desktop Home Page:** Dedicated widescreen (`1360px`) portal landing page presenting the Academia-Industry mission aligned with **UN SDGs 4, 8, and 17**.
- **Interactive Proficiency Engine Preview:** Visitors can switch across all 4 industry role benchmarks (`Full Stack MERN`, `AI/ML`, `Cloud & DevOps`, `Backend`) and toggle proficiency levels (`Beg / Int / Adv / Exp`) to watch compatibility percentages, matched skills, and critical gaps compute dynamically in real time (or view their live MongoDB profile when signed in).
- **Live MongoDB Telemetry Strip:** Displays real-time counts queried from `/api/portal/stats` across `users`, `benchmarks`, `opportunities`, `applications`, and `34+` standardized skills.

### 2. Multi-Role Authentication & Onboarding (`/login`, `/register`, `/logout`)
- **Three Stakeholder Roles:** Supports **Student**, **College / TPO**, and **Industry Recruiter** with role-specific institutional/corporate affiliation fields.
- **Compact 2-Column Desktop Signup:** Responsive two-column layout fitting cleanly on desktop screens without excessive scrolling.
- **Role-Filtered Demo Credentials & 1-Click Quick Sign In:** Selecting any role pill on `/register` displays that role's exact seeded credentials directly below the form for fast live demos.
- **Security & Persistence:** Passwords hashed with `bcryptjs` (10 salt rounds), stateless 7-day JWT Bearer authentication, Role-Based Access Control (`authorizeRoles`), and zero deceptive local fallback on registration/login.

### 3. Dynamic Proficiency-Driven Student Workspace (`/skills`)
- **Tab 1 — Profile Builder & Resume Skill Extractor:**
  - Manage academic credentials (CGPA, degree, graduation batch, institution), social/GitHub links, projects, and certifications persisted via `PUT /api/skills/my-profile`.
  - **Resume Text Auto-Extractor:** Paste plain resume or project text to automatically scan and import matching competencies from the 34-skill taxonomy.
  - **Proficiency-Weighted Completeness:** Calculates completeness (`0–100%`) dynamically from both skill count and proficiency depth (`Beginner` to `Expert`).
- **Tab 2 — Weighted Diagnostic Engine & Multi-Track Comparator:**
  - **Real-Time Live Recalculation:** Updating any skill proficiency (`Beg / Int / Adv / Exp`), adding/removing skills, or switching target roles immediately updates the Hero Score Ring, Readiness Band, and Gap Matrix.
  - **Mathematical Scoring:** Uses normalized taxonomy matching (`id` + `name`) weighted by industry demand (`w = 1..3`) and proficiency fulfillment ratio (`PR_j = min(1, student / required)`).
  - **Exact Weight-Based Suggestions:** Reports exact `%` score gains for missing mandatory skills and for upskilling existing competencies, paired with curated course pathways.
  - **4-Track Readiness Comparator & Printable Report:** Compares student alignment across all 4 industry roles simultaneously and exports a print/PDF-ready report (`window.print()`).
- **Tab 3 — Matched Campus Drives & Persistent Applications:**
  - Dynamically scores every internship/placement drive using **proficiency multipliers** (`Beginner: 0.45x`, `Intermediate: 0.78x`, `Advanced: 0.95x`, `Expert: 1.0x`), CGPA cutoffs, and graduation batch eligibility.
  - **1-Click MongoDB Application:** Clicking **Apply via College TPO** creates a persistent document in MongoDB `applications` (preventing duplicates) and tracks live recruiter status badges (`Applied`, `Shortlisted`, `Interview Scheduled`, `Offered`, `Rejected`).

### 4. College / TPO Governance Portal (`/tpo`)
- **Cohort Analytics Dashboard:** Live MongoDB aggregation showing total students, TPO-verified count, cohort average CGPA, average benchmark score, and total applications.
- **Batch Skill Deficiency Radar:** Identifies which competencies the largest share of students are missing so departments can update curricula.
- **Digital Student Verification:** 1-click **Verify ✓ / Revoke** action (`PATCH /api/portal/tpo/verify/:studentId`) persisting `verifiedByTpo` in MongoDB and reflecting as a verified badge in the student's portal.

### 5. Industry Recruiter ATS & Drive Publisher (`/recruiter`)
- **Live Campus Drive Creator:** Recruiters and TPOs can publish new internships and campus placement drives (`POST /api/portal/recruiter/opportunities`) directly into MongoDB `opportunities`, immediately visible on `/` and `/skills`.
- **Ranked Applicant Pipeline (ATS):** Lists all student applications sorted by mathematical `matchScore` with CGPA eligibility status and live hiring-stage updates (`PATCH /api/portal/recruiter/applications/:id`).

### 6. Production Engineering, Architecture & Deployment
- **Typography & Desktop Ergonomics:** Styled with **`Space Grotesk`** + **`Plus Jakarta Sans`** (`400–800`), tabular numeric alignment, `1360px` desktop containers, and `position: fixed` ambient backdrops eliminating footer whitespace.
- **Cloud Stack:** **Vercel** (`client/`) &rarr; **Render** (`server/`) &rarr; **MongoDB Atlas** (`skillsync` database with `users`, `benchmarks`, `opportunities`, and `applications` collections), configured with 15s Atlas cold-start timeout, automatic startup retry, and multi-origin CORS support.
