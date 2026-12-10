# CAPSTONE PROJECT COMPREHENSIVE REPORT & PRESENTATION GUIDE

**Project Title:** Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement  
**Domain / Area:** Software Engineering and Web Technologies (DD04)  
**Nature of Work:** Full-Stack Web Application & Competency Intelligence System  
**Lead Developer:** Aryan Prasher  
**Target SDGs:** Quality Education (SDG 4), Decent Work and Economic Growth (SDG 8), Partnerships for the Goals (SDG 17)  
**Current Status:** Phases 1–4 Operational (Desktop Home Page, Multi-Role Auth, Weighted Skill Engine, Resume Extractor, 4-Collection MongoDB Atlas Architecture, TPO Governance Portal, & Recruiter ATS)

---

## 1. Executive Summary & Problem Formulation

### 1.1 The Academia-Industry Gap
In modern higher education, academic institutions and industrial recruitment sectors operate in disparate silos. While universities deliver theoretical curricula, industry demands stack-specific practical proficiencies (e.g., containerization, modern JavaScript frameworks, cloud services, and algorithmic problem-solving).

This disconnection causes:
1. **Severe Skill Mismatches:** Students graduate with degrees but lack the precise skill configurations expected by companies for internship and entry-level engineering roles.
2. **Fragmented, Manual Processes:** Training and Placement Officers (TPOs) manage campus drives through error-prone spreadsheets, manual email chains, and disconnected Google Forms.
3. **No Continuous Feedback Loop:** Colleges lack empirical, cohort-wide data indicating why their students fail specific recruitment screenings, preventing timely curriculum updates.

### 1.2 The Proposed Solution: SkillSync Portal
**SkillSync** is a unified collaboration portal that establishes a structured bridge between students, academic institutions, and industry recruiters:
- **For Students:** Provides an objective, real-time assessment of how well their skills match actual industry role requirements, pinpointing exact gaps, curated learning paths, resume skill extraction, cross-role readiness comparison, and persistent campus drive applications.
- **For Academia (TPOs):** Offers a live governance dashboard (`/tpo`) tracking cohort CGPA/readiness averages, batch-wide skill gap radar, digital student credential verification (`verifiedByTpo`), and campus applications.
- **For Industry Partners:** Provides a dedicated Recruiter ATS (`/recruiter`) to publish new campus drives directly into MongoDB, inspect pre-screened student applicants ranked by match score, and update hiring pipeline stages.

---

## 2. System Architecture & Technology Stack

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT (React 19 + Vite 6)                        |
|  - Desktop Home Page (/) with Live Telemetry, Role Tracks & Open Campus Drives    |
|  - Compact 2-Column Multi-Role Auth UI (/login, /register, /logout)               |
|  - Student Skill Engine (/skills): Profile Builder, Resume Extractor, Matrix,     |
|    4-Track Comparator, Printable Report & Persistent Drive Applications           |
|  - College TPO Portal (/tpo): Cohort Analytics, Gap Radar & Credential Verify     |
|  - Industry Recruiter ATS (/recruiter): Drive Publisher & Applicant Pipeline      |
+------------------------------------------+----------------------------------------+
                                           | HTTP / REST (JSON) + JWT Bearer Auth
                                           v
+-----------------------------------------------------------------------------------+
|                             SERVER (Express.js + Node.js)                         |
|  - Routes: /api/auth, /api/skills, /api/portal, Root API Health & Discovery       |
|  - Controllers: AuthController, SkillController, PortalController                 |
|  - Middleware: JWT Token Authenticator, Role-Based Access Controller (RBAC)       |
|  - Computation Engine: Weighted Skill Match, Cross-Role & Drive Audit Engine      |
|  - Lifecycle: URI Validation, 15s Atlas Timeout, Auto-Retry & Graceful Shutdown   |
+------------------------------------------+----------------------------------------+
                                           | Mongoose ODM (Connection URI + Seeder)
                                           v
