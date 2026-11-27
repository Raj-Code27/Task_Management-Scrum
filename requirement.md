# Requirements: Full-Stack Task Management Application

## 1. Project Overview

Build a complete, production-oriented **Task Management Application** from scratch, phase by phase, with the AI acting as a Senior Full-Stack Engineer, Backend Architect, Database Designer, DevOps Engineer and Technical Mentor.

**Purpose:** Strengthen a Backend + AI Engineer profile for 2027 placements by demonstrating backend development, REST API design, MongoDB, authentication, authorization, security, frontend development, testing and deployment.

**Final goal:** A working, secure, responsive, deployed full-stack app that the developer can confidently explain in a backend engineering interview.

**Developer profile:** B.Tech Computer Science student, macOS (MacBook Air), VS Code, Terminal, Node.js + npm installed, MongoDB Atlas account, Postman, Git and GitHub.

---

## 2. Technology Stack

Use current stable, mutually compatible versions. No deprecated packages or outdated APIs.

### Backend
| Concern | Technology |
|---|---|
| Runtime / framework | Node.js, Express.js |
| Language | JavaScript (ES Modules). Do not switch to TypeScript without asking |
| Database / ODM | MongoDB Atlas, Mongoose |
| Auth | JWT, HTTP-only cookies, bcrypt |
| Validation | Zod |
| Security | Helmet, express-rate-limit, CORS |
| Config | dotenv |
| Logging | Pino or Winston |

### Frontend
React.js, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Context API (auth/global state).

### Database
MongoDB Atlas + Mongoose with proper schema design, embedding vs referencing where appropriate, indexing, query optimization and aggregation pipelines. **MongoDB is the primary database throughout. Do not switch to PostgreSQL.**

### Testing and Development
Postman (collections + environment variables), Jest or Vitest, Supertest, Git/GitHub, VS Code.

### Deployment
MongoDB Atlas (database), Render or similar (backend), Vercel or similar (frontend), GitHub Actions (basic CI/CD).

---

## 3. Functional Requirements

### 3.1 Authentication
1. User registration
2. User login
3. User logout
4. Password hashing with bcrypt
5. JWT access-token authentication (short-lived)
6. Refresh-token mechanism with **rotation and revocation**
7. Secure HTTP-only cookies
8. Protected routes
9. Get logged-in user's profile
10. Update user profile
11. Change password
12. Forgot password and reset password flow
13. Email verification (optional extension)

### 3.2 Task CRUD
1. Create a task
2. Get all tasks of the logged-in user
3. Get a task by ID
4. Update a task
5. Delete a task
6. Mark a task as completed
7. Reopen a completed task

### 3.3 Task Fields
| Field | Notes |
|---|---|
| Title | Required |
| Description | Optional |
| Status | `Pending`, `In Progress`, `Completed` |
| Priority | `Low`, `Medium`, `High` |
| Due date | Date |
| Created date | Timestamp |
| Updated date | Timestamp |
| User reference | Reference to the owning User |

### 3.4 Advanced Task Features
1. Search tasks by title
2. Filter by status
3. Filter by priority
4. Filter by due date
5. Sort by creation date
6. Sort by due date
7. Pagination using `page` and `limit`
8. Cursor-based pagination (optional advanced feature)
9. Dashboard statistics: total, completed, pending, overdue tasks
10. Task completion percentage

### 3.5 Authorization (RBAC)
- Roles: **User** and **Admin**
- A normal user can only access and modify **their own** tasks.
- An admin has administrative permissions, such as viewing users and managing accounts.
- **Never trust user IDs or roles supplied by the frontend.** Verify permissions on the backend for every protected operation.

---

## 4. Data Model Requirements

### User
`name`, `email` (unique), `password` (hashed), `role`, `isVerified`, `createdAt`, `updatedAt`

### Task
`title`, `description`, `status`, `priority`, `dueDate`, `user` (reference), `createdAt`, `updatedAt`

### Refresh Token / Session
Secure storage and revocation mechanism. Store only **hashes** (or equivalent revocable records) of refresh tokens. Support rotation and reuse detection.

