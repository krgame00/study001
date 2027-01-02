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

### UI & Functional Polish (Admin Panel, Inline Validation, Quick Filters, 404 Page)
- **Status**: `VERIFIED WORKING`
- **Details**:
  - Added Admin-only Backend APIs `GET /api/users` (`backend/routes/auth.js`) and `POST /api/categories` (`backend/routes/items.js`) plus 2 RBAC integration tests (`INT-003`, `INT-004` in `backend/tests/integration.test.js`).
  - Created `frontend/src/views/NotFoundView.vue` and added catch-all `/:pathMatch(.*)*` route in `frontend/src/router/index.js`.
  - Added brand header and inline field validation to `frontend/src/views/LoginView.vue` and `frontend/src/views/RegisterView.vue`.
  - Added Admin 2-column management panel (Add Category + Users list) and Quick Filter pills (`ทั้งหมด`, `งานของฉัน`, `รอดำเนินการ`, `เสร็จสิ้นแล้ว`) in `frontend/src/views/DashboardView.vue` and `frontend/src/assets/main.css`.
  - Updated `README.md` API reference tables.
- **Verification Evidence**:
  - `npm run build --prefix frontend`: `vue-tsc --build` and `vite build` passed (exit 0).
  - `npm test --prefix backend`: 2 test files, 6/6 tests passed (exit 0), MariaDB connection succeeded.

### Task Management Page Polish (1-Click Status Toggle, Collapsible Create Form, Created Date, Page Title)
- **Status**: `VERIFIED WORKING`
- **Details**:
  - Updated `frontend/index.html` language (`th`) and title (`ระบบบริหารจัดการงาน (TaskOps)`).
  - Updated `frontend/src/views/DashboardView.vue` and `frontend/src/assets/main.css` with collapsible `+ เพิ่มงานใหม่` form, 1-click `toggleCompleted(item)` status pill, `วันที่สร้าง` column, and `.cat-tag` / `.file-link` badges.
  - Updated `frontend/tests/e2e.spec.js` `E2E-002` to click `+ เพิ่มงานใหม่` before filling the form.
- **Verification Evidence**:
  - `npm run build --prefix frontend`: `vue-tsc --build` and `vite build` passed (exit 0).

### DBeaver Guide Enhancement (Foreign Keys, ER Diagram, DDL Export)
- **Status**: `DOCUMENTED`
- **Details**: Added Foreign Key binding steps (`items.user_id -> users.id`, `items.category_id -> categories.id`), ER Diagram verification (Step 6), and `Generate SQL -> DDL` export to `database/init.sql` (Step 7) in `GUIDE.md` Section 1.1.

### Full GUIDE.md Synchronization
- **Status**: `VERIFIED & DOCUMENTED`
- **Details**: Synced `GUIDE.md` with all latest repository files including `backend/routes/auth.js` (`GET /api/users` + JSDoc), `backend/routes/items.js` (`POST /api/categories` + JSDoc), `frontend/src/api.js` (`STATUS_MESSAGES`), `frontend/src/router/index.js` (`/admin`, `/officer`, `/staff`, 404), `frontend/src/views/NotFoundView.vue`, `frontend/src/views/LoginView.vue`, `frontend/src/views/RegisterView.vue`, `frontend/src/views/DashboardView.vue` (Admin panel, quick filters, 1-click status toggle, collapsible create form), `frontend/index.html`, `frontend/src/assets/main.css`, `backend/tests/integration.test.js`, `frontend/tests/e2e.spec.js`, `frontend/Dockerfile`, `frontend/nginx.conf`, `docker-compose.yaml`, `.gitlab-ci.yml`, updated Mermaid diagrams, and updated checklist.