+-----------------------------------------------------------------------------------+
|                          DATABASE (MongoDB Atlas / Local)                         |
|  - Database: "skillsync" (4 Interconnected Collections)                           |
|  - Collections: users | benchmarks | opportunities | applications                 |
|  - Connection Options: MaxPoolSize (10), MinPoolSize (2), Timeout (15000ms)       |
+-----------------------------------------------------------------------------------+
```

### 2.1 Technology Stack Details
- **Frontend:**
  - **React 19 & React Router v7:** Multi-page workspace routing (`/`, `/skills`, `/tpo`, `/recruiter`, `/login`, `/register`, `/logout`).
  - **Vite 6:** Ultra-fast bundling, HMR, `/api` dev proxy, and `VITE_API_URL` production normalization via [api.js](file:///d:/Capstone/client/src/utils/api.js).
  - **Custom Desktop-First CSS:** Wide `1360px` container ergonomics, glassmorphic cards, fixed ambient blobs preventing bottom whitespace, and print-friendly layout.
- **Backend:**
  - **Node.js & Express.js:** REST API with Vercel/Render CORS origin handling, health telemetry, and discovery endpoints.
  - **Bcrypt.js & JSON Web Tokens (JWT):** 10-round salted password hashing and stateless 7-day bearer tokens.
  - **Role-Based Access Control (RBAC):** Endpoint guards enforcing `student`, `institution_tpo`, `industry_recruiter`, and `admin` permissions.
- **Database & Resilience:**
  - **MongoDB & Mongoose ODM:** Four interconnected collections (`users`, `benchmarks`, `opportunities`, `applications`) with automatic baseline seeding in [seedDatabase.js](file:///d:/Capstone/server/src/config/seedDatabase.js).
  - **Connection Resilience:** URI placeholder validation, 15s `serverSelectionTimeoutMS`, automatic 10s startup retry, and clean `SIGINT`/`SIGTERM` teardown.

### 2.2 Monorepo Dependency Catalog & Package Specification

| Package | Workspace | Version | Purpose & Architectural Role |
| :--- | :--- | :--- | :--- |
| `react` | `client` | `^19.0.0` | UI component tree, state primitives (`useState`, `useEffect`, `useContext`). |
| `react-dom` | `client` | `^19.0.0` | DOM rendering and portal mounting. |
| `react-router-dom` | `client` | `^7.18.4` | Declarative routing (`<Routes>`, `<Route>`, `useNavigate`, `useLocation`). |
| `vite` | `client` | `^6.2.0` | Development server and rollup production bundler. |
| `@vitejs/plugin-react` | `client` | `^4.4.1` | Fast refresh and JSX compilation. |
| `express` | `server` | `^4.21.2` | Core HTTP application server, routing, and middleware orchestration. |
| `mongoose` | `server` | `^8.10.1` | Object Data Modeling (ODM), schema validation, and Atlas connection pooling. |
| `jsonwebtoken` | `server` | `^9.0.3` | Cryptographic JWT token generation and verification. |
| `bcryptjs` | `server` | `^3.0.3` | 10-round salted password hashing and timing-safe comparison. |
| `cors` | `server` | `^2.8.5` | Cross-Origin Resource Sharing handling for local, Render, and Vercel origins. |
| `dotenv` | `server` | `^16.4.7` | Environment variable parsing from `.env` files. |
| `nodemon` | `server` (dev) | `^3.1.9` | Auto-restarting development watcher for Node.js backend. |
| `concurrently` | Root (dev) | `^9.1.2` | Unified terminal script running client and server simultaneously. |

---

## 3. The Skill-Mapping Engine & Mathematical Model

The core scientific innovation of this capstone is the **Weighted Skill Match & Gap Analysis Engine**.

### 3.1 Mathematical Formulation: Skill Match Engine

Let a target industry benchmark role $R$ require $N$ distinct competencies:
$$R = \{ (r_j, w_j, p_j^{\text{req}}, m_j) \}_{j=1}^N$$
Where:
- $r_j$: Skill identifier (e.g., `react`, `nodejs`, `docker`, `python`)
- $w_j \in [1, 3]$: Skill weight based on industry demand (Core = 3, High = 2, Supporting = 1)
- $p_j^{\text{req}} \in \{1, 2, 3, 4\}$: Required proficiency level:
  $$\text{Beginner} = 1, \quad \text{Intermediate} = 2, \quad \text{Advanced} = 3, \quad \text{Expert} = 4$$
- $m_j \in \{\text{True}, \text{False}\}$: Mandatory indicator (True = Must-Have, False = Preferred)

Let a student profile possess a set of acquired skills $S$:
$$S = \{ (s_i, p_i^{\text{student}}) \}_{i=1}^K$$

#### Step 1: Proficiency Fulfillment Ratio ($PR_j$)
For each required skill $r_j$ in the benchmark:
$$PR_j = \begin{cases} 
\min\left(1.0, \; \frac{p_i^{\text{student}}}{p_j^{\text{req}}}\right) & \text{if } r_j \in S \\
0.0 & \text{if } r_j \notin S 
\end{cases}$$

#### Step 2: Total Match Percentage ($M$)
$$\text{Match Percentage } (M) = \text{round}\left( \frac{\sum_{j=1}^N w_j \cdot PR_j}{\sum_{j=1}^N w_j} \times 100 \right)$$

#### Step 3: Categorization & Gap Severity
- If $PR_j \ge 1.0$: Skill is **Proficient** (100% Contribution).
- If $0 < PR_j < 1.0$: Skill is **Partially Matched** (Contributes proportional points; flagged as *Upskilling Needed*).
- If $PR_j = 0.0$:
  - If $m_j = \text{True}$ -> **Critical Gap** (Disqualifying weakness for technical screening).
  - If $m_j = \text{False}$ -> **Recommended Gap** (Competitive enhancement).

#### Step 4: Readiness Classification
$$\text{Readiness Band} = \begin{cases} 
\text{Industry Ready (Top 10\%)} & M \ge 80\% \\
\text{Competitive Candidate} & 60\% \le M < 80\% \\
\text{Intermediate Alignment} & 40\% \le M < 60\% \\
\text{Early Skill Stage} & M < 40\%
\end{cases}$$

### 3.2 Mathematical Formulation: Profile Completeness Index ($C$)

$$C = \min\left(100, \; \sum_{k=1}^6 c_k\right)$$

1. **Full Name Entry ($c_1$):** $+15\%$ if $\text{trim}(\text{name}) \neq \emptyset$, else $0\%$.
2. **Academic Affiliation ($c_2$):** $+20\%$ if $\text{trim}(\text{institutionName}) \neq \emptyset \land \text{trim}(\text{degree}) \neq \emptyset$, else $0\%$.
3. **Academic Standing ($c_3$):** $+15\%$ if $\text{CGPA} > 0.0$, else $0\%$.
4. **Verified Skills Depth ($c_4$):** $+25\%$ if $|S| \ge 3$, else $0\%$.
5. **Project Portfolio ($c_5$):** $+15\%$ if $|\text{projects}| \ge 1$, else $0\%$.
6. **External Certifications ($c_6$):** $+10\%$ if $|\text{certifications}| \ge 1$, else $0\%$.

### 3.3 Mathematical Formulation: Campus Drive Compatibility ($O_k$)

$$\text{Earned Points} = \sum_{r \in Req_k} 1.5 \cdot \mathbf{1}_{S}(r) + \sum_{p \in Pref_k} 0.8 \cdot \mathbf{1}_{S}(p)$$
$$\text{Max Points} = (|Req_k| \times 1.5) + (|Pref_k| \times 0.8)$$
$$\text{Opportunity Match } (O_k) = \min\left(100, \; \text{round}\left( \frac{\text{Earned Points}}{\text{Max Points}} \times 100 \right)\right)$$
$$\text{IsEligible}_k = (\text{CGPA}_{\text{student}} \ge \text{CGPA}_{\text{cutoff}, k}) \land (\text{Batch}_{\text{student}} \in \text{Batches}_k)$$

---

## 4. Multi-Stakeholder Role Workflows

| Stakeholder Role | Route | Key Capabilities & MongoDB Operations |
| :--- | :--- | :--- |
| **🎓 Student / Scholar** | `/skills` | • Register/edit degree, CGPA, batch, bio, projects & certifications (`users`)<br>• Auto-extract skills from pasted resume text & self-rate proficiency<br>• Compare readiness simultaneously across all 4 benchmarks & print report<br>• Submit persistent drive applications & track recruiter status (`applications`) |
| **🏛️ College / TPO** | `/tpo` | • View live cohort metrics: registered students, verified count, avg CGPA, avg match<br>• Inspect Top Cohort Skill Deficiencies radar for curriculum updates<br>• Toggle digital credential verification (`verifiedByTpo`) on student records (`users`)<br>• Monitor campus placement applications (`applications`) |
| **💼 Industry Recruiter** | `/recruiter` | • Publish custom campus drives directly into MongoDB (`opportunities`)<br>• Inspect applicants automatically sorted by `matchScore` desc (`applications`)<br>• Advance candidate hiring stages (*Applied -> Shortlisted -> Interview Scheduled -> Offered / Rejected*) |

---

## 5. Comprehensive Activity & Development Log

### Activity 1: Title & Scope Formulation
- Formalized title: *"Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement"* aligned with UN SDGs 4, 8, and 17.

### Activity 2: Multi-Role Authentication Architecture (Phase 1)
- Implemented segmented role selector in [RegisterCard.jsx](file:///d:/Capstone/client/src/components/RegisterCard.jsx) supporting Students, TPOs, and Recruiters with 7-day JWT & 10-round Bcrypt hashing in [User.js](file:///d:/Capstone/server/src/models/User.js).

### Activity 3: Skill Mapping, Profile Builder & Diagnostic Gap Engine (Phase 2)
- Built 3-tab unified workflow in [SkillMappingPage.jsx](file:///d:/Capstone/client/src/pages/SkillMappingPage.jsx) backed by a 34-skill taxonomy and 4 benchmark roles.

### Activity 4: Dead Code Elimination & Modularity Optimization
- Purged 38 dead CSS selector blocks from [index.css](file:///d:/Capstone/client/src/index.css), extracted [fallbackData.js](file:///d:/Capstone/client/src/data/fallbackData.js) and [skillEvaluator.js](file:///d:/Capstone/client/src/utils/skillEvaluator.js), and cleaned unused bindings/template copy.

### Activity 5: MongoDB Connection Standardization & Compass Integration
- Built [database.js](file:///d:/Capstone/server/src/config/database.js) with `validateMongoUri()`, `maxPoolSize: 10`, `minPoolSize: 2`, `serverSelectionTimeoutMS: 15000`, runtime event listeners, graceful teardown, and dedicated `skillsync` Atlas database.

### Activity 6: Deployment Fixes, API Discovery & CORS Hardening
- Removed silent `localStorage` auth fallback in [AuthContext.jsx](file:///d:/Capstone/client/src/context/AuthContext.jsx), added `server/package.json` `build` script for Render, added [api.js](file:///d:/Capstone/client/src/utils/api.js) `VITE_API_URL` normalization for Vercel, and enabled `https://*.vercel.app` + `CLIENT_URL` CORS rules in [app.js](file:///d:/Capstone/server/src/app.js).

