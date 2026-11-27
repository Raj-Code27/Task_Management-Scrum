# TaskFlow — Agile & Scrum Project Management Platform

[![Live App](https://img.shields.io/badge/Live%20Demo-TaskFlow%20Web-6e71a5?style=for-the-badge&logo=render&logoColor=white)](https://task-management-scrum-1.onrender.com)
[![API Status](https://img.shields.io/badge/API-Live%20Backend-515747?style=for-the-badge&logo=node.js&logoColor=white)](https://task-management-scrum.onrender.com/api/v1/health)
[![API Docs](https://img.shields.io/badge/Swagger%20UI-API%20Docs-8e8979?style=for-the-badge&logo=swagger&logoColor=white)](https://task-management-scrum.onrender.com/api/docs)
[![License: MIT](https://img.shields.io/badge/License-MIT-abaced?style=for-the-badge)](LICENSE)

A production-grade, full-stack **Agile & Scrum Project Management Platform** built with **Node.js, Express.js (ES Modules), MongoDB Atlas, React (Vite), and Tailwind CSS**. 

Designed to mimic modern engineering workflow tools like Jira and Linear, TaskFlow supports **time-boxed Sprints**, **Product Backlogs**, **Fibonacci Story Point Estimation**, **4-column Scrum Boards**, **Sprint Retrospectives**, and **dual-token authentication with refresh token rotation and breach reuse detection**.

---

## 🌐 Live URLs

- **Live Web Application**: [https://task-management-scrum-1.onrender.com](https://task-management-scrum-1.onrender.com)
- **Live Backend API**: [https://task-management-scrum.onrender.com](https://task-management-scrum.onrender.com)
- **API Health Check**: [https://task-management-scrum.onrender.com/api/v1/health](https://task-management-scrum.onrender.com/api/v1/health)
- **Interactive Swagger Docs**: [https://task-management-scrum.onrender.com/api/docs](https://task-management-scrum.onrender.com/api/docs)

---

## ⚡ Key Highlights & Engineering Features

### 1. Agile & Scrum Workflow Engine
- **Product Backlog**: Centralized repository of unassigned User Stories, Tasks, Bugs, and Epics.
- **Sprint Lifecycle**: Plan, start, and complete time-boxed iterations (with strict validation ensuring only one active sprint at a time).
- **Story Point Estimation**: Built-in Fibonacci scale estimation (`1`, `2`, `3`, `5`, `8`, `13`, `21`) representing issue complexity.
- **Interactive Scrum Board**: 4-column visual board (`To Do`, `In Progress`, `In Review`, `Done`) with live story point tallies and velocity meters.
- **Sprint Retrospective**: Capture *What went well*, *What to improve*, and *Action items* on sprint completion; incomplete tasks automatically roll back to the backlog.

### 2. Industrial-Grade Authentication & Security
- **Dual-Token Architecture**: Short-lived JWT Access Tokens (15m) + Long-lived Rotating Refresh Tokens (7d).
- **Refresh Token Rotation & Reuse Detection**: Refresh tokens are stored as **SHA-256 hashes**. If an old or compromised refresh token is reused, the entire session family is revoked immediately (automatic breach containment).
- **Tamper-Proof Storage**: Tokens are delivered strictly via **HTTP-only, Secure, SameSite** cookies (immune to XSS token theft).
- **Runtime Schema Validation**: 100% of request bodies, query params, and URL route parameters are validated using **Zod**.
- **Security Hardening**: Protected with **Helmet** headers, **CORS with credentials**, global and authentication-specific **rate limiting**, and Mongo sanitization.

### 3. Database Architecture & Optimization
- **Mongoose ODM + MongoDB Atlas**: Normalized referencing between Tasks, Sprints, and Users to avoid the 16MB document size limit.
- **Strategic Compound Indexes**: 
  - `{ user: 1, sprint: 1 }`
  - `{ user: 1, scrumStatus: 1 }`
  - `{ user: 1, priority: 1 }`
  - `{ user: 1, createdAt: -1 }`
- **MongoDB `$facet` Aggregations**: Computes total tasks, status distribution, overdue count, and completion percentages in a single database query.
- **TTL Indexes**: Automatic cleanup of expired session records in the database.

### 4. UI / UX Design
- Built strictly around the **Garden Folk Color Palette**:
  - `#6e71a5` (Garden Slate) — Primary accents, brand buttons, progress bars.
  - `#abaced` (Garden Lavender) — Soft badges and active tints.
  - `#e3daca` (Garden Cream) — Card borders and soft highlights.
  - `#8e8979` (Garden Stone) — Subtle metadata and subtext.
  - `#515747` (Garden Moss) — Typography and bold headers.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Render / Browser)"]
        UI["React 18 + Vite (SPA)"]
    end

    subgraph Security ["Security & Gatekeeper Layer"]
        CORS["CORS (Credentials Allowed)"]
        Helmet["Helmet Security Headers"]
        RateLimit["Express Rate Limiter"]
        CookieParser["Cookie Parser"]
    end

    subgraph CoreBackend ["Express Backend Layer"]
        Zod["Zod Schema Validator Middleware"]
        AuthMiddleware["JWT Authentication & RBAC Guard"]
        Controllers["Controllers (HTTP Request/Response)"]
        Services["Services (Business Logic & Transactions)"]
    end

    subgraph Database ["Data Access Layer"]
        Mongoose["Mongoose ODM"]
        Atlas[("MongoDB Atlas Cloud Database")]
    end

    UI -->|HTTPS Requests + HTTP-only Cookies| CORS
    CORS --> Helmet --> RateLimit --> CookieParser
    CookieParser --> Zod
    Zod --> AuthMiddleware
    AuthMiddleware --> Controllers
    Controllers --> Services
    Services --> Mongoose
    Mongoose --> Atlas
```

---

## 📁 Repository Structure

```text
Task_Management/
├── backend/
│   ├── src/
│   │   ├── config/             # DB connection, Zod env validation, Winston logger
│   │   ├── constants/          # Status enums, issue types, roles, HTTP codes
│   │   ├── controllers/        # auth, user, task, sprint controllers
│   │   ├── errors/             # AppError centralized operational error hierarchy
│   │   ├── middlewares/        # auth, rbac, rateLimiter, validate, errorHandler
│   │   ├── models/             # User, Task, Sprint, RefreshToken (Mongoose)
│   │   ├── routes/             # Express API routes
│   │   ├── services/           # Business logic & aggregation pipelines
│   │   ├── utils/              # Token hashing, JWT, cookies, apiResponse
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # Server listener & graceful shutdown handlers
│   ├── tests/                  # Automated integration tests (Jest + Supertest)
│   ├── postman/                # Importable Postman Collections & Environments
│   └── swagger.json            # OpenAPI 3.0 specification
├── frontend/
│   ├── src/
│   │   ├── components/         # Layout, sidebar, route guards
│   │   ├── context/            # AuthContext (global user state)
│   │   ├── pages/              # Dashboard, Tasks, ScrumBoard, Backlog, Profile, Auth
│   │   ├── services/           # Axios instance with silent token refresh interceptor
│   │   ├── App.jsx             # React Router DOM routes
│   │   └── main.jsx            # Entry point
│   ├── tailwind.config.js      # Garden Folk color theme
│   └── vite.config.js          # Vite bundler configuration
└── README.md
```

---

## 📡 Complete REST API Surface

### Authentication & Profile
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register user account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user & issue HTTP-only cookies |
| `POST` | `/api/v1/auth/refresh` | Cookie | Rotate refresh token & issue new tokens |
| `POST` | `/api/v1/auth/logout` | Authenticated | Revoke session & clear cookies |
| `POST` | `/api/v1/auth/forgot-password` | Public | Generate reset token |
| `POST` | `/api/v1/auth/reset-password` | Public | Reset password with token |
| `GET` | `/api/v1/users/me` | Authenticated | Get current authenticated profile |
| `PATCH` | `/api/v1/users/me` | Authenticated | Update user name |
| `PATCH` | `/api/v1/users/me/password` | Authenticated | Change current password |

### Tasks & Stories
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/tasks` | Authenticated | Create a new task / story |
| `GET` | `/api/v1/tasks` | Authenticated | Filter, search, sort, and paginate tasks |
| `GET` | `/api/v1/tasks/:id` | Owner | Get task details |
| `PATCH` | `/api/v1/tasks/:id` | Owner | Update task |
| `DELETE` | `/api/v1/tasks/:id` | Owner | Delete task |
| `PATCH` | `/api/v1/tasks/:id/complete`| Owner | Mark task complete |
| `PATCH` | `/api/v1/tasks/:id/reopen` | Owner | Reopen task |
| `GET` | `/api/v1/tasks/stats` | Authenticated | Dashboard statistics aggregation |

### Sprints & Scrum
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/sprints` | Authenticated | Create a planned sprint |
| `GET` | `/api/v1/sprints` | Authenticated | List all sprints with metrics |
| `GET` | `/api/v1/sprints/active` | Authenticated | Get current active sprint & board items |
| `PATCH` | `/api/v1/sprints/:id/start` | Authenticated | Start sprint (enforces 1 active rule) |
| `PATCH` | `/api/v1/sprints/:id/complete`| Authenticated | Complete sprint with retrospective |
| `GET` | `/api/v1/sprints/:id/burndown`| Authenticated | Get sprint velocity & burndown metrics |
| `GET` | `/api/v1/sprints/backlog/items`| Authenticated | Get uncommitted Product Backlog stories |
| `PATCH` | `/api/v1/sprints/tasks/:id/move` | Authenticated | Move story between backlog and sprints |
| `PATCH` | `/api/v1/sprints/tasks/:id/status`| Authenticated | Update status (`To Do` $\rightarrow$ `Done`) |

---

## 🧪 Automated Testing

The backend includes a comprehensive automated integration test suite built with **Jest**, **Supertest**, and an isolated in-memory MongoDB server (`mongodb-memory-server`):

```bash
cd backend
npm test
```

### Verified Test Scenarios (13/13 Passing):
- User registration and duplicate email rejection (`409 Conflict`)
- Password hashing and login credential verification
- Secure HTTP-only cookie setting
- **Refresh token rotation & breach reuse detection** (revoking family on token replay)
- Ownership isolation (User B cannot access or modify User A's tasks)
- Task CRUD, completion, and reopening
- Compound index query filtering, sorting, and pagination
- Sprint lifecycle (Planning $\rightarrow$ Starting $\rightarrow$ Board transitions $\rightarrow$ Retrospective completion)
- Input schema validation via Zod

---

## 💻 Local Development Setup

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas account or local MongoDB

### 1. Clone the repository
```bash
git clone https://github.com/Raj-Code27/Task_Management-Scrum.git
cd Task_Management-Scrum
```

### 2. Configure Backend
```bash
cd backend
npm install
cp .env.example .env
```
Fill in your `backend/.env`:
```env
NODE_ENV=development
PORT=5001
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_super_secret_access_token_min_32_chars
REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_min_32_chars
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
```
Run backend server:
```bash
npm run dev
```

### 3. Configure Frontend
Open a new terminal:
```bash
cd frontend
npm install
cp .env.example .env
```
Run frontend server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🛡️ Security Best Practices Implemented
- **No Plaintext Secrets**: Passwords are never returned in queries (`select: false`) and hashed with bcrypt (cost 12).
- **Session Breach Detection**: Refresh tokens are stored strictly as SHA-256 hashes. Replaying an old token invalidates the entire session family.
- **XSS & CSRF Protection**: All auth tokens reside in HTTP-only, SameSite cookies with strict CORS origins.
- **Fail-Safe Validation**: Every inbound request is validated through Zod before reaching controllers.
- **Payload Limits**: Body parsing capped at 10kb to avoid denial-of-service memory exhaustion.

---

## 👨‍💻 Author
**Raj Aryan** — [GitHub Profile](https://github.com/Raj-Code27)
