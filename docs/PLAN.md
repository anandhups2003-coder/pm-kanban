# Project plan

Status: Parts 1–4 complete (Docker host verify still pending if Docker Desktop is not installed).

This plan expands the 10 parts below into checklists, tests, and success criteria. Locked product/tech defaults live in the root `AGENTS.md` (Decisions section).

---

## Part 1: Plan

Enrich planning docs, document the existing frontend, and get sign-off.

### Checklist

- [x] Review root `AGENTS.md` and this plan
- [x] Lock sensible defaults for unspecified decisions (see root `AGENTS.md`)
- [x] Write detailed checklists, tests, and success criteria for Parts 2–10
- [x] Create `frontend/AGENTS.md` describing the existing demo
- [x] User reviews and approves this plan

### Tests / verification

- User confirms the Decisions section in root `AGENTS.md` is acceptable
- User confirms Parts 2–10 scope and order

### Success criteria

- Plan and defaults are approved; no application code written yet

---

## Part 2: Scaffolding

Docker + FastAPI backend + start/stop scripts. Serve a hello-world page and a sample API.

### Checklist

- [x] Add `Dockerfile` (multi-stage optional later; single image is fine for MVP)
- [x] Add `backend/` with FastAPI app entrypoint
- [x] Serve a simple static HTML page at `/` (placeholder until frontend is wired)
- [x] Add `GET /api/health` returning JSON (e.g. `{"status":"ok"}`)
- [x] Add `GET /api/hello` returning JSON (e.g. `{"message":"hello"}`) for a browser-callable demo
- [x] Copy `.env` into the container (or pass `OPENROUTER_API_KEY` via env); do not commit secrets
- [x] Persist SQLite path ready (`/data/app.db` volume mount); DB file may be created in Part 6
- [x] Add `scripts/start` and `scripts/stop` for Mac, Windows, and Linux (or `.sh` / `.ps1` / `.bat` as needed)
- [x] Start scripts build/run the container and map host port **8000** → container 8000
- [x] Stop scripts stop/remove the running container cleanly
- [x] Minimal root `README.md` with how to start/stop

### Tests

- [x] Backend unit test: health endpoint returns 200 and expected JSON
- [x] Backend unit test: hello endpoint returns 200 and expected JSON
- [x] Backend unit test: index HTML served at `/`
- [x] Local smoke: uvicorn on :8000 — `/`, `/api/health`, `/api/hello` all 200
- [ ] Manual Docker: `scripts/start` → `http://localhost:8000/` (Docker not installed on this machine yet)
- [ ] Manual Docker: `scripts/stop` tears down the container

### Success criteria

- One command starts the app locally in Docker on port 8000 (scripts ready; needs Docker Desktop)
- Static HTML and at least one API call work end-to-end (verified via local uvicorn + pytest)
- Backend unit tests pass via `cd backend && uv run pytest`

---

## Part 3: Add in frontend

Statically build the Next.js app and serve it from FastAPI at `/`.

### Checklist

- [x] Configure Next.js `output: "export"` so `npm run build` writes to `frontend/out`
- [x] Dockerfile builds frontend then copies `out/` into the image for FastAPI to serve
- [x] FastAPI mounts static files at `/` (SPA-friendly: missing paths fall back carefully; this app is mostly `/`)
- [x] Keep `/api/*` routes on FastAPI (static must not shadow API)
- [x] Demo Kanban board visible at `/` with existing in-memory behavior
- [x] Apply brand color CSS variables already in the frontend (aligned with root `AGENTS.md`)

### Tests

- [x] Frontend unit tests still pass (`npm run test:unit` in `frontend/`)
- [x] Frontend e2e smoke still passes against the built static export (`serve out`)
- [x] Local smoke: FastAPI + `STATIC_DIR=frontend/out` → `/` shows Kanban Studio; `/api/health` ok
- [ ] Manual: Docker start → `/` shows Kanban Studio board (needs Docker Desktop)

### Success criteria

- Visiting `/` on the served app shows the demo Kanban UI (verified locally)
- API health still works alongside static assets

---

## Part 4: Fake user sign-in

Gate the Kanban behind login (`user` / `password`); support logout.

### Checklist

- [x] Login page (or overlay) at `/` when unauthenticated
- [x] `POST /api/login` accepts `{username, password}`; success sets an HTTP-only session cookie
- [x] Reject anything other than `user` / `password` with 401
- [x] `POST /api/logout` clears the session cookie
- [x] `GET /api/me` returns current user or 401 (for frontend bootstrap)
- [x] Frontend shows Kanban only when authenticated; logout returns to login
- [x] Protect Kanban-related API routes (from Part 6 onward) with the same session check (`get_current_user` dependency ready)

### Tests

- [x] Backend: login success sets cookie; bad credentials → 401
- [x] Backend: logout clears session; `/api/me` → 401 after logout
- [x] Frontend unit/integration: unauthenticated sees login; successful login shows board
- [x] Frontend: logout hides board and shows login again
- [x] E2E: auth + kanban flows against FastAPI-served static export
- [ ] Manual: full flow in Docker (needs Docker Desktop)

### Success criteria

- Cannot see the board without logging in (verified via unit + e2e)
- Logout works; dummy credentials are the only accepted login

---

## Part 5: Database modeling

Propose schema, document it, get sign-off before implementing persistence APIs.

### Checklist