### Exam Cheat Sheet (EXAM-LITE.md)
- **Status**: `DOCUMENTED`
- **Details**: Rewrote `EXAM-LITE.md` with beginner-friendly, readable formatting (1 statement per line, exact PowerShell setup commands, concise `npm create vue@latest` prompts including newer checkbox UI and skipping experimental features, plain-Thai role descriptions per file, stage verification checkpoints, and FK naming tips in DBeaver). Updated with compact CSS, the 5 UI upgrades, unified create/edit form in `DashboardView.vue` with `:key="form.id || 'new'"` on the file input to clear stale filenames, preserved `STATUS_MESSAGES` HTTP error mapping in `api.js` (rubric 4.6-14), shared `login(page)` helper in Playwright E2E test (`4.3`), and concise Git Branch Strategy checklist (`4.7`). Following end-to-end dry run in `Lite`, added 5 refinements: explicit DDL paste + category seed `INSERT` and DB name consistency note in `1.6`, missing `src/assets/`/`src/views/` folder note in `3.3`, exact 3-command Chromium Playwright run block in `4.3`, `FROM node:22-alpine` with Registry version note in `4.4`, and Section `4.8` checklist for the 16 points from `README.md` and Draw.io diagrams.

### Beginner Study Guide (STUDY-EXPLAIN.md)
- **Status**: `DOCUMENTED`
- **Details**: Created `STUDY-EXPLAIN.md` explaining architecture, DB terms, every Backend/Frontend file, Vue 3 directives, HTTP status codes, test types, DevOps concepts, and 6 judge Q&A answers in plain Thai.

### Draw.io Template Diagrams (Part 4: 11 Points)
- **Status**: `DOCUMENTED & XML VERIFIED`
- **Details**:
  - Created `docs/diagrams/4.1-flows-and-usecase.drawio` (5 pages: `Login Flow`, `Admin Flow`, `User1 (Officer) Flow`, `User2 (Staff) Flow`, `Usecase Diagram`).
  - Created `docs/diagrams/4.2-class-diagram.drawio` (1 page: `Class Diagram` matching `users`, `items`, `categories` schema and backend methods).
  - Created `docs/diagrams/4.3-ui-wireframes.drawio` (5 pages: `1. Login Screen`, `2. Main Dashboard`, `3. Admin Screen`, `4. User1 Officer Screen`, `5. User2 Staff Screen`).
- **Verification Evidence**: Strict UTF-8 XML parse via PowerShell exited 0 with zero errors (`5 pages`, `1 page`, `5 pages` = 11 pages total).

### Incident 4: Blank White Screen on `/` (Vue Router 4 Infinite Redirect)
- **Status**: `VERIFIED RESOLVED`
- **Root Cause**: Both `F:\Projects\antigravity\Lite\frontend\src\router\index.js` and `EXAM-LITE.md` defined `{ path: '/:pathMatch(.*)*', redirect: '/' }` without an explicit `{ path: '/' }` route. Route redirect runs before `router.beforeEach`, causing `/` to match `/:pathMatch(.*)*` and redirect to `/` infinitely so `<RouterView />` rendered blank.
- **Resolution**: Added `{ path: '/', component: DashboardView, meta: { requiresAuth: true } }` before the catch-all redirect in both `F:\Projects\antigravity\Lite\frontend\src\router\index.js` and `EXAM-LITE.md`.

### Short Version (EXAM-LITE) Promoted to `main`
- **Status**: `VERIFIED & READY TO PUSH`
- **Backup**: Created local backup branch `archive-full` pointing to the prior full version (`800e009`) before updating `main`.
- **Cleanup & Updates**:
  - Removed unused full-version and TypeScript-only files (`backend/server.js`, `frontend/src/views/NotFoundView.vue`, `frontend/env.d.ts`, `frontend/tsconfig*.json`, `frontend/vite.config.ts`, `frontend/test-results/`), and cleared sample upload binaries while keeping `backend/uploads/.gitkeep`.
  - Replaced `backend/` source, tests (`unit.test.js`, `integration.test.js`), and `Dockerfile` (`node:22-alpine`) with the clean `EXAM-LITE` short version using consistent `node-jwt` DB naming (aligned with `database/init.sql` and `docker-compose.yaml`).
  - Replaced `frontend/` with the clean JS `EXAM-LITE` short version (`vite.config.js`, `index.html`, `package.json`, `package-lock.json`, compact CSS, `STATUS_MESSAGES` in `api.js`, root route fix in `router/index.js`, unified create/edit form with `:key="form.id || 'new'"`, shared `login(page)` helper in `tests/e2e.spec.js`), keeping `frontend/Dockerfile` and `frontend/nginx.conf`.
  - Synced `README.md` with the short-version API routes, `MariaDB / MySQL` setup, `npm run test:e2e`, `docs/diagrams/` (3 Draw.io files), `EXAM-LITE.md`, and `STUDY-EXPLAIN.md`.
