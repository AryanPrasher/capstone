# CAPSTONE PROJECT COMPREHENSIVE REPORT & PRESENTATION GUIDE

**Project Title:** Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement  
**Domain / Area:** Software Engineering and Web Technologies (DD04)  
**Nature of Work:** Full-Stack Web Application & Competency Intelligence System  
**Lead Developer:** Aryan Prasher  
**Target SDGs:** Quality Education (SDG 4), Decent Work and Economic Growth (SDG 8), Partnerships for the Goals (SDG 17)  
**Current Status:** All Phases Operational (Authentication, Skill Mapping Engine, Internship Pipeline & MongoDB Atlas Architecture)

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
- **For Students:** Provides an objective, real-time assessment of how well their skills match actual industry role requirements, pinpointing exact gaps, curated learning paths, and matched corporate drives.
- **For Academia (TPOs):** Offers visibility into student readiness, campus placement pipelines, and cohort skill deficiencies.
- **For Industry Partners:** Enables companies to define role benchmarks, publish internship drives, and identify pre-screened talent filtered by compatibility scores.

---

## 2. System Architecture & Technology Stack

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT (React 19 + Vite 6)                        |
|  - Multi-Role Auth UI (Student / TPO / Recruiter)                                 |
|  - Profile Builder (Academics, CGPA, Verified Skills, Projects, Certifications)   |
|  - Skill Mapping Engine & Live Circular Progress Gauge                            |
|  - Interactive Competency Matrix & Gap Visualizer (Matched vs. Detected Gaps)     |
|  - Active Campus Internship & Placement Drive Portal                              |
|  - Modular Fallback Data & Diagnostic Evaluator Utilities                         |
+------------------------------------------+----------------------------------------+
                                           | HTTP / REST (JSON) + JWT Bearer Auth
                                           v
+-----------------------------------------------------------------------------------+
|                             SERVER (Express.js + Node.js)                         |
|  - Routes: /api/auth, /api/skills, Root API Health & Discovery                    |
|  - Controllers: AuthController (MongoDB Native), SkillController                  |
|  - Middleware: JWT Token Authenticator, Role-Based Access Controller (RBAC)       |
|  - Computation Engine: Weighted Skill Match & Gap Detection Algorithm             |
|  - Lifecycle: Connection Validation, Pooling, & Graceful Shutdown (SIGINT/SIGTERM)|
+------------------------------------------+----------------------------------------+
                                           | Mongoose ODM (Connection URI)
                                           v
+-----------------------------------------------------------------------------------+
|                          DATABASE (MongoDB Atlas / Local)                         |
|  - Database: "skillsync" (Dedicated, Isolated from other PC projects)             |
|  - Collections: Users (Multi-Role Profiles), Skills Taxonomy, Role Benchmarks     |
|  - Connection Options: MaxPoolSize (10), MinPoolSize (2), Timeout (5000ms)        |
+-----------------------------------------------------------------------------------+
```

### 2.1 Technology Stack Details
- **Frontend:**
  - **React 19 & React Router v7:** Modern component architecture, declarative client-side routing, and hooks-driven reactive state.
  - **Vite 6:** Ultra-fast bundling, Hot Module Replacement (HMR), and API proxying (`/api` -> `http://localhost:5000`).
  - **Custom Vanilla CSS (No External Bloat):** Handcrafted design tokens, fluid gradients, liquid SVG waves, and micro-animations matching corporate design standards.
- **Backend:**
  - **Node.js & Express.js:** Fast, asynchronous REST API architecture with clean root discovery endpoint.
  - **Bcrypt.js & JSON Web Tokens (JWT):** Cryptographically salted password hashing (10 rounds) and stateless 7-day bearer token authentication.
  - **Role-Based Access Control (RBAC):** Guarded endpoints enforcing authorization per role (`student`, `institution_tpo`, `industry_recruiter`).
- **Database & Resilience:**
  - **MongoDB & Mongoose ODM:** Document schemas with automatic timestamps, uniqueness validation, and indexing.
  - **Standardized Connection Link (URI):** Multi-environment URI configuration with placeholder validation and connection pooling.
  - **Graceful Lifecycle Management:** Automatic shutdown handlers on `SIGINT` / `SIGTERM` and `EADDRINUSE` port conflict protection.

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
| `cors` | `server` | `^2.8.5` | Cross-Origin Resource Sharing handling for dev & prod clients. |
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

---

### 3.2 Mathematical Formulation: Profile Completeness Index ($C$)

To incentivize students to maintain comprehensive professional profiles, the system calculates a holistic **Profile Completeness Index ($C \in [0, 100]$)**:

$$C = \min\left(100, \; \sum_{k=1}^6 c_k\right)$$

Where each component score $c_k$ is evaluated as follows:
1. **Full Name Entry ($c_1$):** $+15\%$ if $\text{trim}(\text{name}) \neq \emptyset$, else $0\%$.
2. **Academic Affiliation ($c_2$):** $+20\%$ if $\text{trim}(\text{institutionName}) \neq \emptyset \land \text{trim}(\text{degree}) \neq \emptyset$, else $0\%$.
3. **Academic Standing ($c_3$):** $+15\%$ if $\text{CGPA} > 0.0$, else $0\%$.
4. **Verified Skills Depth ($c_4$):** $+25\%$ if $|S| \ge 3$, else $0\%$.
5. **Project Portfolio ($c_5$):** $+15\%$ if $|\text{projects}| \ge 1$, else $0\%$.
6. **External Certifications ($c_6$):** $+10\%$ if $|\text{certifications}| \ge 1$, else $0\%$.

---

### 3.3 Mathematical Formulation: Campus Drive Compatibility ($O_k$)

For any active corporate drive $k$ requiring skills $Req_k$ and preferring skills $Pref_k$:
$$\text{Earned Points} = \sum_{r \in Req_k} 1.5 \cdot \mathbf{1}_{S}(r) + \sum_{p \in Pref_k} 0.8 \cdot \mathbf{1}_{S}(p)$$
$$\text{Max Points} = (|Req_k| \times 1.5) + (|Pref_k| \times 0.8)$$
$$\text{Opportunity Match } (O_k) = \min\left(100, \; \text{round}\left( \frac{\text{Earned Points}}{\text{Max Points}} \times 100 \right)\right)$$

#### Academic Eligibility Filter:
$$\text{IsEligible}_k = (\text{CGPA}_{\text{student}} \ge \text{CGPA}_{\text{cutoff}, k}) \land (\text{Batch}_{\text{student}} \in \text{Batches}_k)$$

---

## 4. Multi-Stakeholder Role Workflows

| Stakeholder Role | Key Capabilities & Features |
| :--- | :--- |
| **🎓 Student / Scholar** | • Custom registration with degree, branch, and college name<br>• Self-rate and manage verified skills across 6 technical categories<br>• Document portfolio projects with tech stacks and GitHub repository links<br>• Switch target benchmark roles to view real-time compatibility scores<br>• Inspect critical vs. recommended skill gaps<br>• Access targeted learning pathways (Coursera, DeepLearning.AI, LeetCode, etc.)<br>• Apply directly to matched campus recruitment drives filtered by CGPA cutoff |
| **🏛️ College / TPO** | • Institutional registration with college name and Placement Cell department<br>• Verification of student credentials, graduation batch, and CGPA thresholds<br>• Cohort-wide skill gap diagnostic feedback to align curriculum with industry hiring trends |
| **💼 Industry Recruiter** | • Corporate registration with company name and recruiting domain<br>• Define role competency requirements and minimum academic thresholds<br>• Receive pre-screened student candidates ranked by mathematical compatibility |

---

## 5. Comprehensive Activity & Development Log

Below is the chronological record of engineering activities and milestones completed across the project:

### Activity 1: Title & Scope Formulation
- Formalized project title: *"Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement"*.
- Identified core UN Sustainable Development Goals: SDG 4 (Quality Education), SDG 8 (Decent Work), SDG 17 (Partnerships).
- Transitioned architecture away from generic assessment templates toward a dedicated Academia-Industry portal.