- [ ] Write `docs/DATABASE.md` with schema and rationale
- [ ] Propose tables (sensible default):
  - `users` — `id`, `username` (unique), `password_hash` or plaintext MVP flag documented (prefer simple hash), `created_at`
  - `boards` — `id`, `user_id` (unique for MVP: one board per user), `data_json` (full `BoardData` JSON), `updated_at`
- [ ] Seed user `user` on first DB init (password matching login)
- [ ] Seed that user with the same initial board JSON as `frontend/src/lib/kanban.ts` `initialData`
- [ ] Document that column count/ids are fixed in the JSON; titles may change
- [ ] User signs off on `docs/DATABASE.md`

### Tests / verification

- Document reviewed; schema matches Decisions in root `AGENTS.md`

### Success criteria

- `docs/DATABASE.md` approved; no conflicting designs before Part 6

---

## Part 6: Backend Kanban API

CRUD-ish API for the signed-in user’s board; create DB if missing.

### Checklist

- [ ] On startup: create SQLite file/schema if absent; seed default user + board if needed
- [ ] `GET /api/board` — return current user’s `BoardData` JSON (auth required)
- [ ] `PUT /api/board` — replace board with validated `BoardData` (auth required)
- [ ] Validate shape lightly: columns array, cards map, ids consistent (keep validation simple)
- [ ] Do not allow creating a second board for the user

### Tests

- [ ] Unit: fresh DB is created and seeded
- [ ] Unit: get board returns seeded data for logged-in user
- [ ] Unit: put board persists and subsequent get returns update
- [ ] Unit: unauthenticated get/put → 401
- [ ] Unit: invalid payload → 422/400

### Success criteria

- Board read/write works via API against SQLite with tests green

---

## Part 7: Frontend + backend persistence

Frontend loads/saves the board through the API.

### Checklist

- [ ] On auth + mount: `GET /api/board` and render that data
- [ ] Persist on changes (debounce lightly or save on each discrete action — prefer save after each user action: move, rename, add, delete, edit)
- [ ] Add simple in-UI card edit (title + details) if not already present — required by product
- [ ] Loading and basic error display (keep minimal)
- [ ] Reload page → board state preserved

### Tests

- [ ] Integration/e2e: login → move card → reload → card still in new column
- [ ] Integration/e2e: add/rename/delete/edit persist across reload
- [ ] Frontend unit tests updated for API-backed board (mock fetch where needed)
- [ ] Manual Docker verification

### Success criteria

- App is a persistent single-board Kanban for the logged-in user

---

## Part 8: AI connectivity

Backend can call OpenRouter successfully.

### Checklist

- [ ] Read `OPENROUTER_API_KEY` from environment
- [ ] Small internal helper to call OpenRouter with model `openai/gpt-oss-20b:free`
- [ ] `POST /api/ai/ping` (or test-only path) that asks something trivial like `What is 2+2?` and returns the model text
- [ ] Clear error if API key missing

### Tests

- [ ] Unit: helper builds request correctly (mock HTTP)
- [ ] Integration (optional, keyed): live ping returns an answer containing `4` when key present
- [ ] Manual: ping works in Docker with `.env` mounted/passed

### Success criteria

- Proven OpenRouter round-trip from the backend

---

## Part 9: AI board-aware structured responses

Chat endpoint sends board JSON + question + history; model returns structured output.

### Checklist

- [ ] `POST /api/ai/chat` with body: `{ messages: [...], board: BoardData }`
- [ ] System/developer prompt instructs: answer the user; optionally return an updated board
- [ ] Use OpenRouter structured outputs / JSON schema roughly:
  - `reply` (string, required) — message to show the user
  - `board` (`BoardData` | null) — full replacement board when changes are needed, else null
- [ ] Conversation history is **not** stored in DB; client sends prior messages each request
- [ ] Auth required; optionally ignore client board and load from DB (prefer: use DB board as source of truth, apply returned board via same put logic)
- [ ] If `board` is non-null, persist it server-side and return `{ reply, board }`

### Tests

- [ ] Unit: mock model response with `board: null` → no DB write; reply returned
- [ ] Unit: mock model response with updated board → DB updated; returned board matches
- [ ] Unit: unauthenticated → 401
- [ ] Manual/keyed: ask to create a card; board updates in DB

### Success criteria

- Chat API returns reply + optional persisted board update via structured output

---

## Part 10: AI chat sidebar UI

Sidebar chat; apply board updates from the API automatically.

### Checklist

- [ ] Beautiful sidebar (brand colors) with message list + input
- [ ] Send user message → call `POST /api/ai/chat` with history + current board context as designed in Part 9
- [ ] Append assistant `reply` to the thread
- [ ] If response includes `board`, replace local board state (UI refreshes without full page reload)
- [ ] Basic busy/disabled state while waiting; show errors simply
- [ ] Sidebar usable on desktop; acceptable on smaller widths (no need for perfect mobile polish)

### Tests

- [ ] Frontend unit: mock chat response with board update refreshes board UI
- [ ] Frontend unit: reply-only response does not clear board
- [ ] E2E or manual: ask AI to move/create a card; board updates; reload still shows change
- [ ] Manual: chat UX looks consistent with Kanban Studio branding

### Success criteria

- Full MVP: login, persistent Kanban, AI sidebar that can create/edit/move cards via structured updates

---

## Out of scope (MVP)

- Multiple boards per user
- Adding/removing columns
- Real multi-user auth / registration / password reset
- Persisting chat history in the database
- Deploying beyond local Docker
- Card assignees, due dates, labels, attachments