- **Verification Evidence**:
  - `npm install` (frontend): removed 34 unused TypeScript packages, 0 vulnerabilities, lockfile synced for `npm ci`.
  - `npm test --prefix backend`: 2 test files (`unit.test.js`, `integration.test.js`), **4/4 passed** (exit 0).
  - `npm run build --prefix frontend`: `vite build` passed (exit 0, 28 modules transformed in 369ms).

### Generated Thai PDF Documentation (`docs/pdf/`)
- **Status**: `REDESIGNED (FLAT COVER + PASTEL PALETTE + ENLARGED TEXT), GENERATED & VISUALLY VERIFIED`
- **Files**:
  - `docs/pdf/EXAM-LITE-STUDY-GUIDE.pdf` (51 pages, 965,618 bytes) — combines Thai-commented `EXAM-LITE.md` (with expanded click-by-click DBeaver Foreign Key guide + SQL fallback, 3 competition-day safeguards, `bcryptjs`, CSS named colors, inline per-file Git checkpoints, and Git Commit/Branch table) and `STUDY-EXPLAIN.md`.
  - `docs/pdf/TASKOPS-SYSTEM-AND-API-DOC.pdf` (7 pages, 313,204 bytes) — combines `README.md`, `database/init.sql`, and summary of all 3 Draw.io files (11 tabs).
  - `docs/pdf/EXAM-LITE.pdf` (53 pages, 2,248,369 bytes) — updated user-supplied 53-page print edition including CSS named colors, Section `4.4.1` (`frontend/Dockerfile` + `nginx.conf`), and expanded Section `4.8` diagrams/`README.md` template.
- **Design Specs (single flat cover + restored pastel palette + enlarged typography)**:
  - Single flat solid `#1e3a8a` cover card (`.cover`, no `linear-gradient`, no bottom stripe) and flat solid `#0f172a` part banners (no left accent stripe), with running header/footer (`TaskOps — รายการที่ 58 DevOps (ส่วนที่ 4)` and `หน้า X / Y`).
  - Restored pastel palette: 6 pastel `.color-legend` pills (`#eef2ff`, `#eff6ff`, `#ecfdf5`, `#fffbeb`, `#fdf2f8`, `#dcfce7`), pastel `h2` stage banners with 6px colored left edges and translucent light `h2 code`, pastel `#eff6ff` blockquote, lavender `#eef2ff` inline `code`, pastel-tinted `.code-card` borders/bodies with vibrant headers, dark `#0f172a` terminal cards (`#4ade80` comments), green italic Thai comments (`#15803d`), safe YAML key matching, `ul.task-list`/`li.task-item` without doubled bullets, and solid `#1e3a8a` table headers with `#f1f5f9` zebra rows.
  - Enlarged typography for reading: `15px` body, `26px` cover title, `18px` `h2`, `16px` `h3`, `13px` inline `code` / code cards / Terminal commands / tables, `buf.length > 15` tall-card pagination threshold, `13mm 11mm 14mm 11mm` A4 margins.
  - Code font switched from `Cascadia Code` to `'Consolas', 'Cascadia Mono', 'Courier New', monospace` with `font-variant-ligatures: none; font-feature-settings: "liga" 0, "calt" 0, "dlig" 0;` so `!==`, `===`, `=>`, `<!--`, and `-->` render as literal ASCII characters instead of merged symbols (`≢`, `≡`, `⇒`).
- **Verification Evidence**:
  - PowerShell regex scan of `build-pdfs.mjs` returned `GRADIENT_CHECK_CLEAN` (zero `linear-gradient`).
  - Visually inspected rendered `page_image` outputs via `read_file` for `EXAM-LITE-STUDY-GUIDE.pdf` (pages 12, 13, 20, 21, 25, and 26; `51` pages total) and `TASKOPS-SYSTEM-AND-API-DOC.pdf` (page 1; `7` pages total). Confirmed literal `===`, `!==`, `=>`, `<!--`, and `-->` render cleanly with zero merged ligature glyphs and CSS named colors render cleanly in Section `3.3`.