### Activity 7: Skill Matching Parity & Persistence Hardening
- Added canonical `id` to `User.skills` subdocuments, dual-key normalized matching across [skillController.js](file:///d:/Capstone/server/src/controllers/skillController.js) and [skillEvaluator.js](file:///d:/Capstone/client/src/utils/skillEvaluator.js), and global `<ToastBanner />` rendering in [App.jsx](file:///d:/Capstone/client/src/App.jsx).

### Activity 8: 4-Collection MongoDB Expansion, Desktop Home Page & Role Workspaces (Phases 3 & 4)
- **4-Collection MongoDB Architecture:** Added [Benchmark.js](file:///d:/Capstone/server/src/models/Benchmark.js), [Opportunity.js](file:///d:/Capstone/server/src/models/Opportunity.js), [Application.js](file:///d:/Capstone/server/src/models/Application.js), and automatic seeding in [seedDatabase.js](file:///d:/Capstone/server/src/config/seedDatabase.js).
- **Dedicated Desktop Home Page (`/`):** Built [HomePage.jsx](file:///d:/Capstone/client/src/pages/HomePage.jsx) (`1360px` desktop grid) with live `/api/portal/stats` telemetry, stakeholder pillars, benchmarks, and open drives.
- **Compact 2-Column Registration & Footer Fix:** Converted [RegisterCard.jsx](file:///d:/Capstone/client/src/components/RegisterCard.jsx) into a compact `680px` 2-column desktop card and made ambient blobs `position: fixed` in [index.css](file:///d:/Capstone/client/src/index.css) to eliminate extra scroll whitespace below `.portal-footer`.
- **TPO & Recruiter Portals + Student Enhancements:** Built [portalController.js](file:///d:/Capstone/server/src/controllers/portalController.js), [portalRoutes.js](file:///d:/Capstone/server/src/routes/portalRoutes.js), [TpoDashboardPage.jsx](file:///d:/Capstone/client/src/pages/TpoDashboardPage.jsx), and [RecruiterDashboardPage.jsx](file:///d:/Capstone/client/src/pages/RecruiterDashboardPage.jsx), plus Resume Text Skill Auto-Extractor, 4-Track Comparator, printable report, and real MongoDB drive applications.

### Activity 9: Demo Data Seeding & Live Showcase Readiness
- **Idempotent Multi-Collection Seeder:** Created [seedDemo.js](file:///d:/Capstone/server/src/seedDemo.js) (`npm run seed --workspace server`) and executed it against MongoDB Atlas `skillsync` without altering existing user accounts.
- **Live Populated Collections:** Materialized all 4 collections for MongoDB Compass & live presentations (`users: 7`, `benchmarks: 4`, `opportunities: 5`, `applications: 5`) covering Students, College TPO, and Industry Recruiter roles.

---

## 6. How to Run, Deploy & Present This Project

### 6.1 Running Locally
```powershell
# From d:\Capstone:
npm run dev
```
- **Home Page:** [http://localhost:5173/](http://localhost:5173/)
- **Backend API Discovery & Health:** [http://localhost:5000/](http://localhost:5000/) | [http://localhost:5000/api/health](http://localhost:5000/api/health)

### 6.2 Live Production Deployment (Render + Vercel + MongoDB Atlas)
- **MongoDB Atlas:** Allow Network Access `0.0.0.0/0` so Render can connect to `skillsync`.
- **Render Web Service (`server/`):** Build `npm install` (or `npm install && npm run build`), Start `npm start`, Health `/api/health`, Env vars: `NODE_ENV=production`, `PORT=10000`, `MONGODB_URI`, `MONGODB_TIMEOUT_MS=15000`, `JWT_SECRET`, `CLIENT_URL=<Vercel URL>`.
- **Vercel Frontend (`client/`):** Preset `Vite`, Output `dist`, Env var `VITE_API_URL=<Render URL>`.

### 6.3 Step-by-Step Live Demo Script
1. **Home Page (`/`):** Showcase the desktop landing page with live MongoDB telemetry (`users`, `benchmarks`, `opportunities`, `applications`), stakeholder pillars, benchmarks, and drives.
2. **Registration (`/register`):** Show the compact 2-column form and dynamic fields across Student, TPO, and Recruiter roles.
3. **Student Workspace (`/skills`):**
   - Tab 1: Paste resume text into **Extract from Resume**, add a project/certification, and click **Save & Check My Profile** (saves to `users` in MongoDB).
   - Tab 2: Show the live circular score gauge, matched vs. critical gaps, **4-Track Readiness Comparison**, and **Print Readiness Report**.
   - Tab 3: Click **Apply via College TPO** on a matched drive (creates a real document in `applications`).
4. **TPO Governance (`/tpo`):** Log in as TPO to show cohort readiness KPIs, Top Batch Skill Gaps radar, and verify a student with **Verify ✓**.
5. **Recruiter ATS (`/recruiter`):** Log in as Recruiter to publish a new drive (creates a doc in `opportunities`) and update an applicant's hiring stage to **Shortlisted** (updates `applications`).
6. **MongoDB Compass:** Open `skillsync` to display all 4 live collections (`users`, `benchmarks`, `opportunities`, `applications`).

### 6.4 Ready-to-Use Demo Credentials (Seeded in MongoDB Atlas)
All demo accounts use password **`Password@123`** (seeded via `npm run seed --workspace server`):

| Role | Username | Email | Workspace | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **🎓 Student** | `ananya_verma` | `ananya.verma@apex.edu` | `/skills` | Full Stack MERN, 8.9 CGPA, TPO-Verified |
| **🎓 Student** | `rohit_mehta` | `rohit.mehta@apex.edu` | `/skills` | AI/ML Track, 8.3 CGPA, TPO-Verified |
| **🎓 Student** | `kavya_nair` | `kavya.nair@apex.edu` | `/skills` | Cloud & DevOps, 7.8 CGPA, Pending Verify |
| **🏛️ College / TPO** | `tpo_apex` | `tpo@apex.edu` | `/tpo` | Cohort analytics & student verification |
| **💼 Recruiter** | `recruiter_razorpay` | `talent@razorpay-demo.com` | `/recruiter` | Drive publisher & ATS pipeline |

---

## 7. Viva Defense & Examiner FAQ Guide

### Q1: How does this project differ from LinkedIn, Unstop, or conventional job boards?
*"Conventional portals act primarily as job boards with keyword matching, leaving academic institutions out of the feedback loop. SkillSync integrates College TPOs to verify credentials and inspect cohort skill gaps, computes weighted mathematical role readiness across 4 tracks, and connects pre-screened applicants directly with Industry Recruiters."*

### Q2: How is the skill match percentage calculated?
*"Each benchmark skill carries an industry weight (1–3) and minimum proficiency threshold (Beginner 1 to Expert 4). The engine calculates $PR_j = \min(1, p^{\text{student}} / p^{\text{req}})$ across normalized skill IDs/names, multiplies by weight $w_j$, and normalizes against maximum points."*

### Q3: How does the database store multi-stakeholder workflows?
*"MongoDB Atlas (`skillsync`) uses 4 Mongoose collections: `users` (accounts, skills, projects, TPO verification), `benchmarks` (role competency tracks), `opportunities` (seeded and recruiter-published drives), and `applications` (student drive submissions linked by `ObjectId` with unique `(student, opportunityId)` indexing and ATS status tracking)."*

### Q4: How are passwords and routes secured?
*"Passwords are salted and hashed with `bcryptjs` (10 rounds) via a Mongoose async pre-save hook. Protected endpoints enforce Bearer JWT validation (`authenticateToken`) and Role-Based Access Control (`authorizeRoles`)."*

---

## 8. Repository File Directory Structure

```
d:\Capstone/
├── CAPSTONE_PROJECT_REPORT.md        <-- Project Master Report & Architecture Reference
├── README.md                         <-- Quickstart & Render/Vercel deployment guide
├── render.yaml                       <-- Render web service blueprint (skillsync-api)
├── .env / .env.example               <-- Root environment config & template
├── package.json                      <-- Monorepo workspace configuration
├── client/                           <-- React 19 + Vite 6 Frontend (Vercel)
│   ├── vercel.json                   <-- SPA rewrite rules
│   ├── vite.config.js                <-- Local /api -> localhost:5000 proxy
│   └── src/
│       ├── App.jsx                   <-- Global ToastBanner & route registry (/, /skills, /tpo, /recruiter, auth)
│       ├── index.css                 <-- Desktop-expanded CSS & fixed backdrop layout
│       ├── context/AuthContext.jsx   <-- JWT auth context (no fake local fallback)
│       ├── data/fallbackData.js      <-- Offline fallback benchmarks & drives
│       ├── utils/
│       │   ├── api.js                <-- VITE_API_URL normalizer & buildApiUrl helper
│       │   └── skillEvaluator.js     <-- Client-side evaluator & 4-track comparator
│       ├── components/
│       │   ├── LoginCard.jsx
│       │   ├── RegisterCard.jsx      <-- Compact 2-column desktop multi-role signup card
│       │   ├── LogoutCard.jsx        <-- Role-aware session summary & workspace launcher
│       │   └── TermsModal.jsx
│       └── pages/
│           ├── HomePage.jsx          <-- Desktop landing page (/) with live telemetry
│           ├── AuthPage.jsx          <-- Auth shell & role-based post-login routing
│           ├── SkillMappingPage.jsx  <-- Student builder, resume extractor, diagnostics & applications
│           ├── TpoDashboardPage.jsx  <-- TPO cohort analytics & credential verification (/tpo)
│           └── RecruiterDashboardPage.jsx <-- Drive publisher & ATS pipeline (/recruiter)
└── server/                           <-- Express 4 REST API Backend (Render)
    ├── package.json                  <-- Includes dev, build (node --check), seed, start
    └── src/
        ├── app.js                    <-- CORS (CLIENT_URL + *.vercel.app), /api/auth, /api/skills, /api/portal
        ├── server.js                 <-- Startup DB retry, EADDRINUSE guard & graceful shutdown
        ├── seedDemo.js               <-- Idempotent CLI seeder for demo users & applications
        ├── config/
        │   ├── database.js           <-- URI validator, 15s Atlas timeout, pooling & auto-seed trigger
        │   └── seedDatabase.js       <-- Idempotent seeder for benchmarks & opportunities
        ├── data/
        │   ├── skillData.js          <-- 34 standardized skills & 4 role benchmarks
        │   └── internshipData.js     <-- 5 baseline campus partner drives
        ├── models/
        │   ├── User.js               <-- Multi-role users, skills (with id), projects, certs, verifiedByTpo
        │   ├── Benchmark.js          <-- Role competency tracks schema
        │   ├── Opportunity.js        <-- Campus drives schema
        │   └── Application.js        <-- Student applications & ATS status schema
        ├── middleware/auth.js        <-- JWT & RBAC guards
        ├── controllers/
        │   ├── authController.js     <-- MongoDB register, login, getMe & password sanitization
        │   ├── skillController.js    <-- Weighted match, cross-role comparator & profile sync
        │   └── portalController.js   <-- Stats, student applications, TPO verify & recruiter ATS
        └── routes/
            ├── authRoutes.js
            ├── skillRoutes.js
            └── portalRoutes.js
```

---

## 9. Complete Database Schema & Data Model Reference (`skillsync`)

### 9.1 `users` ([server/src/models/User.js](file:///d:/Capstone/server/src/models/User.js))
- **Core Auth:** `name`, `email` (unique, lowercase), `username` (unique, lowercase, min 3), `password` (bcrypt 10-round pre-save hash), `role` (`'student' | 'institution_tpo' | 'industry_recruiter' | 'admin'`), `verifiedByTpo` (`Boolean`, default `false`).
- **Academic & Career Profile:** `institutionName`, `organizationName`, `department`, `degree`, `cgpa` (`0–10`), `graduationYear`, `studentId`, `bio`, `githubUrl`, `linkedinUrl`, `portfolioUrl`, `targetRole`.
- **Nested Arrays:**
  - `skills`: `[{ id, name, proficiency ('Beginner'|'Intermediate'|'Advanced'|'Expert'), category }]`
  - `projects`: `[{ title, description, techStack: [String], githubUrl, liveUrl }]`
  - `certifications`: `[{ name, issuer, issueYear, credentialUrl }]`

### 9.2 `benchmarks` ([server/src/models/Benchmark.js](file:///d:/Capstone/server/src/models/Benchmark.js))
- Fields: `id` (unique), `title`, `domain`, `description`, `averageStipend`, `averagePackage`, `requiredSkills: [{ id, name, weight (1–3), minLevel, isMandatory }]`, `recommendedCourses: [{ skill, title, resource }]`.

### 9.3 `opportunities` ([server/src/models/Opportunity.js](file:///d:/Capstone/server/src/models/Opportunity.js))
- Fields: `id` (unique), `title`, `company`, `partnerType`, `location`, `type`, `stipend`, `fullTimePackage`, `minCgpa`, `eligibleBatches: [Number]`, `targetRoleBenchmark`, `requiredSkills: [String]`, `preferredSkills: [String]`, `deadline`, `description`, `createdBy` (`ObjectId -> User`), `isActive`.

### 9.4 `applications` ([server/src/models/Application.js](file:///d:/Capstone/server/src/models/Application.js))
- Fields: `student` (`ObjectId -> User`), `studentName`, `studentEmail`, `institutionName`, `opportunityId`, `opportunityTitle`, `company`, `matchScore`, `cgpaAtApply`, `isEligible`, `status` (`'Applied' | 'Shortlisted' | 'Interview Scheduled' | 'Offered' | 'Rejected'`), `coverNote`, `reviewerNote`.
- **Compound Unique Index:** `{ student: 1, opportunityId: 1 }` prevents duplicate applications per drive.

---

## 10. Complete REST API Contract Reference

Base Discovery: `GET /` & `GET /api/health` return service health and live `"database": "connected" | "disconnected"`.

### 10.1 Auth Routes (`/api/auth`)
| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public | Creates user in MongoDB, hashes password, returns 7-day JWT & sanitized user. |
| `/api/auth/login` | `POST` | Public | Authenticates email/username + password via bcrypt, returns JWT. |
| `/api/auth/me` | `GET` | Bearer JWT | Returns current authenticated user without password. |

### 10.2 Skill Mapping Routes (`/api/skills`)
| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/skills/taxonomy` | `GET` | Public | Returns 34 standardized skills across 8 categories. |
| `/api/skills/benchmarks` | `GET` | Public | Loads benchmark tracks from MongoDB (`benchmarks`) or fallback. |
| `/api/skills/opportunities` | `GET` | Public | Loads active drives from MongoDB (`opportunities`) or fallback. |
| `/api/skills/analyze` | `POST` | Public | Computes weighted match score & gaps for given skills + target role. |
| `/api/skills/check-and-suggest` | `POST` | Public | Full stateless audit (`completeness`, `skillAnalysis`, `roleComparisons`, `matchedOpportunities`, `suggestions`). |
| `/api/skills/my-profile` | `GET` / `PUT` | Bearer JWT | Loads or persists student profile in `users` and returns fresh audit + `verifiedByTpo`. |

### 10.3 Multi-Stakeholder Portal Routes (`/api/portal`)
| Endpoint | Method | Auth / Role | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/portal/stats` | `GET` | Public | Live MongoDB counts across all 4 collections for Home Page. |
| `/api/portal/applications` | `POST` | Bearer JWT | Submits student drive application to `applications` (`409` on duplicate). |
| `/api/portal/applications/mine` | `GET` | Bearer JWT | Returns logged-in student's applications & statuses. |
| `/api/portal/tpo/overview` | `GET` | `institution_tpo` / `admin` | Returns cohort KPIs, top batch skill gaps, students & applications. |
| `/api/portal/tpo/verify/:studentId` | `PATCH` | `institution_tpo` / `admin` | Toggles `verifiedByTpo` boolean in MongoDB `users`. |
| `/api/portal/recruiter/overview` | `GET` | `industry_recruiter` / `institution_tpo` | Returns active drives and applications sorted by `matchScore` desc. |
| `/api/portal/recruiter/opportunities` | `POST` | `industry_recruiter` / `institution_tpo` | Publishes new drive into MongoDB `opportunities`. |
| `/api/portal/recruiter/applications/:id` | `PATCH` | `industry_recruiter` / `institution_tpo` | Updates applicant status (`Shortlisted`, `Interview Scheduled`, `Offered`, etc.). |

---

## 11. Taxonomy, Benchmarks & Baseline Campus Drives
- **34 Standardized Skills** across Frontend (7), Backend (7), Databases (4), Cloud & DevOps (5), Data/AI (5), Core CS & Soft Skills (6).
- **4 Benchmark Tracks:** `fullstack_mern` (Full Stack MERN), `ai_ml_engineer` (AI/ML), `cloud_devops` (Cloud & DevOps), `backend_engineer` (Backend Systems).
- **5 Seeded Campus Drives:** Razorpay Financial Cloud (`Min 7.5`), NeuralBytes AI Labs (`Min 8.0`), CloudScale Infrastructure (`Min 7.0`), FinVantage Systems (`Min 7.5`), HyperCart Digital (`Min 6.8`).

---

## 12. Engineering Roadmap Status

### Completed (Phases 1–4)
- [x] **Phase 1:** Multi-role registration/login with Bcrypt + JWT and compact 2-column desktop UI.
- [x] **Phase 2:** Weighted Skill Match Engine, Gap Matrix, Resume Text Skill Extractor, 4-Track Comparator, and Printable Report.
- [x] **Phase 3 (TPO Portal):** Cohort Analytics Dashboard, Batch Skill Deficiency Radar, and Digital Student Credential Verification (`/tpo`).
- [x] **Phase 4 (Recruiter ATS & Applications):** Multi-collection MongoDB persistence (`opportunities`, `applications`), Custom Drive Publisher, Ranked Applicant Pipeline, and 1-click Drive Applications (`/recruiter`).

### Future Enhancements (Phases 5–6)
- [ ] **Phase 5:** PDF/DOCX Resume File Upload (`multer`), Micro-Skill Verification Quizzes, and Automated Transactional Email Alerts (Nodemailer).
- [ ] **Phase 6:** Real-time Socket.io Application Status Notifications, Automated Vitest + Supertest Suite, and Multi-stage Dockerization.

---

## 13. Environment Variables & Troubleshooting Runbook

| Variable | Scope | Sample / Purpose |
| :--- | :--- | :--- |
| `PORT` | Server | `5000` locally / `10000` on Render |
| `MONGODB_URI` | Server | `mongodb+srv://<user>:<pass>@cluster0.xxx.mongodb.net/skillsync?retryWrites=true&w=majority` |
| `MONGODB_TIMEOUT_MS` | Server | `15000` (prevents Atlas SRV cold-start timeouts) |
| `JWT_SECRET` | Server | Strong signing key (`generateValue: true` in `render.yaml`) |
| `CLIENT_URL` | Server | Comma-separated frontend URLs (e.g. `https://capstone-nine-alpha.vercel.app,http://localhost:5173`) |
| `VITE_API_URL` | Client | Render API URL in Vercel (`https://capstone-sq3i.onrender.com`); empty locally for Vite proxy |

- **CORS Errors on Vercel &rarr; Render:** Ensure `CLIENT_URL` on Render matches your Vercel domain (note [app.js](file:///d:/Capstone/server/src/app.js) also allows `https://*.vercel.app`). Redeploy Vercel whenever `VITE_API_URL` changes.
- **Port 5000 `EADDRINUSE` Locally:** Find and terminate orphaned node processes via `Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess` + `Stop-Process -Id <PID> -Force`.
- **SPA 404 on Refresh:** Handled by [client/vercel.json](file:///d:/Capstone/client/vercel.json) rewrite `{ "source": "/(.*)", "destination": "/index.html" }`.