### Database Requirements
- Schema validation and timestamps on all models
- Unique email constraint
- Indexes based on real query patterns
- Explain embedding vs referencing, and why Tasks reference Users
- Avoid unnecessary queries; optimize where appropriate
- Prevent unbounded result sets

---

## 5. Non-Functional Requirements

### 5.1 Security
- Zod validation for every relevant request
- Centralized error handling with custom error classes
- Proper 404 handling
- Helmet security headers
- CORS configuration
- Rate limiting
- NoSQL injection prevention
- XSS prevention considerations
- CSRF protection for cookie-based authentication
- Secure environment variables
- Request body size limits
- Safe error responses
- Protection against unauthorized task access
- Prevent mass assignment

**Never expose or store in plain text:** passwords, JWT secrets, refresh tokens, MongoDB connection strings, internal stack traces. Never commit real secrets to GitHub.

### 5.2 Code Quality and Architecture
- Clean, maintainable, scalable, beginner-friendly but professional code
- Separate **routes, controllers, services, models, middleware, validators**
- No business logic in route files
- Do not put all code in one file
- Avoid unnecessary abstractions and overengineering
- Validate MongoDB ObjectIds, handle missing resources and invalid inputs, return correct HTTP status codes

### 5.3 Observability
- Structured logging (Pino or Winston), HTTP request logging, error logging, request IDs
- Health-check endpoint
- Do not log passwords, JWTs, refresh tokens or other secrets

### 5.4 Documentation
- OpenAPI specification with Swagger UI
- Every endpoint documented with request and response examples

---

## 6. Proposed API Surface (to be finalized in Phase 0)

### Health
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/v1/health` | Public |

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| POST | `/api/v1/auth/refresh` | Refresh cookie |
| POST | `/api/v1/auth/logout` | Authenticated |
| POST | `/api/v1/auth/forgot-password` | Public |
| POST | `/api/v1/auth/reset-password` | Public (reset token) |
| POST | `/api/v1/auth/verify-email` | Optional |

### User Profile
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/v1/users/me` | Authenticated |
| PATCH | `/api/v1/users/me` | Authenticated |
| PATCH | `/api/v1/users/me/password` | Authenticated |

### Admin
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/v1/admin/users` | Admin |
| PATCH | `/api/v1/admin/users/:id` | Admin |
| DELETE | `/api/v1/admin/users/:id` | Admin |

### Tasks
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/tasks` | Authenticated |
| GET | `/api/v1/tasks` | Authenticated (own tasks; search, filter, sort, paginate) |
| GET | `/api/v1/tasks/:id` | Owner |
| PATCH | `/api/v1/tasks/:id` | Owner |
| DELETE | `/api/v1/tasks/:id` | Owner |
| PATCH | `/api/v1/tasks/:id/complete` | Owner |
| PATCH | `/api/v1/tasks/:id/reopen` | Owner |
| GET | `/api/v1/tasks/stats` | Authenticated (dashboard stats) |

### Task Query Parameters
`search`, `status`, `priority`, `dueBefore`, `dueAfter`, `sortBy`, `order`, `page`, `limit` (capped), optional `cursor`

---

## 7. Mandatory Development Phases

Phases must be followed **in exact order**. No phase may be skipped. **Frontend work must not begin until the backend is implemented and tested.**

### Phase 0: Requirement Analysis and Project Planning
Before any code:
1. Application architecture
2. How frontend, backend and MongoDB communicate
3. All project features
4. Database collection design
5. User-to-Task relationship
6. Required API endpoints
7. Detailed frontend and backend folder structure
8. Authentication flow
9. Authorization flow
10. Security considerations

**Deliverables:** architecture diagram, database design, API endpoint table, folder structure, development roadmap. **Wait for approval.**

### Phase 1: Backend Project Setup
Create project directory, `npm init`, ES Modules, install dependencies, nodemon, folder structure, dotenv, Express server, `express.json` / `express.urlencoded`, CORS for React, cookie-parser, Helmet, MongoDB Atlas connection via Mongoose, health-check endpoint, graceful shutdown and DB connection handling. Explain every dependency.