### CSS Named Colors Refactor (No Hex Codes to Memorize)
- **Status**: `VERIFIED & READY TO COMMIT`
- **Details**: Replaced all hex color codes in `frontend/src/assets/main.css`, `frontend/src/views/DashboardView.vue` (`color: gray`), and matching Sections `3.3` and `3.9` of `EXAM-LITE.md` with standard CSS named colors (`whitesmoke`, `darkslategray`, `white`, `lightgray`, `silver`, `royalblue`, `crimson`, `seagreen`, `gray`, `mistyrose`, `darkred`, `honeydew`, `darkgreen`, `aliceblue`, `navy`, `lightcyan`, `lightgreen`, `wheat`, `brown`).
- **Verification Evidence**:
  - PowerShell regex scan of `frontend/src/assets/main.css` and `frontend/src/views/*.vue` for `#[0-9a-fA-F]{3,6}` returned `ZERO_HEX_HITS`.
  - `npm run build --prefix frontend`: `vite build` passed (exit 0, `28` modules in `277ms`, `1.80 kB` CSS / `112.87 kB` JS).
  - `EXAM-LITE-STUDY-GUIDE.pdf` regenerated (`51` pages, `965,618` bytes) and visually checked on pages 20 and 21.
  - **Wording cleanup**: Removed all 11 occurrences of `ไม่ต้องติ๊ก` (6 in `EXAM-LITE.md`, 5 in `GUIDE.md`) so nullable columns simply omit `Not Null` (verified `ZERO_HITS` across `*.md` and `docs/*.md`, regenerated `EXAM-LITE-STUDY-GUIDE.pdf`).

### Competition-Day Safeguards (`bcryptjs`, Node/dotenv Notes) & Git Branch Guide
- **Status**: `VERIFIED & READY TO COMMIT`
- **Details**:
  - Replaced native `bcrypt` with pure-JS `bcryptjs` in `backend/package.json`, `backend/package-lock.json`, `backend/routes/auth.js`, `EXAM-LITE.md` (`2.1`, `2.4`), and `GUIDE.md` so Windows and Docker Alpine builds never hit C++ compilation errors.
  - Added 3 competition-day notes to `EXAM-LITE.md`: Section `2.1` (Node.js Template `3.4.2.6` + `bcryptjs`), Section `2.6` (`require('dotenv').config()` if `.env` is mandated), and Section `3.1` (`node -v` check vs Template Vue.js `3.4.2.7` when Node < 22).
  - Expanded Section `4.7 Git Branch Strategy` in `EXAM-LITE.md` with Conventional Commit format, `.gitignore` safety reminder, file-group commit table, and final `devops` -> `main` merge/verification block.
  - Added 26 inline per-file `git add` / `git commit` / `git push` checkpoints directly between every file section in `EXAM-LITE.md` (from `.gitignore` init through `1.6`, `2.1`–`2.6`, `3.1`–`3.9`, `4.1`–`4.6`, and `4.8`), including stage-end merges into `main` so `backend/` stays on disk when branching `frontend`.
- **Verification Evidence**:
  - `npm test --prefix backend`: 2 test files (`unit.test.js`, `integration.test.js`), **4/4 passed** (`810ms`, exit 0).
  - `npm run build --prefix frontend`: `vite build` passed (exit 0, `28` modules in `145ms`, `1.80 kB` CSS / `112.88 kB` JS).
  - `EXAM-LITE-STUDY-GUIDE.pdf` regenerated (`52` pages, `1,132,316` bytes) and visually checked on pages 6, 7, 22, and 23.

### Incident 5: DBeaver `node-jwt4` `errno: 150` When Saving `items`
- **Status**: `DIAGNOSED (READ-ONLY CHECK; USER DB UNTOUCHED)`
- **Evidence**:
  - `SHOW TABLES` in `node-jwt4` returned only `categories` (table `users` does not exist yet).
  - `SHOW ENGINE INNODB STATUS` (`LATEST FOREIGN KEY ERROR`): `Create table 'node-jwt4'.'items' with foreign key 'fk_items_user' constraint failed. Referenced table 'node-jwt4'.'users' not found in the data dictionary.`
