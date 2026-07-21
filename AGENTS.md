# The Project Management MVP web app

## Business Requirements

This project is building a Project Management App. Key features:
- A user can sign in
- When signed in, the user sees a Kanban board representing their project
- The Kanban board has fixed columns that can be renamed
- The cards on the Kanban board can be moved with drag and drop, and edited
- There is an AI chat feature in a sidebar; the AI is able to create / edit / move one or more cards

## Limitations

For the MVP, there will only be a user sign in (hardcoded to 'user' and 'password') but the database will support multiple users for future.

For the MVP, there will only be 1 Kanban board per signed in user.

For the MVP, this will run locally (in a docker container)

## Technical Decisions

- NextJS frontend (static export), Python FastAPI backend serving the static site at `/` and APIs under `/api/*`
- Everything packaged into one Docker container
- Use `uv` as the package manager for Python in the Docker container
- Use OpenRouter for AI calls. `OPENROUTER_API_KEY` is in `.env` in the project root
- Use `openai/gpt-oss-20b:free` as the model
- Use SQLite local database, creating a new DB if it does not exist
- Start and stop server scripts for Mac, PC, Linux in `scripts/`
- App listens on host port **8000**

## Decisions (locked defaults)

These fill gaps from planning Q&A. Prefer simplicity. Change only if the user overrides.

### Product

- **Columns:** Exactly five, fixed IDs matching the frontend demo: Backlog, Discovery, In Progress, Review, Done. Rename titles only; no add/remove columns.
- **Cards:** `id`, `title`, `details`. UI supports create, edit, delete, and drag-and-drop move. AI may create / edit / move / delete via board updates.
- **Board shape:** Same as `BoardData` in `frontend/src/lib/kanban.ts` (columns + cards map).
- **AI updates:** Structured output with `reply` (string) and optional `board` (full `BoardData` replacement, or null). No patch/delta protocol.
- **Chat history:** Kept in the frontend only for the session; sent with each chat request. Not stored in SQLite for MVP.

### Auth

- Credentials: username `user`, password `password` only.
- Session: HTTP-only cookie set by `POST /api/login`; cleared by `POST /api/logout`.
- Protect board and AI routes with that session.

### Data

- SQLite file at `/data/app.db` inside the container; mount a Docker volume so data survives rebuilds.
- Schema (detail in `docs/DATABASE.md` during Part 5): `users` + `boards` with one JSON blob (`data_json`) per user’s board.
- On first init: seed user `user` and the demo `initialData` board.

### Packaging

- Next.js `output: "export"`; FastAPI serves `frontend/out`.
- Single container; start/stop scripts manage build/run/stop on port 8000.

## Starting Point

A working MVP of the frontend has been built and is already in `frontend/`. This is not yet designed for the Docker setup. It is a pure frontend-only demo. See `frontend/AGENTS.md`.

## Color Scheme

- Accent Yellow: `#ecad0a` - accent lines, highlights
- Blue Primary: `#209dd7` - links, key sections
- Purple Secondary: `#753991` - submit buttons, important actions
- Dark Navy: `#032147` - main headings
- Gray Text: `#888888` - supporting text, labels

## Coding standards

1. Use latest versions of libraries and idiomatic approaches as of today
2. Keep it simple - NEVER over-engineer, ALWAYS simplify, NO unnecessary defensive programming. No extra features - focus on simplicity.
3. Be concise. Keep README minimal. IMPORTANT: no emojis ever
4. When hitting issues, always identify root cause before trying a fix. Do not guess. Prove with evidence, then fix the root cause.

## Working documentation

All documents for planning and executing this project will be in the `docs/` directory.
Review `docs/PLAN.md` before proceeding. Do not write application code until the user approves the plan.