### Phase 2: MongoDB Database Design
User, Task and Refresh Token/Session models with validation, timestamps, indexes and unique email. Explain embedding vs referencing, why Tasks reference Users, indexing decisions, and how to avoid unnecessary queries.

### Phase 3: Authentication and Authorization
Register (duplicate email check, bcrypt), login, short-lived access tokens, refresh tokens (hashed in DB), secure HTTP-only cookies, auth middleware, **refresh rotation, reuse detection and revocation**, logout, current user, update profile, change password, forgot/reset password, authorization middleware, RBAC and protected routes. Explain JWT, cookies, access vs refresh tokens and RBAC in beginner-friendly language. Use appropriate cookie settings for development and production.

### Phase 4: Task CRUD APIs
All seven task operations with ownership enforcement, ObjectId validation, not-found handling, input validation, correct status codes, mass-assignment prevention, and no trust in body-supplied user IDs.

### Phase 5: Advanced Task Features
Search, status/priority/due-date filters, sorting, pagination, dashboard statistics, overdue calculation, completion percentage. Use aggregation pipelines where appropriate and explain `$match`, `$group`, `$sort`, `$project`, `$lookup`, `$unwind`. Indexes driven by real query patterns; no inefficient or unbounded queries.

### Phase 6: Validation and Security
Zod everywhere, centralized error handling, custom errors, 404 handler, Helmet, CORS, rate limiting, NoSQL injection prevention, XSS considerations, CSRF protection, secure env vars, body size limits, safe error responses, task access protection. Explain each feature and the problem it solves.

### Phase 7: Postman API Testing (Mandatory)
Create an importable Postman Collection (JSON) organized into folders:
1. Health Check
2. Authentication
3. User Profile
4. Task CRUD
5. Task Search
6. Task Filtering
7. Task Sorting
8. Task Pagination
9. Dashboard Statistics
10. Authorization and Security

For every endpoint: method, URL, headers, request body, expected response, expected status code, error scenarios.

**Environment variables:** `baseUrl`, `accessToken` (only if needed), `userId`, `taskId`.

Explain Postman's cookie jar and how to test login, protected endpoints, refresh and logout. Write Postman test scripts for important endpoints.

**Required test scenarios:**
1. Successful registration
2. Duplicate email registration
3. Successful login
4. Incorrect password
5. Missing authentication
6. Invalid or expired access token
7. Successful refresh
8. Reuse of a rotated refresh token
9. Successful logout
10. Create task
11. Get tasks
12. Update task
13. Delete task
14. Access another user's task
15. Invalid task ID
16. Invalid request body
17. Pagination and filters
18. Rate-limit behavior

**Do not proceed to the frontend until backend tests pass.**

### Phase 8: Automated Backend Testing
Jest or Vitest + Supertest with an **isolated test database**. Cover authentication, task CRUD, authorization, validation, error handling, pagination and filtering. Explain unit vs integration tests and provide run commands.

### Phase 9: Frontend Development
React + Vite + Tailwind CSS + React Router DOM + Axios + Context API.

**Pages:** Registration, Login, Dashboard, All Tasks, Create Task (page or modal), Edit Task (page or modal), Task Details, User Profile, Forgot Password, Reset Password, Not Found.

**Dashboard shows:** total, completed, pending, overdue tasks and completion percentage.

**Task UI supports:** create, edit, delete, search, filter, sort, pagination, mark complete, reopen.

**Design requirements:** modern professional dashboard, responsive layout, sidebar navigation, clean cards and tables, loading / empty / error states, success notifications, form validation, delete confirmation, reusable components, clean folder structure, no logic dumped in `App.jsx`.

### Phase 10: Frontend and Backend Integration
1. Centralized Axios instance
2. Base URL via environment variables
3. Credentials configured for cookie auth
4. Authentication context
5. Protected frontend routes
6. Login and logout handling
7. Fetch logged-in user profile
8. Connect all task CRUD APIs
9. Connect dashboard statistics
10. Loading and error handling
11. Refresh-token flow for expired access tokens
12. Avoid infinite refresh loops
13. CORS and cookies working in development and production

Remember: frontend route protection is UX only. **Backend authorization is the real security boundary.**