- **Resolution Guidance**: Create and save (`Ctrl + S` > `Persist`) table `users` inside `node-jwt4` first, refresh `node-jwt4` (`F5`) to confirm both `categories` and `users` exist, then save `items`.

### Thai Explanatory Code Comments (Full Codebase & `EXAM-LITE.md`)
- **Status**: `COMPLETED & VERIFIED`
- **Details**: Added concise plain-Thai explanatory comments across all 20 code/config files without changing runtime logic or selectors (7 Backend & Test files, 10 Frontend & E2E files, and 3 DevOps files: `backend/Dockerfile`, `docker-compose.yaml`, `.gitlab-ci.yml`). Synced all 20 code blocks inside `EXAM-LITE.md` (plus expanded click-by-click DBeaver Foreign Key guide and 2-line SQL fallback in Section `1.5`) and regenerated both PDFs.
- **Verification Evidence**: `npm test --prefix backend` passed **4/4** (exit 0, 934ms) and `npm run build --prefix frontend` passed (`vite build`, exit 0, 28 modules in 181ms; exact same bundle sizes `1.80 kB` CSS / `112.88 kB` JS).

### Ultra-Lite Safe 25+ Guide (`EXAM-ULTRA-LITE.md` & `docs/pdf/`)
- **Status**: `VERIFIED 24/24 & GENERATED (EXISTING REPO FILES UNTOUCHED)`
- **Details**:
  - Based on the official competition site check (`https://kisaragiz.site/neaft/`, With-IoT rubric Part 4 = 50 pts), built a standalone 14-file (`401` total lines including blanks) Ultra-Lite app in scratch (`scratch/ultra-lite-test`) cutting file upload (`-3`), pagination (`-1`), and automated tests (`-2`) while closing 5 judge traps (role-scoped `GET /items` & `?search=`, 4-arg JSON error handler for `{bad json`, backend `403` on `user2` delete, `novalidate` client-side checks, and offline error handling).
  - Real test caught stale green `.alert-ok` banner staying visible beside the red offline error banner in `DashboardView.vue`; fixed by setting `ok.value = ''` inside `load()` `catch` (zero added lines, stays `88` lines).
  - Created standalone `EXAM-ULTRA-LITE.md` (updated to plain `if / else` readable edition: **14 files / 502 lines** — `items.js` `99`, `DashboardView.vue` `153`, Backend `197`, Frontend `305`, plus 3-round typing guide and full 24-item verification table; prior 401-line compact edition preserved in Git commits `5734c14` and `947d327`), rebuilt our generated pastel PDF at `docs/pdf/EXAM-ULTRA-LITE-STUDY-GUIDE.pdf` (30 pages, 693,301 bytes, flat solid `#1e3a8a` cover, pastel palette, enlarged text, ligatures disabled), and updated the user-supplied print edition at `docs/pdf/EXAM-ULTRA-LITE.pdf` to the 33-page 502-line edition (1,657,866 bytes; prior 30-page 401-line edition preserved in commit `947d327`) without touching `backend/`, `frontend/`, `EXAM-LITE.md`, or existing PDFs.
- **Verification Evidence**:
  - Isolated MariaDB (`node-jwt-ultra-test`, dropped after run) + Express (`PORT=3100`) + Vite build/preview (`4173`) + headless Playwright Chromium passed **24/24** assertions on both the prior 401-line edition and the plain `if / else` 502-line edition (`2` setup/server checks, `12` API checks, `2` build/preview checks, `8` UI checks including 0 overflow at `1280x800`/`768x1024`/`375x812` and offline recovery, `0` uncaught page errors).
  - Visually inspected `docs/pdf/EXAM-ULTRA-LITE-STUDY-GUIDE.pdf` (pages 1–3, 11–13, and 25–30; `30` pages total) confirming flat solid cover, exact `502`/`197`/`305`/`99`/`153` line counts, literal `===`/`!==`/`=>`/`<!--`/`-->`, and all 24 `PASS` rows.