### Activity 2: Multi-Role Authentication Architecture (Phase 1)
- Implemented segmented interactive role selector in [RegisterCard.jsx](file:///d:/Capstone/client/src/components/RegisterCard.jsx) supporting Students, TPOs, and Recruiters.
- Developed dynamic registration fields adapting to role requirements (Institutional affiliation, placement cell, corporate domain).
- Implemented stateless 7-day JWT authentication with Bcrypt password hashing (10 salt rounds) in [User.js](file:///d:/Capstone/server/src/models/User.js).
- Built [LogoutCard.jsx](file:///d:/Capstone/client/src/components/LogoutCard.jsx) with real-time session duration counter, avatar badge ring, and direct entry into Phase 2.

### Activity 3: Skill Mapping, Profile Builder & Diagnostic Gap Engine (Phase 2)
- Built 3-tab unified user journey in [SkillMappingPage.jsx](file:///d:/Capstone/client/src/pages/SkillMappingPage.jsx):
  1. **Make My Profile:** Interactive builder for student academic credentials, CGPA, graduation batch, bio, portfolio projects, and verified certifications.
  2. **Checked & System Suggestions:** Live circular ring gauge calculating $M\%$, side-by-side Matched Competencies vs. Detected Gaps matrix, and curated learning pathway recommendations.
  3. **Matched Internships & Placement Drives:** Live company drives with eligibility tagging (CGPA requirements, batch years, stipend/CTC packages).
- Established 34-skill taxonomy across 6 industry sectors and 4 comprehensive industry benchmarks (Full Stack MERN, AI/ML Engineer, Cloud & DevOps, Backend Systems Engineer).

### Activity 4: Dead Code Elimination & Modularity Optimization
- **CSS Dead Code Elimination:** Audited and removed 38 dead CSS selector blocks (~317 lines) from [index.css](file:///d:/Capstone/client/src/index.css), reducing the production stylesheet bundle from 37.40 kB to 33.05 kB (~12% lighter).
- **Component Modularization:** Extracted static fallback benchmarks and opportunities into a dedicated [fallbackData.js](file:///d:/Capstone/client/src/data/fallbackData.js) module, and extracted local evaluation logic into [skillEvaluator.js](file:///d:/Capstone/client/src/utils/skillEvaluator.js), reducing `SkillMappingPage.jsx` by over 280 lines.
- **AST Binding Cleanups:** Removed unreferenced bindings (`token`, `oppTotal`, `registeredCount`).
- **Template Copy Cleanup:** Replaced outdated nature template copy in [TermsModal.jsx](file:///d:/Capstone/client/src/components/TermsModal.jsx) with authentic Academia-Industry Collaboration guidelines.
- **Net Code Reduction:** Purged over 600 lines of dead, redundant, or bloated code.

### Activity 5: MongoDB Connection Standardization & MongoDB Compass Integration
- **Connection URI Link Implementation:** Standardized backend database connection onto a single reusable module in [database.js](file:///d:/Capstone/server/src/config/database.js).
- **Strict URI Validation:** Added `validateMongoUri()` checking protocol (`mongodb://` or `mongodb+srv://`) and catching unconfigured placeholder tokens (`USERNAME:PASSWORD` or `<password>`).
- **Connection Pooling & Lifecycle:** Configured `maxPoolSize (10)`, `minPoolSize (2)`, `serverSelectionTimeoutMS (5000ms)`, runtime connection event listeners, and clean shutdown hooks (`closeDatabase()`).
- **MongoDB Atlas & Compass Configuration:** Configured dedicated, isolated database **`skillsync`** on cloud Atlas cluster without interfering with existing databases on the machine. Mapped connection URI to MongoDB Compass for real-time document inspection under `skillsync -> users`.
- **Controller Consolidation:** Removed 108 lines of obsolete in-memory user map fallback code in [authController.js](file:///d:/Capstone/server/src/controllers/authController.js), consolidating authentication directly onto Mongoose.
- **Environment Documentation:** Created both [server/.env.example](file:///d:/Capstone/server/.env.example) and root [.env.example](file:///d:/Capstone/.env.example) documenting `MONGODB_URI`, `PORT`, and `JWT_SECRET`.

### Activity 6: API Discovery Endpoint & Port Collision Protection
- **Root API Discovery Handler:** Replaced unhandled 404 responses at `http://localhost:5000/` with an informative JSON discovery payload in [app.js](file:///d:/Capstone/server/src/app.js), providing service health status, active environment info, and clickable endpoint documentation (`/api/auth`, `/api/skills`, `/api/health`).
- **Port Conflict Handling (`EADDRINUSE`):** Added automated error detection in [server.js](file:///d:/Capstone/server/src/server.js) that identifies when port 5000 is occupied by an orphaned nodemon process and outputs actionable troubleshooting guidance rather than crashing abruptly.
- **Multi-Level Environment Variable Resolution:** Configured backend loader in [server.js](file:///d:/Capstone/server/src/server.js) to resolve environment variables whether the process is launched from `server/` or project root `d:\Capstone`.

### Activity 7: Production Build Verification & Clean Architecture Audit
- **Vite Production Bundling:** Executed `npm run build --workspace client` confirming error-free compilation (built in 925ms, 50 modules transformed, 33 kB CSS bundle).
- **Node.js Abstract Syntax Verification:** Executed `node --check` across all server modules ([app.js](file:///d:/Capstone/server/src/app.js), [server.js](file:///d:/Capstone/server/src/server.js), [database.js](file:///d:/Capstone/server/src/config/database.js), [authController.js](file:///d:/Capstone/server/src/controllers/authController.js), [skillController.js](file:///d:/Capstone/server/src/controllers/skillController.js)) with 0 syntax errors.
- **AST Unreferenced Binding Scan:** Conducted an AST audit verifying 0 unintended dead bindings or abandoned scope variables.

### Activity 8: Multi-Collection MongoDB Expansion, Desktop Home Page & Role Workspaces (Phases 3 & 4)
- **4-Collection MongoDB Architecture:** Expanded Atlas `skillsync` database from 1 table (`users`) to 4 interconnected collections: [User.js](file:///d:/Capstone/server/src/models/User.js) (`users`), [Benchmark.js](file:///d:/Capstone/server/src/models/Benchmark.js) (`benchmarks`), [Opportunity.js](file:///d:/Capstone/server/src/models/Opportunity.js) (`opportunities`), and [Application.js](file:///d:/Capstone/server/src/models/Application.js) (`applications`), with automatic startup seeding in [seedDatabase.js](file:///d:/Capstone/server/src/config/seedDatabase.js).
- **Dedicated Landing / Home Page (`/`):** Built [HomePage.jsx](file:///d:/Capstone/client/src/pages/HomePage.jsx) with wide desktop proportions (`1360px` max-width), live MongoDB telemetry counts (`/api/portal/stats`), stakeholder pillars, industry benchmarks, and campus drive previews.
- **Desktop Layout, Compact Signup & Footer Spacing Fix:** Expanded [RegisterCard.jsx](file:///d:/Capstone/client/src/components/RegisterCard.jsx) into a 2-column compact desktop card fitting cleanly without scrolling, and converted `.ambient-blob` / `.ambient-grid-overlay` in [index.css](file:///d:/Capstone/client/src/index.css) to `position: fixed` to eliminate empty scroll space below `.portal-footer`.
- **College TPO & Recruiter ATS Dashboards:** Implemented [portalController.js](file:///d:/Capstone/server/src/controllers/portalController.js), [portalRoutes.js](file:///d:/Capstone/server/src/routes/portalRoutes.js), [TpoDashboardPage.jsx](file:///d:/Capstone/client/src/pages/TpoDashboardPage.jsx) (cohort analytics, batch skill-gap radar, student verification toggle), and [RecruiterDashboardPage.jsx](file:///d:/Capstone/client/src/pages/RecruiterDashboardPage.jsx) (publish new drives, manage ranked applicant statuses).
- **Enhanced Student Capabilities:** Added Resume Text Skill Auto-Extractor, 4-Track Readiness Comparator bars, printable readiness reports, and persistent MongoDB drive applications in [SkillMappingPage.jsx](file:///d:/Capstone/client/src/pages/SkillMappingPage.jsx).

---

## 6. How to Run, Demonstrate, and Present This Project

### 6.1 Running the Project Locally

```powershell
# In the project root (d:\Capstone):
# Run both Frontend (Port 5173) and Backend (Port 5000) simultaneously:
npm run dev
```

- **Frontend Application:** [http://localhost:5173/](http://localhost:5173/)
- **Backend API Discovery:** [http://localhost:5000/](http://localhost:5000/)
- **Backend Health Check:** [http://localhost:5000/api/health](http://localhost:5000/api/health)

### 6.2 Step-by-Step Live Demo Presentation Script

When presenting to evaluators, professors, or an examination committee, follow this seamless script:

1. **Step 1: Introduction (The Problem Statement)**
   > *"Good morning/afternoon. Today I am presenting our Capstone Project: **Portal for Academia-Industry Collaboration for Skill Mapping, Internships and Placement**. The central challenge we are solving is the fragmented engagement between colleges and companies, which causes a major mismatch between student skillsets and real-world hiring criteria."*

2. **Step 2: Show the Portal Authentication & Multi-Role Architecture**
   - Open `http://localhost:5173/login`.
   - Point out the clean corporate UI, free of mock demo buttons or clutter.
   - Click **"Sign Up ->"** to navigate to `/register`.
   - **Demonstrate Role Selection:**
     - Click **🎓 Student** -> Notice degree, branch, and college fields.
     - Click **🏛️ College / TPO** -> Notice institutional name and Placement Cell fields.
     - Click **💼 Recruiter** -> Notice company name and talent domain fields.
   - Register a new user or log in with credentials.
   - Show the **Session Card** with active session duration counter, encrypted status tag, and user avatar.

3. **Step 3: Step 1 of Portal — "Make My Profile by My Own"**
   - Navigate to `/skills`. Show Tab 1:
   - Highlight the verified academic credentials, CGPA tracking, graduation batch, and portfolio projects with GitHub links.
   - Upgrade a skill proficiency (e.g. `React.js` to `Advanced`) or add a new skill with auto-complete taxonomy.

4. **Step 4: Step 2 of Portal — "Checked & System Suggestions"**
   - Switch to Tab 2:
   - Point out the **Live Circular Score Ring**:
     > *"Here the system takes the student's profile and executes our mathematical competency matching algorithm in real-time."*
   - Show the **Two-Column Matrix**:
     - **Matched Competencies** (with percentage contributions).
     - **Detected Skill Gaps** (categorized into Critical vs. Recommended).
   - Point out the bottom **Curated Learning Pathways** providing targeted resources to bridge gaps.

5. **Step 5: Step 3 of Portal — "Matched Internships & Placement Drives"**
   - Switch to Tab 3:
   - Highlight campus drives from Razorpay, NeuralBytes AI, CloudScale, and FinVantage.
   - Point out how each drive displays the student's compatibility score and academic eligibility status (e.g., *CGPA Threshold Passed*).

6. **Step 6: Show MongoDB Compass Live Synchronization**
   - Switch to **MongoDB Compass**.
   - Show the dedicated **`skillsync`** database and open the **`users`** collection.
   - Demonstrate that the registered account, hashed password, and profile metadata are stored securely in MongoDB Atlas.

---

## 7. Viva Defense & Examiner FAQ Guide

### Q1: How does this project differ from LinkedIn, Unstop, or conventional job boards?
**Answer:**  
*"Conventional portals operate primarily as bulletin boards for resumes with keyword matching. They do not involve academic institutions and provide no structured diagnostic feedback to students. Our portal bridges academia and industry by:*
1. *Integrating TPOs directly into the verification loop.*
2. *Translating industry job requirements into concrete skill benchmarks.*
3. *Providing students with an objective mathematical gap analysis and targeted learning pathways before they apply."*

### Q2: How is the skill match percentage calculated? Is it just keyword matching?
**Answer:**  
*"No, it is a weighted mathematical algorithm. Each required skill has an industry weight (1 to 3) and a minimum proficiency threshold (Beginner to Expert). The system calculates the ratio of the student's current proficiency to the required proficiency ($PR_j$), applies the weight, and sums the total points against the maximum possible score. This ensures that having a skill at Beginner level does not give full points if the role requires Advanced mastery."*

### Q3: How is database connectivity handled across different environments?
**Answer:**  
*"Database connectivity uses a standardized `MONGODB_URI` connection link parsed by Mongoose. The connection module validates URI protocols, guards against unconfigured placeholders, manages connection pools (`maxPoolSize`, `minPoolSize`), and attaches graceful process termination hooks for `SIGINT` and `SIGTERM`. It supports both local MongoDB Community instances and MongoDB Atlas Cloud clusters seamlessly."*

### Q4: How are passwords stored and authenticated?
**Answer:**  
*"Passwords are never stored in plaintext. In the backend, Mongoose pre-save hooks hash passwords using `bcryptjs` with 10 salt rounds. Authentication uses stateless JSON Web Tokens (JWT) signed with a secure secret key and set with a 7-day expiration. Role-Based Access Control middleware validates the token on protected routes."*

---

## 8. Repository File Directory Structure

```
d:\Capstone/
├── CAPSTONE_PROJECT_REPORT.md       <-- Comprehensive Project Master Encyclopedia & Guide
├── README.md                         <-- Setup & quickstart guide
├── .env                              <-- Root environment variables
├── .env.example                      <-- Root environment template
├── package.json                      <-- Monorepo workspace configuration
├── client/                           <-- React 19 Frontend
│   ├── .env                          <-- Frontend environment
│   ├── .env.example                  <-- Frontend environment template
│   ├── index.html                    <-- HTML entry with Google Web Fonts
│   ├── vite.config.js                <-- Vite proxy configuration (/api -> localhost:5000)
│   ├── vercel.json                   <-- Deployment routing rules
│   └── src/
│       ├── App.jsx                   <-- Application route registry
│       ├── index.css                 <-- Design tokens & cleaned stylesheet
│       ├── main.jsx                  <-- React root mount
│       ├── context/
│       │   └── AuthContext.jsx       <-- Authentication context & session store
│       ├── data/
│       │   └── fallbackData.js       <-- Modular fallback benchmarks & opportunities
│       ├── utils/
│       │   └── skillEvaluator.js     <-- Reusable client-side diagnostic evaluator
│       ├── components/
│       │   ├── LoginCard.jsx         <-- Liquid wave login interface
│       │   ├── RegisterCard.jsx      <-- Multi-role registration with segmented selectors
│       │   ├── LogoutCard.jsx        <-- Session profile card with direct engine CTA
│       │   └── TermsModal.jsx        <-- Academia-Industry terms & guidelines modal
│       └── pages/
│           ├── AuthPage.jsx          <-- Header, toast alerts, & auth card stage
│           └── SkillMappingPage.jsx  <-- Profile builder, diagnostic engine & drives
└── server/                           <-- Express REST API Backend
    ├── .env                          <-- Backend environment configuration
    ├── .env.example                  <-- Documented URI and pool configuration example
    ├── package.json                  <-- Server dependencies & scripts
    └── src/
        ├── app.js                    <-- Express app setup, CORS, discovery & route registry
        ├── server.js                 <-- Server entry point with lifecycle & port conflict guards
        ├── config/
        │   └── database.js           <-- MongoDB URI validator, connection pool & lifecycle
        ├── data/
        │   ├── skillData.js          <-- 34 standardized skills & 4 role benchmarks
        │   └── internshipData.js     <-- Industry partner drives & placement opportunities
        ├── models/
        │   └── User.js               <-- Mongoose user model with role enum, skills & affiliations
        ├── middleware/
        │   └── auth.js               <-- JWT verification & role authorization middleware
        ├── controllers/
        │   ├── authController.js     <-- Consolidated MongoDB registration, login & session
        │   └── skillController.js    <-- Skill mapping engine, gap analysis & profile sync
        └── routes/
            ├── authRoutes.js         <-- /api/auth routes
            └── skillRoutes.js        <-- /api/skills routes (benchmarks, taxonomy, drives)
```

---

## 9. Complete Database Schema & Data Model Reference

All persistent records are modeled using Mongoose under the **`skillsync`** database. Below is the complete specification of the `User` document model in [server/src/models/User.js](file:///d:/Capstone/server/src/models/User.js):

### 9.1 User Schema Fields & Types

| Field Name | Data Type | Validation & Constraints | Default Value | Description / Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `name` | `String` | Required, trimmed | None | User's legal full name. |
| `email` | `String` | Required, unique, lowercase, regex-checked | None | Primary communication and login identifier. |
| `username` | `String` | Required, unique, lowercase, minlength: 3 | None | Unique system username. |
| `password` | `String` | Required, minlength: 6, pre-save hashed | None | Salted bcrypt hash (10 salt rounds). Never plaintext. |
| `role` | `String` | Enum: `['student', 'institution_tpo', 'industry_recruiter', 'admin']` | `'student'` | Access role governing permissions. |
| `institutionName` | `String` | Trimmed | `''` | College / University name (e.g. Apex Institute of Technology). |
| `organizationName`| `String` | Trimmed | `''` | Company name (for `industry_recruiter`). |
| `department` | `String` | Trimmed | `''` | Academic department or corporate hiring division. |
| `avatarSeed` | `String` | Optional string | `''` | Seed for generating user avatar visuals. |
| `degree` | `String` | Trimmed | `'B.Tech Computer Science & Engineering'` | Academic degree being pursued. |
| `cgpa` | `Number` | Min: 0, Max: 10 | `8.4` | Academic cumulative grade point average for eligibility checks. |
| `graduationYear` | `Number` | Integer | `2026` | Passing-out batch year. |
| `studentId` | `String` | Trimmed | `''` | College roll number / student registration ID. |
| `bio` | `String` | Trimmed | `''` | Professional summary and career statement. |
| `githubUrl` | `String` | Trimmed | `''` | Public GitHub profile URL. |
| `linkedinUrl` | `String` | Trimmed | `''` | Public LinkedIn profile URL. |
| `portfolioUrl` | `String` | Trimmed | `''` | Personal portfolio or deployment website. |
| `targetRole` | `String` | Trimmed, benchmark ID | `'fullstack_mern'` | Selected target benchmark ID for gap evaluation. |
| `skills` | `[SkillSubSchema]` | Array of subdocuments | See 9.2 below | Verified acquired skills with category and proficiency. |
| `projects` | `[ProjectSubSchema]`| Array of subdocuments | See 9.2 below | Portfolio projects with tech stacks and repository links. |
| `certifications` | `[CertSubSchema]` | Array of subdocuments | See 9.2 below | External certificates with credential verification URLs. |
| `timestamps` | `Boolean` | Managed automatically | `createdAt`, `updatedAt` | Auto-generated ISO 8601 timestamps. |

### 9.2 Nested Subdocument Schemas

#### A. Skill Subdocument (`skills`)
```javascript
{
  name: { type: String, trim: true, required: true },
  proficiency: { 
    type: String, 
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], 
    default: 'Intermediate' 
  },
  category: { type: String, default: 'Technical' }
}
```

#### B. Project Subdocument (`projects`)
```javascript
{
  title: { type: String, trim: true, required: true },
  description: { type: String, trim: true },
  techStack: [{ type: String, trim: true }],
  githubUrl: { type: String, trim: true },
  liveUrl: { type: String, trim: true }
}
```

#### C. Certification Subdocument (`certifications`)
```javascript
{
  name: { type: String, trim: true, required: true },
  issuer: { type: String, trim: true },
  issueYear: { type: String, trim: true },
  credentialUrl: { type: String, trim: true }
}
```

### 9.3 Cryptographic Pre-Save & Methods
- **`userSchema.pre('save', ...)`**: Checks `this.isModified('password')`. If modified, runs `bcrypt.genSalt(10)` and replaces `this.password` with `bcrypt.hash()`.
- **`userSchema.methods.comparePassword(candidatePassword)`**: Uses `bcrypt.compare()` for constant-time hash verification.
- **Index Definitions**: Unique indexes on `email` and `username`.

---

## 10. Complete REST API Contract Reference

The server exposes clean REST endpoints adhering to standard HTTP verbs and status codes:

```
Base URL: http://localhost:5000/
Discovery: GET / -> JSON Service Status & Route Map
Health:    GET /api/health -> { status: "UP", mongodb: "connected" }
```

### 10.1 Authentication Routes (`/api/auth`)

| Endpoint | Method | Auth Required | Request Payload | Response Data |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | None | `{ name, email, username, password, role, institutionName, department }` | `201 Created`: `{ success: true, message, token, user }`<br>`400 Bad Request`: Field validation error<br>`409 Conflict`: Username or email already registered |
| `/api/auth/login` | `POST` | None | `{ identifier, password }` *(identifier accepts email or username)* | `200 OK`: `{ success: true, message, token, user }`<br>`401 Unauthorized`: Invalid credentials |
| `/api/auth/me` | `GET` | Bearer JWT | None (Pass `Authorization: Bearer <token>`) | `200 OK`: `{ success: true, user }`<br>`401 Unauthorized`: Missing/invalid token |

### 10.2 Skill Mapping & Gap Analysis Routes (`/api/skills`)

| Endpoint | Method | Auth Required | Request Payload | Response Data |
| :--- | :--- | :--- | :--- | :--- |
| `/api/skills/taxonomy` | `GET` | None | None | `200 OK`: `{ success: true, categories: [...], skills: [...] }` (34 standardized skills across 8 categories). |
| `/api/skills/benchmarks` | `GET` | None | None | `200 OK`: `{ success: true, benchmarks: [...] }` (4 benchmark roles with required skills, weights, and course links). |
| `/api/skills/opportunities`| `GET` | None | None | `200 OK`: `{ success: true, opportunities: [...] }` (5 verified partner drives with eligibility criteria). |
| `/api/skills/analyze` | `POST` | None | `{ skills: [...], targetRoleId: "fullstack_mern" }` | `200 OK`: `{ success: true, analysis: { matchScore, readinessLevel, matchedSkills, missingSkills, recommendations } }` |
| `/api/skills/check-and-suggest`| `POST` | None | Full Student Profile Object | `200 OK`: `{ success: true, audit: { completeness, skillAnalysis, matchedOpportunities, suggestions, hiringReadinessIndex } }` |
| `/api/skills/my-profile` | `GET` | Bearer JWT | None (Reads user from JWT ID) | `200 OK`: `{ success: true, profile, audit }` |
| `/api/skills/my-profile` | `PUT` | Bearer JWT | Updated Profile Object (`degree`, `cgpa`, `skills`, `projects`, etc.) | `200 OK`: `{ success: true, message, profile, audit }` |

---

## 11. Taxonomy & Benchmark Data Dictionary

### 11.1 Standardized Skill Categories & Catalog (34 Skills)

1. **Frontend Development:**
   - `react` (React.js, High), `javascript` (JavaScript ES6+, High), `typescript` (TypeScript, High), `html_css` (HTML5 & CSS3, Core), `tailwind` (Tailwind CSS, Medium), `nextjs` (Next.js, High), `vue` (Vue.js, Medium).
2. **Backend & APIs:**
   - `nodejs` (Node.js, High), `express` (Express.js, High), `python` (Python, High), `java` (Java & Spring Boot, High), `rest_api` (RESTful API Design, High), `graphql` (GraphQL, Medium), `django` (Django / FastAPI, Medium).
3. **Databases & Storage:**
   - `mongodb` (MongoDB NoSQL, High), `postgresql` (PostgreSQL SQL, High), `mysql` (MySQL, Core), `redis` (Redis Caching, Medium).
4. **Cloud & DevOps:**
   - `docker` (Docker & Containerization, High), `kubernetes` (Kubernetes, High), `aws` (AWS Cloud Services, High), `cicd` (CI/CD Pipelines & GitHub Actions, High), `linux` (Linux System Administration, Core).
5. **Data Science & AI/ML:**
   - `machine_learning` (Machine Learning Fundamentals, High), `deep_learning` (Deep Learning & Neural Networks, High), `nlp` (Natural Language Processing, High), `data_analysis` (Pandas & NumPy Data Analysis, High), `data_viz` (Data Visualization, Medium).
6. **Core Computer Science & Soft Skills:**
   - `dsa` (Data Structures & Algorithms, Core), `dbms` (Database Management Systems, Core), `os_networking` (OS & Computer Networks, Core), `system_design` (System Design & Architecture, High), `agile_scrum` (Agile & Scrum, Medium), `git_github` (Git & Version Control, Core).

### 11.2 The 4 Benchmark Role Specifications

```
1. fullstack_mern ("Full Stack MERN Developer")
   - Average Stipend: ₹35,000 - ₹60,000 / mo | Average CTC: ₹8 - 16 LPA
   - Mandatory Core: react (W:3, Int), javascript (W:3, Adv), nodejs (W:3, Int), express (W:2, Int), mongodb (W:2, Int), rest_api (W:2, Int), git_github (W:2, Int)
   - Preferred: dsa (W:2, Int), docker (W:1, Beg), typescript (W:1, Beg)

2. ai_ml_engineer ("AI / Machine Learning Engineer")
   - Average Stipend: ₹40,000 - ₹75,000 / mo | Average CTC: ₹10 - 22 LPA
   - Mandatory Core: python (W:3, Adv), machine_learning (W:3, Int), data_analysis (W:3, Int), deep_learning (W:2, Int), dsa (W:2, Int)
   - Preferred: nlp (W:2, Beg), git_github (W:1, Int), rest_api (W:1, Beg)

3. cloud_devops ("Cloud & DevOps Engineer")
   - Average Stipend: ₹35,000 - ₹65,000 / mo | Average CTC: ₹9 - 18 LPA
   - Mandatory Core: linux (W:3, Int), docker (W:3, Int), aws (W:3, Int), cicd (W:3, Int), git_github (W:2, Int), os_networking (W:2, Int)
   - Preferred: kubernetes (W:2, Beg), python (W:2, Int)

4. backend_engineer ("Backend Systems Engineer")
   - Average Stipend: ₹35,000 - ₹60,000 / mo | Average CTC: ₹8 - 17 LPA
   - Mandatory Core: nodejs (W:3, Adv), postgresql (W:3, Int), rest_api (W:3, Adv), dsa (W:3, Adv), express (W:2, Int), system_design (W:2, Int)
   - Preferred: redis (W:2, Beg), docker (W:2, Int), dbms (W:2, Int)
```

### 11.3 Active Campus Drives & Partner Opportunities

1. **Razorpay Financial Cloud** (`opp_fullstack_razorpay`):
   - Role: Full Stack Engineering Intern | 6 Months + PPO | ₹45,000/mo | ₹14-18 LPA
   - Criteria: Min CGPA 7.5, Batches: 2025, 2026, 2027 | Target: `fullstack_mern`
2. **NeuralBytes AI Labs** (`opp_aiml_zomato`):
   - Role: Machine Learning / AI Associate Intern | Summer Research | ₹50,000/mo | ₹16-22 LPA
   - Criteria: Min CGPA 8.0, Batches: 2025, 2026 | Target: `ai_ml_engineer`
3. **CloudScale Infrastructure Solutions** (`opp_devops_cloudscale`):
   - Role: Cloud DevOps & SRE Intern | ₹40,000/mo | ₹12-16 LPA
   - Criteria: Min CGPA 7.0, Batches: 2025, 2026 | Target: `cloud_devops`
4. **FinVantage Systems** (`opp_backend_cred`):
   - Role: Backend Systems Engineer - Campus Placement | ₹55,000/mo | ₹15-20 LPA
   - Criteria: Min CGPA 7.5, Batches: 2025, 2026 | Target: `backend_engineer`
5. **HyperCart Digital** (`opp_frontend_swiggy`):
   - Role: Frontend Experience Developer Intern | ₹35,000/mo | ₹10-14 LPA
   - Criteria: Min CGPA 6.8, Batches: 2025, 2026, 2027 | Target: `fullstack_mern`

---

## 12. Frontend State Architecture, Components & Design Tokens

### 12.1 State Flow Diagram
```
[Browser / User]
       │
       ▼
[AuthProvider (AuthContext.jsx)]
  ├── token: localStorage.getItem('skillsync_auth_token')
  ├── currentUser: localStorage.getItem('skillsync_auth_session')
  └── users: localStorage.getItem('skillsync_auth_users') (In-memory fallback)
       │
       ├────► Route: /login or /register (AuthPage.jsx)
       │        ├── LoginCard.jsx -> POST /api/auth/login
       │        └── RegisterCard.jsx -> POST /api/auth/register
       │
       └────► Route: /skills (SkillMappingPage.jsx)
                ├── Tab 1: "Make My Profile by My Own"
                │     ├── Direct editing: CGPA, Degree, Bio, Social links
                │     ├── Skills Manager: Add skill, modify proficiency (1-4)
                │     ├── Portfolio Projects: Add title, stack, GitHub repo link
                │     └── Verified Certifications: Add title, issuer, verify URL
                │
                ├── Tab 2: "Checked & System Suggestions"
                │     ├── Dispatches POST /api/skills/check-and-suggest
                │     │   (If offline -> falls back to evaluateProfileLocally())
                │     ├── Circular SVG Progress Gauge renders Match Score M%
                │     ├── Dynamic Matrix: Matched vs Critical / Recommended Gaps
                │     └── Curated Learning Pathways (Coursera, LeetCode, KodeKloud)
                │
                └── Tab 3: "Matched Internships & Placement Drives"
                      ├── Renders 5 partner company opportunities
                      ├── Calculates Opportunity Match % & Academic Eligibility
                      └── Tags: "High Compatibility & Eligible", "CGPA Cutoff Unmet"
```

### 12.2 Component-by-Component Registry
- **[AuthPage.jsx](file:///d:/Capstone/client/src/pages/AuthPage.jsx):** Main authentication shell. Houses the glowing ambient backdrop, top navigation bar, status indicators, and toast alert container.
- **[LoginCard.jsx](file:///d:/Capstone/client/src/components/LoginCard.jsx):** Liquid wave corporate login card with username/password validation, credential persistence, and password visibility toggle.
- **[RegisterCard.jsx](file:///d:/Capstone/client/src/components/RegisterCard.jsx):** Multi-role registration form featuring segmented role tabs (`Student`, `College TPO`, `Industry Recruiter`), dynamic field rendering, and Terms Modal trigger.
- **[LogoutCard.jsx](file:///d:/Capstone/client/src/components/LogoutCard.jsx):** Profile summary card with active session duration counter, user avatar ring, verified role badge, and direct transition to the Skill Mapping Engine.
- **[TermsModal.jsx](file:///d:/Capstone/client/src/components/TermsModal.jsx):** Modal overlay containing the formal Academia-Industry Code of Conduct, academic data privacy clauses, and placement guidelines.
- **[SkillMappingPage.jsx](file:///d:/Capstone/client/src/pages/SkillMappingPage.jsx):** Core application page managing profile state, tab transitions, benchmark selection, circular score rendering, and interactive modal dialogs for adding custom skills, projects, and certifications.

### 12.3 CSS Design System & Token Catalog
The design is built completely in custom CSS ([client/src/index.css](file:///d:/Capstone/client/src/index.css)) without bulky third-party UI libraries:
- **Color Tokens:**
  - Background Dark: `#0b0f19` (Deep Obsidian)
  - Card Glass Surface: `rgba(17, 24, 39, 0.75)` with `backdrop-filter: blur(16px)`
  - Primary Accent: `#6366f1` (Indigo Gradient)
  - Success / Ready: `#10b981` (Emerald Green)
  - Warning / Developing: `#f59e0b` (Amber Gold)
  - Danger / Gap: `#ef4444` (Coral Red)
- **Fluid Animation Keyframes:**
  - `@keyframes waveFlow`: Liquid SVG gradient oscillation behind cards.
  - `@keyframes floatBlob`: Slow ambient background drift for glowing blobs.
  - `@keyframes pulseGlow`: Subtle breathing glow on active circular match gauges.

---

## 13. Future Engineering Roadmap (Phases 3, 4, 5, & 6)

When continuing future development on this project, follow this structured execution plan:

### 13.1 Phase 3: College / TPO Institutional Portal
- [ ] **TPO Cohort Analytics Dashboard:** Build an administrative dashboard for Training and Placement Officers (`role: 'institution_tpo'`) showing:
  - Aggregate college placement readiness percentage ($M_{\text{avg}}$).
  - Common skill deficiencies across the entire student batch (e.g. *"72% of 2026 CSE students lack Docker & Cloud fundamentals"*).
- [ ] **Student Credential Verification Workflow:** Enable TPOs to review and digitally verify student CGPA, uploaded marksheets, and certifications before students apply to Tier-1 campus drives.
- [ ] **Exportable Placement Reports:** One-click CSV and PDF export of eligible students filtered by CGPA cutoff and technical benchmark score.

### 13.2 Phase 4: Industry Recruiter Portal & ATS Pipeline
- [ ] **Custom Drive Creator:** Build an interface allowing registered recruiters (`role: 'industry_recruiter'`) to:
  - Define custom recruitment benchmarks (select required skills from taxonomy, set weights, and set mandatory flags).
  - Specify minimum CGPA, eligible graduation batches, stipend, and CTC packages.
- [ ] **Applicant Tracking System (ATS):**
  - Live candidate application pipeline (Status: *Applied -> Shortlisted -> Technical Assessment -> Interview Scheduled -> Offered*).
  - Candidate ranking table automatically sorted by mathematical compatibility score ($M\%$).
- [ ] **One-Click Application:** Enable students to submit their verified profile directly to campus drives from Tab 3.

### 13.3 Phase 5: AI-Powered Resume Parsing & Assessment Engine
- [ ] **Resume PDF Parser (OCR / LLM Integration):**
  - Implement file upload (`/api/skills/upload-resume`) using `multer`.
  - Extract text and use Gemini / NLP to automatically identify skills, projects, and CGPA, auto-populating Tab 1.
- [ ] **Automated Skill Verification Assessments:**
  - Micro-quizzes (5 algorithmic or conceptual questions per skill) to objectively verify self-rated proficiencies (`Beginner` -> `Intermediate` -> `Advanced`).
- [ ] **Automated Email Notifications (Nodemailer):**
  - Automated transactional alerts for new drive matches, status changes, and application deadlines.

### 13.4 Phase 6: Real-Time WebSockets & Enterprise Infrastructure
- [ ] **Socket.io Integration:** Real-time application status updates and live notification pings.
- [ ] **Automated End-to-End Test Suite:** Vitest for React components and Supertest + Jest for backend Express API route testing.
- [ ] **Dockerization:** `Dockerfile` and `docker-compose.yml` defining multi-stage builds for client, server, and local MongoDB container.

---

## 14. Environment Configuration & Security Guide

### 14.1 Environment Variables Matrix

| Variable | Scope | Required | Sample / Default Value | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `PORT` | Backend | Optional | `5000` | Local Express HTTP port. |
| `MONGODB_URI` | Backend | **Required** | `mongodb+srv://user:pass@cluster0.xxx.mongodb.net/skillsync` | MongoDB connection URI with pool parameters. |
| `JWT_SECRET` | Backend | **Required** | `capstone-super-secret-key-2026` | Secret key used for signing and verifying JWT tokens. |
| `JWT_EXPIRES_IN` | Backend | Optional | `7d` | Token lifetime (7 days). |
| `VITE_API_URL` | Frontend | Optional | `http://localhost:5000` | Base URL if running client decoupled from Vite proxy. |

### 14.2 Security Checklist
1. **Never Hardcode Credentials:** Secrets are loaded exclusively from `.env` (validated against placeholders by `database.js`).
2. **Password Salting:** Always hashed using 10 bcrypt salt rounds before persistence.
3. **RBAC Guarding:** Protected endpoints enforce `authenticateToken` followed by `authorizeRoles('student', ...)`.
4. **CORS Whitelisting:** Configured in `app.js` with credentials support.
5. **Port Collision Protection:** `server.js` listens for `EADDRINUSE` and exits gracefully with diagnostic instructions.

---

## 15. Troubleshooting & Developer Runbook

### 15.1 Port 5000 Already In Use (`EADDRINUSE`)
- **Symptom:** Backend crashes with `Port 5000 is already in use by another process`.
- **Cause:** A previous orphaned node or nodemon process was not terminated cleanly.
- **Resolution:**
  ```powershell
  # Find PID occupying port 5000
  Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess
  # Terminate process (replace <PID> with number)
  Stop-Process -Id <PID> -Force
  ```

### 15.2 MongoDB Connection Timeout
- **Symptom:** `MongoServerSelectionError: connection timed out`.
- **Cause:** Missing internet connection, or client IP is not whitelisted on MongoDB Atlas Network Access.
- **Resolution:**
  1. Open [MongoDB Atlas](https://cloud.mongodb.com/).
  2. Navigate to **Network Access** -> Click **Add IP Address** -> Select **Allow Access from Anywhere (0.0.0.0/0)** for development.

### 15.3 Frontend Route 404 on Page Refresh
- **Symptom:** Refreshing `/skills` directly in browser returns 404 in production deployment.
- **Cause:** Client-side routing requires server URL rewriting to `index.html`.
- **Resolution:**
  - For Vercel: Already configured in [client/vercel.json](file:///d:/Capstone/client/vercel.json) with rewrite rule `{ "source": "/(.*)", "destination": "/index.html" }`.
  - For local development: Vite automatically handles Single-Page Application (SPA) fallback.

---

## 9. Complete Database Schema & Data Model Reference

All persistent records are modeled using Mongoose under the **`skillsync`** database. Below is the complete specification of the `User` document model in [server/src/models/User.js](file:///d:/Capstone/server/src/models/User.js):

### 9.1 User Schema Fields & Types

| Field Name | Data Type | Validation & Constraints | Default Value | Description / Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `name` | `String` | Required, trimmed | None | User's legal full name. |
| `email` | `String` | Required, unique, lowercase, regex-checked | None | Primary communication and login identifier. |
| `username` | `String` | Required, unique, lowercase, minlength: 3 | None | Unique system username. |
| `password` | `String` | Required, minlength: 6, pre-save hashed | None | Salted bcrypt hash (10 salt rounds). Never plaintext. |
| `role` | `String` | Enum: `['student', 'institution_tpo', 'industry_recruiter', 'admin']` | `'student'` | Access role governing permissions. |
| `institutionName` | `String` | Trimmed | `''` | College / University name (e.g. Apex Institute of Technology). |
| `organizationName`| `String` | Trimmed | `''` | Company name (for `industry_recruiter`). |
| `department` | `String` | Trimmed | `''` | Academic department or corporate hiring division. |
| `avatarSeed` | `String` | Optional string | `''` | Seed for generating user avatar visuals. |
| `degree` | `String` | Trimmed | `'B.Tech Computer Science & Engineering'` | Academic degree being pursued. |
| `cgpa` | `Number` | Min: 0, Max: 10 | `8.4` | Academic cumulative grade point average for eligibility checks. |
| `graduationYear` | `Number` | Integer | `2026` | Passing-out batch year. |
| `studentId` | `String` | Trimmed | `''` | College roll number / student registration ID. |
| `bio` | `String` | Trimmed | `''` | Professional summary and career statement. |
| `githubUrl` | `String` | Trimmed | `''` | Public GitHub profile URL. |
| `linkedinUrl` | `String` | Trimmed | `''` | Public LinkedIn profile URL. |
| `portfolioUrl` | `String` | Trimmed | `''` | Personal portfolio or deployment website. |
| `targetRole` | `String` | Trimmed, benchmark ID | `'fullstack_mern'` | Selected target benchmark ID for gap evaluation. |
| `skills` | `[SkillSubSchema]` | Array of subdocuments | See 9.2 below | Verified acquired skills with category and proficiency. |
| `projects` | `[ProjectSubSchema]`| Array of subdocuments | See 9.2 below | Portfolio projects with tech stacks and repository links. |
| `certifications` | `[CertSubSchema]` | Array of subdocuments | See 9.2 below | External certificates with credential verification URLs. |
| `timestamps` | `Boolean` | Managed automatically | `createdAt`, `updatedAt` | Auto-generated ISO 8601 timestamps. |

### 9.2 Nested Subdocument Schemas

#### A. Skill Subdocument (`skills`)
```javascript
{
  name: { type: String, trim: true, required: true },
  proficiency: { 
    type: String, 
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], 
    default: 'Intermediate' 
  },
  category: { type: String, default: 'Technical' }
}
```

#### B. Project Subdocument (`projects`)
```javascript
{
  title: { type: String, trim: true, required: true },
  description: { type: String, trim: true },
  techStack: [{ type: String, trim: true }],
  githubUrl: { type: String, trim: true },
  liveUrl: { type: String, trim: true }
}
```

#### C. Certification Subdocument (`certifications`)
```javascript
{
  name: { type: String, trim: true, required: true },
  issuer: { type: String, trim: true },
  issueYear: { type: String, trim: true },
  credentialUrl: { type: String, trim: true }
}
```

### 9.3 Cryptographic Pre-Save & Methods
- **`userSchema.pre('save', ...)`**: Checks `this.isModified('password')`. If modified, runs `bcrypt.genSalt(10)` and replaces `this.password` with `bcrypt.hash()`.
- **`userSchema.methods.comparePassword(candidatePassword)`**: Uses `bcrypt.compare()` for constant-time hash verification.
- **Index Definitions**: Unique indexes on `email` and `username`.

---

## 10. Complete REST API Contract Reference

The server exposes clean REST endpoints adhering to standard HTTP verbs and status codes:

```
Base URL: http://localhost:5000/
Discovery: GET / -> JSON Service Status & Route Map
Health:    GET /api/health -> { status: "UP", mongodb: "connected" }
```

### 10.1 Authentication Routes (`/api/auth`)

| Endpoint | Method | Auth Required | Request Payload | Response Data |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | None | `{ name, email, username, password, role, institutionName, department }` | `201 Created`: `{ success: true, message, token, user }`<br>`400 Bad Request`: Field validation error<br>`409 Conflict`: Username or email already registered |
| `/api/auth/login` | `POST` | None | `{ identifier, password }` *(identifier accepts email or username)* | `200 OK`: `{ success: true, message, token, user }`<br>`401 Unauthorized`: Invalid credentials |
| `/api/auth/me` | `GET` | Bearer JWT | None (Pass `Authorization: Bearer <token>`) | `200 OK`: `{ success: true, user }`<br>`401 Unauthorized`: Missing/invalid token |

### 10.2 Skill Mapping & Gap Analysis Routes (`/api/skills`)

| Endpoint | Method | Auth Required | Request Payload | Response Data |
| :--- | :--- | :--- | :--- | :--- |
| `/api/skills/taxonomy` | `GET` | None | None | `200 OK`: `{ success: true, categories: [...], skills: [...] }` (34 standardized skills across 8 categories). |
| `/api/skills/benchmarks` | `GET` | None | None | `200 OK`: `{ success: true, benchmarks: [...] }` (4 benchmark roles with required skills, weights, and course links). |
| `/api/skills/opportunities`| `GET` | None | None | `200 OK`: `{ success: true, opportunities: [...] }` (5 verified partner drives with eligibility criteria). |
| `/api/skills/analyze` | `POST` | None | `{ skills: [...], targetRoleId: "fullstack_mern" }` | `200 OK`: `{ success: true, analysis: { matchScore, readinessLevel, matchedSkills, missingSkills, recommendations } }` |
| `/api/skills/check-and-suggest`| `POST` | None | Full Student Profile Object | `200 OK`: `{ success: true, audit: { completeness, skillAnalysis, matchedOpportunities, suggestions, hiringReadinessIndex } }` |
| `/api/skills/my-profile` | `GET` | Bearer JWT | None (Reads user from JWT ID) | `200 OK`: `{ success: true, profile, audit }` |
| `/api/skills/my-profile` | `PUT` | Bearer JWT | Updated Profile Object (`degree`, `cgpa`, `skills`, `projects`, etc.) | `200 OK`: `{ success: true, message, profile, audit }` |

---

## 11. Taxonomy & Benchmark Data Dictionary

### 11.1 Standardized Skill Categories & Catalog (34 Skills)

1. **Frontend Development:**
   - `react` (React.js, High), `javascript` (JavaScript ES6+, High), `typescript` (TypeScript, High), `html_css` (HTML5 & CSS3, Core), `tailwind` (Tailwind CSS, Medium), `nextjs` (Next.js, High), `vue` (Vue.js, Medium).
2. **Backend & APIs:**
   - `nodejs` (Node.js, High), `express` (Express.js, High), `python` (Python, High), `java` (Java & Spring Boot, High), `rest_api` (RESTful API Design, High), `graphql` (GraphQL, Medium), `django` (Django / FastAPI, Medium).
3. **Databases & Storage:**
   - `mongodb` (MongoDB NoSQL, High), `postgresql` (PostgreSQL SQL, High), `mysql` (MySQL, Core), `redis` (Redis Caching, Medium).
4. **Cloud & DevOps:**
   - `docker` (Docker & Containerization, High), `kubernetes` (Kubernetes, High), `aws` (AWS Cloud Services, High), `cicd` (CI/CD Pipelines & GitHub Actions, High), `linux` (Linux System Administration, Core).
5. **Data Science & AI/ML:**
   - `machine_learning` (Machine Learning Fundamentals, High), `deep_learning` (Deep Learning & Neural Networks, High), `nlp` (Natural Language Processing, High), `data_analysis` (Pandas & NumPy Data Analysis, High), `data_viz` (Data Visualization, Medium).
6. **Core Computer Science & Soft Skills:**
   - `dsa` (Data Structures & Algorithms, Core), `dbms` (Database Management Systems, Core), `os_networking` (OS & Computer Networks, Core), `system_design` (System Design & Architecture, High), `agile_scrum` (Agile & Scrum, Medium), `git_github` (Git & Version Control, Core).

### 11.2 The 4 Benchmark Role Specifications

```
1. fullstack_mern ("Full Stack MERN Developer")
   - Average Stipend: ₹35,000 - ₹60,000 / mo | Average CTC: ₹8 - 16 LPA
   - Mandatory Core: react (W:3, Int), javascript (W:3, Adv), nodejs (W:3, Int), express (W:2, Int), mongodb (W:2, Int), rest_api (W:2, Int), git_github (W:2, Int)
   - Preferred: dsa (W:2, Int), docker (W:1, Beg), typescript (W:1, Beg)

2. ai_ml_engineer ("AI / Machine Learning Engineer")
   - Average Stipend: ₹40,000 - ₹75,000 / mo | Average CTC: ₹10 - 22 LPA
   - Mandatory Core: python (W:3, Adv), machine_learning (W:3, Int), data_analysis (W:3, Int), deep_learning (W:2, Int), dsa (W:2, Int)
   - Preferred: nlp (W:2, Beg), git_github (W:1, Int), rest_api (W:1, Beg)

3. cloud_devops ("Cloud & DevOps Engineer")
   - Average Stipend: ₹35,000 - ₹65,000 / mo | Average CTC: ₹9 - 18 LPA
   - Mandatory Core: linux (W:3, Int), docker (W:3, Int), aws (W:3, Int), cicd (W:3, Int), git_github (W:2, Int), os_networking (W:2, Int)
   - Preferred: kubernetes (W:2, Beg), python (W:2, Int)

4. backend_engineer ("Backend Systems Engineer")
   - Average Stipend: ₹35,000 - ₹60,000 / mo | Average CTC: ₹8 - 17 LPA
   - Mandatory Core: nodejs (W:3, Adv), postgresql (W:3, Int), rest_api (W:3, Adv), dsa (W:3, Adv), express (W:2, Int), system_design (W:2, Int)
   - Preferred: redis (W:2, Beg), docker (W:2, Int), dbms (W:2, Int)
```

### 11.3 Active Campus Drives & Partner Opportunities

1. **Razorpay Financial Cloud** (`opp_fullstack_razorpay`):
   - Role: Full Stack Engineering Intern | 6 Months + PPO | ₹45,000/mo | ₹14-18 LPA
   - Criteria: Min CGPA 7.5, Batches: 2025, 2026, 2027 | Target: `fullstack_mern`
2. **NeuralBytes AI Labs** (`opp_aiml_zomato`):
   - Role: Machine Learning / AI Associate Intern | Summer Research | ₹50,000/mo | ₹16-22 LPA
   - Criteria: Min CGPA 8.0, Batches: 2025, 2026 | Target: `ai_ml_engineer`
3. **CloudScale Infrastructure Solutions** (`opp_devops_cloudscale`):
   - Role: Cloud DevOps & SRE Intern | ₹40,000/mo | ₹12-16 LPA
   - Criteria: Min CGPA 7.0, Batches: 2025, 2026 | Target: `cloud_devops`
4. **FinVantage Systems** (`opp_backend_cred`):
   - Role: Backend Systems Engineer - Campus Placement | ₹55,000/mo | ₹15-20 LPA
   - Criteria: Min CGPA 7.5, Batches: 2025, 2026 | Target: `backend_engineer`
5. **HyperCart Digital** (`opp_frontend_swiggy`):
   - Role: Frontend Experience Developer Intern | ₹35,000/mo | ₹10-14 LPA
   - Criteria: Min CGPA 6.8, Batches: 2025, 2026, 2027 | Target: `fullstack_mern`

---

## 12. Frontend State Architecture, Components & Design Tokens

### 12.1 State Flow Diagram
```
[Browser / User]
       │
       ▼
[AuthProvider (AuthContext.jsx)]
  ├── token: localStorage.getItem('skillsync_auth_token')
  ├── currentUser: localStorage.getItem('skillsync_auth_session')
  └── users: localStorage.getItem('skillsync_auth_users') (In-memory fallback)
       │
       ├────► Route: /login or /register (AuthPage.jsx)
       │        ├── LoginCard.jsx -> POST /api/auth/login
       │        └── RegisterCard.jsx -> POST /api/auth/register
       │
       └────► Route: /skills (SkillMappingPage.jsx)
                ├── Tab 1: "Make My Profile by My Own"
                │     ├── Direct editing: CGPA, Degree, Bio, Social links
                │     ├── Skills Manager: Add skill, modify proficiency (1-4)
                │     ├── Portfolio Projects: Add title, stack, GitHub repo link
                │     └── Verified Certifications: Add title, issuer, verify URL
                │
                ├── Tab 2: "Checked & System Suggestions"
                │     ├── Dispatches POST /api/skills/check-and-suggest
                │     │   (If offline -> falls back to evaluateProfileLocally())
                │     ├── Circular SVG Progress Gauge renders Match Score M%
                │     ├── Dynamic Matrix: Matched vs Critical / Recommended Gaps
                │     └── Curated Learning Pathways (Coursera, LeetCode, KodeKloud)
                │
                └── Tab 3: "Matched Internships & Placement Drives"
                      ├── Renders 5 partner company opportunities
                      ├── Calculates Opportunity Match % & Academic Eligibility
                      └── Tags: "High Compatibility & Eligible", "CGPA Cutoff Unmet"
```

### 12.2 Component-by-Component Registry
- **[AuthPage.jsx](file:///d:/Capstone/client/src/pages/AuthPage.jsx):** Main authentication shell. Houses the glowing ambient backdrop, top navigation bar, status indicators, and toast alert container.
- **[LoginCard.jsx](file:///d:/Capstone/client/src/components/LoginCard.jsx):** Liquid wave corporate login card with username/password validation, credential persistence, and password visibility toggle.
- **[RegisterCard.jsx](file:///d:/Capstone/client/src/components/RegisterCard.jsx):** Multi-role registration form featuring segmented role tabs (`Student`, `College TPO`, `Industry Recruiter`), dynamic field rendering, and Terms Modal trigger.
- **[LogoutCard.jsx](file:///d:/Capstone/client/src/components/LogoutCard.jsx):** Profile summary card with active session duration counter, user avatar ring, verified role badge, and direct transition to the Skill Mapping Engine.
- **[TermsModal.jsx](file:///d:/Capstone/client/src/components/TermsModal.jsx):** Modal overlay containing the formal Academia-Industry Code of Conduct, academic data privacy clauses, and placement guidelines.
- **[SkillMappingPage.jsx](file:///d:/Capstone/client/src/pages/SkillMappingPage.jsx):** Core application page managing profile state, tab transitions, benchmark selection, circular score rendering, and interactive modal dialogs for adding custom skills, projects, and certifications.

### 12.3 CSS Design System & Token Catalog
The design is built completely in custom CSS ([client/src/index.css](file:///d:/Capstone/client/src/index.css)) without bulky third-party UI libraries:
- **Color Tokens:**
  - Background Dark: `#0b0f19` (Deep Obsidian)
  - Card Glass Surface: `rgba(17, 24, 39, 0.75)` with `backdrop-filter: blur(16px)`
  - Primary Accent: `#6366f1` (Indigo Gradient)
  - Success / Ready: `#10b981` (Emerald Green)
  - Warning / Developing: `#f59e0b` (Amber Gold)
  - Danger / Gap: `#ef4444` (Coral Red)
- **Fluid Animation Keyframes:**
  - `@keyframes waveFlow`: Liquid SVG gradient oscillation behind cards.
  - `@keyframes floatBlob`: Slow ambient background drift for glowing blobs.
  - `@keyframes pulseGlow`: Subtle breathing glow on active circular match gauges.

---

## 13. Future Engineering Roadmap (Phases 3, 4, 5, & 6)

When continuing future development on this project, follow this structured execution plan:

### 13.1 Phase 3: College / TPO Institutional Portal
- [ ] **TPO Cohort Analytics Dashboard:** Build an administrative dashboard for Training and Placement Officers (`role: 'institution_tpo'`) showing:
  - Aggregate college placement readiness percentage ($M_{\text{avg}}$).
  - Common skill deficiencies across the entire student batch (e.g. *"72% of 2026 CSE students lack Docker & Cloud fundamentals"*).
- [ ] **Student Credential Verification Workflow:** Enable TPOs to review and digitally verify student CGPA, uploaded marksheets, and certifications before students apply to Tier-1 campus drives.
- [ ] **Exportable Placement Reports:** One-click CSV and PDF export of eligible students filtered by CGPA cutoff and technical benchmark score.

### 13.2 Phase 4: Industry Recruiter Portal & ATS Pipeline
- [ ] **Custom Drive Creator:** Build an interface allowing registered recruiters (`role: 'industry_recruiter'`) to:
  - Define custom recruitment benchmarks (select required skills from taxonomy, set weights, and set mandatory flags).
  - Specify minimum CGPA, eligible graduation batches, stipend, and CTC packages.
- [ ] **Applicant Tracking System (ATS):**
  - Live candidate application pipeline (Status: *Applied -> Shortlisted -> Technical Assessment -> Interview Scheduled -> Offered*).
  - Candidate ranking table automatically sorted by mathematical compatibility score ($M\%$).
- [ ] **One-Click Application:** Enable students to submit their verified profile directly to campus drives from Tab 3.

### 13.3 Phase 5: AI-Powered Resume Parsing & Assessment Engine
- [ ] **Resume PDF Parser (OCR / LLM Integration):**
  - Implement file upload (`/api/skills/upload-resume`) using `multer`.
  - Extract text and use Gemini / NLP to automatically identify skills, projects, and CGPA, auto-populating Tab 1.
- [ ] **Automated Skill Verification Assessments:**
  - Micro-quizzes (5 algorithmic or conceptual questions per skill) to objectively verify self-rated proficiencies (`Beginner` -> `Intermediate` -> `Advanced`).
- [ ] **Automated Email Notifications (Nodemailer):**
  - Automated transactional alerts for new drive matches, status changes, and application deadlines.

### 13.4 Phase 6: Real-Time WebSockets & Enterprise Infrastructure
- [ ] **Socket.io Integration:** Real-time application status updates and live notification pings.
- [ ] **Automated End-to-End Test Suite:** Vitest for React components and Supertest + Jest for backend Express API route testing.
- [ ] **Dockerization:** `Dockerfile` and `docker-compose.yml` defining multi-stage builds for client, server, and local MongoDB container.

---

## 14. Environment Configuration & Security Guide

### 14.1 Environment Variables Matrix

| Variable | Scope | Required | Sample / Default Value | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `PORT` | Backend | Optional | `5000` | Local Express HTTP port. |
| `MONGODB_URI` | Backend | **Required** | `mongodb+srv://user:pass@cluster0.xxx.mongodb.net/skillsync` | MongoDB connection URI with pool parameters. |
| `JWT_SECRET` | Backend | **Required** | `capstone-super-secret-key-2026` | Secret key used for signing and verifying JWT tokens. |
| `JWT_EXPIRES_IN` | Backend | Optional | `7d` | Token lifetime (7 days). |
| `VITE_API_URL` | Frontend | Optional | `http://localhost:5000` | Base URL if running client decoupled from Vite proxy. |

### 14.2 Security Checklist
1. **Never Hardcode Credentials:** Secrets are loaded exclusively from `.env` (validated against placeholders by `database.js`).
2. **Password Salting:** Always hashed using 10 bcrypt salt rounds before persistence.
3. **RBAC Guarding:** Protected endpoints enforce `authenticateToken` followed by `authorizeRoles('student', ...)`.
4. **CORS Whitelisting:** Configured in `app.js` with credentials support.
5. **Port Collision Protection:** `server.js` listens for `EADDRINUSE` and exits gracefully with diagnostic instructions.

---

## 15. Troubleshooting & Developer Runbook

### 15.1 Port 5000 Already In Use (`EADDRINUSE`)
- **Symptom:** Backend crashes with `Port 5000 is already in use by another process`.
- **Cause:** A previous orphaned node or nodemon process was not terminated cleanly.
- **Resolution:**
  ```powershell
  # Find PID occupying port 5000
  Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess
  # Terminate process (replace <PID> with number)
  Stop-Process -Id <PID> -Force
  ```

### 15.2 MongoDB Connection Timeout
- **Symptom:** `MongoServerSelectionError: connection timed out`.
- **Cause:** Missing internet connection, or client IP is not whitelisted on MongoDB Atlas Network Access.
- **Resolution:**
  1. Open [MongoDB Atlas](https://cloud.mongodb.com/).
  2. Navigate to **Network Access** -> Click **Add IP Address** -> Select **Allow Access from Anywhere (0.0.0.0/0)** for development.

### 15.3 Frontend Route 404 on Page Refresh
- **Symptom:** Refreshing `/skills` directly in browser returns 404 in production deployment.
- **Cause:** Client-side routing requires server URL rewriting to `index.html`.
- **Resolution:**
  - For Vercel: Already configured in [client/vercel.json](file:///d:/Capstone/client/vercel.json) with rewrite rule `{ "source": "/(.*)", "destination": "/index.html" }`.
  - For local development: Vite automatically handles Single-Page Application (SPA) fallback.