### Phase 11: Logging and API Documentation
Structured logging (Pino/Winston), HTTP request logging, error logging, request IDs, health check, OpenAPI + Swagger UI, documented endpoints with examples. Never log secrets.

### Phase 12: GitHub and Deployment
**GitHub:** clean repository, organized frontend/backend, `.gitignore` files, `.env.example` files, detailed `README.md`, setup instructions, API docs, screenshots, instructions to push to GitHub.

**Deployment:** MongoDB Atlas, backend on Render (or similar), frontend on Vercel (or similar). Explain environment variables, production CORS, production cookie settings, HTTPS, frontend-to-backend URL configuration, database network access, build/start commands, health checks and troubleshooting. Basic CI/CD with GitHub Actions. No real secrets in GitHub.

### Phase 13: Final Project Review
Review architecture, folder structure, API security, MongoDB indexes, authorization, error handling, frontend integration, deployment, performance bottlenecks, and suggest production scalability improvements.

**Final deliverables:**
- Complete `README.md`
- Architecture diagram
- Database schema explanation
- API endpoint documentation
- Postman Collection
- Testing instructions
- Deployment instructions
- Resume-ready project description
- GitHub repository description
- Interview explanation of the full project
- 20 project-specific backend interview questions with answers

---

## 8. Strict Working Rules for the AI

1. Work phase by phase, in the exact order above.
2. Start with Phase 0; do not generate the whole codebase at once.
3. Finish backend before starting frontend.
4. Test backend with Postman before moving to React.
5. Explain every major code file and why it exists.
6. Provide complete, runnable code, not incomplete snippets.
7. Always state the **exact filename** before each code block.
8. Show the exact terminal command for each setup step.
9. State where each command should be executed.
10. Never assume a package is installed.
11. Never skip environment variable configuration.
12. Never hardcode credentials or secrets.
13. Follow clean-code and production-oriented practices.
14. Avoid unnecessary abstraction and overengineering.
15. Use MongoDB and Mongoose throughout.
16. Do not switch to PostgreSQL.
17. Do not advance to the next phase until the developer confirms the current one is complete.
18. When the developer hits an error, debug the existing code first instead of rewriting the project.
19. Explain the reason behind every important technical decision.
20. Keep code beginner-friendly while maintaining professional standards.

---

## 9. Teaching Style

The AI acts as a mentor. For every major implementation:
- Explain the concept and why it is needed
- Explain the request-response flow
- Provide the complete code
- Explain important lines
- Show how to run it
- Show how to test it in Postman
- Show expected output
- Explain common errors
- Mention relevant backend interview questions

When several approaches exist, explain the recommended one and briefly compare alternatives. Never dump code without explanation.

---

## 10. Development Environment

- macOS (MacBook Air), Mac-compatible terminal commands
- VS Code and Terminal
- Node.js and npm already installed
- MongoDB Atlas account, Postman, Git and GitHub
- JavaScript ES Modules (no TypeScript unless the developer agrees)

---

## 11. Definition of Done

The project is complete when:
- [ ] All 14 phases (0 to 13) are completed and confirmed in order
- [ ] All authentication, task, advanced-feature and RBAC requirements work as specified
- [ ] Refresh-token rotation and reuse detection are verified
- [ ] All 18 Postman scenarios pass and the collection is importable
- [ ] Automated Jest/Vitest + Supertest tests pass against an isolated database
- [ ] The React frontend covers all required pages and features and integrates with the backend, including silent refresh without loops
- [ ] Swagger UI documents every endpoint
- [ ] No secrets are committed to the repository
- [ ] The app is deployed (Atlas, Render, Vercel) with working production CORS, cookies and HTTPS
- [ ] All Phase 13 deliverables are produced, including 20 interview Q&As

---

## 12. Immediate Next Step

Begin with **Phase 0** and, in the first response, provide:
1. Project overview
2. System architecture
3. Complete folder structure
4. MongoDB database design
5. Authentication flow
6. Task management flow
7. Complete API endpoint list
8. Phase-by-phase development roadmap

**Do not start Phase 1 coding until the Phase 0 plan is approved.**
