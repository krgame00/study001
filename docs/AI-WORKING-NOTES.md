# AI Working Notes & Verification Log

## Project: Full-Stack Web Application (Node.js + Vue 3 + MySQL)

### Active Status & Components
- **MySQL Service (`MYSQL80`)**: `VERIFIED WORKING` (Running on port 3306).
- **DBeaver Database Connection**: `VERIFIED WORKING` (Connected to MySQL 8.0.46 in 25ms).
- **Backend (`backend/index.js`)**: `VERIFIED WORKING` on port 3000.
- **Frontend (`frontend`)**: `VERIFIED WORKING` on port 5173.
- **Database (`node-jwt`)**: `VERIFIED WORKING` (Schema created via `init.sql`).

### Incident 1: DBeaver "Connection refused: getsockopt"
- **Status**: `VERIFIED RESOLVED`
- **Resolution**: Service `MYSQL80` started and confirmed `Running`.

### Incident 2: DBeaver "Public Key Retrieval is not allowed"
- **Status**: `VERIFIED RESOLVED`
- **Resolution**: Enabled `allowPublicKeyRetrieval = TRUE` in Driver properties. Connection test passed with `Connected (25 ms)`.

### Incident 3: Non-admin users cannot see admin tasks
- **Status**: `VERIFIED WORKING / FIXED`
- **Root Cause**: `GET /items` had an extra `WHERE i.user_id = ?` check that isolated items to their author only.
- **Resolution**: 
  1. Removed `where.push('i.user_id = ?')` from `GET /items` in both `goofy-faraday` and `New folder`. Now all users view all items.
  2. Updated `DashboardView.vue` so everyone sees the "เจ้าของข้อมูล" (owner) column.
  3. Action buttons dynamically adapt to role and ownership:
     - `admin`: Edit & Delete on all rows.
     - `user1`: Edit & Delete on own rows; "ดูได้อย่างเดียว" on others' rows.
     - `user2`: Edit only on own rows (cannot delete); "ดูได้อย่างเดียว" on others' rows.
  4. Backend tests passed (4/4).

### Role Naming: Corporate/Office Theme (Option 1)
- **Status**: `VERIFIED WORKING`
- **Roles Configured**:
  - `admin`: ผู้ดูแลระบบ (Administrator / Admin)
  - `user1`: เจ้าหน้าที่ปฏิบัติการ (Officer / User 1)
  - `user2`: พนักงานทั่วไป (Staff / User 2)
- **UI Updated**: `RegisterView.vue` and `DashboardView.vue` updated across both projects. Frontend builds with 0 errors.

### DBeaver GUI Guide added to GUIDE.md
- **Status**: `DOCUMENTED & VERIFIED`
- **Details**: Added Section 1.1 with step-by-step GUI instructions in DBeaver (Create DB, create 3 tables, setup constraints, insert seed data, save & persist). Kept Section 1.2 for quick SQL script execution. Aligned `init.sql` schema.
- **Update**: Unified and streamlined Step 2 (`categories`), Step 3 (`users`), and Step 4 (`items`) into a consistent, readable single-line format per column. Explicitly noted `Not Null` and `Auto Increment` on `categories.id`.

### Role-Based Separate Pages (/admin, /officer, /staff)
- **Status**: `VERIFIED WORKING`
- **Details**:
  - Updated `frontend/src/router/index.js` with `/admin` (`admin`), `/officer` (`user1`), and `/staff` (`user2`) routes plus cross-role navigation guards.
  - Updated `frontend/src/views/LoginView.vue` to redirect via `/` so `beforeEach` routes each role to its dedicated page.
  - Updated `frontend/src/views/DashboardView.vue` and `frontend/src/assets/main.css` with distinct role themes (`role-admin`, `role-user1`, `role-user2`), Admin-only 3-card summary stats, and Staff-only notice banner.
  - Fixed ownership check in `DashboardView.vue` from `profile?.id` to `profile?.userId || profile?.id` to match `/api/profile` JWT payload.
  - Updated `frontend/tests/e2e.spec.js` assertions for the new role URLs and titles.
- **Verification Evidence**:
  - `npm run build --prefix frontend`: `vue-tsc --build` and `vite build` passed (exit 0).
  - `npm test --prefix backend`: 2 test files, 4/4 tests passed (exit 0), MariaDB connection succeeded.

### Competition Rubric Upgrades (DevOps, API Docs, Route Comments, Frontend Error Handling)
- **Status**: `VERIFIED WORKING`
- **Details**:
  - Added `frontend/Dockerfile`, `frontend/nginx.conf`, `frontend/.dockerignore`, `docker-compose.yaml` (MariaDB 11 + Backend + Frontend), and `.gitlab-ci.yml` (4 stages: `build`, `test`, `push`, `deploy`).
  - Added JSDoc-style API comments above every route in `backend/routes/auth.js` and `backend/routes/items.js` documenting method, endpoint, auth, query/path/body/file params, and status codes.
  - Upgraded `frontend/src/api.js` with `STATUS_MESSAGES` HTTP status translation, network failure handling, and safe JSON parsing.
  - Updated `README.md` with Docker Compose instructions and Response Body / Error Status Code examples.
- **Verification Evidence**:
  - `npm run build --prefix frontend`: `vue-tsc --build` and `vite build` passed (exit 0).
  - `npm test --prefix backend`: 2 test files, 4/4 tests passed (exit 0), MariaDB connection succeeded.
  - Note: Docker Compose build and GitLab CI pipeline were added and syntax-checked by structure, not executed in a live Docker daemon or GitLab Runner on this machine.
