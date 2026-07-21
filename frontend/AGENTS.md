# Frontend (Kanban Studio demo)

Pure Next.js client demo. No backend yet. State lives in React memory and resets on refresh.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4
- `@dnd-kit` for drag and drop
- Vitest + Testing Library (unit), Playwright (e2e)

## Run / test

```bash
npm install
npm run dev
npm run test:unit
npm run test:e2e
```

## Layout

- `src/app/` — `layout.tsx`, `page.tsx` (renders `KanbanBoard`), `globals.css` (brand CSS variables)
- `src/components/` — board UI
  - `AuthGate.tsx` — login gate + session bootstrap
  - `LoginForm.tsx` — sign-in form
  - `KanbanBoard.tsx` — state, DnD context, rename / add / delete handlers
  - `KanbanColumn.tsx` — column droppable + rename + new card form
  - `KanbanCard.tsx` — sortable card + remove
  - `KanbanCardPreview.tsx` — drag overlay
  - `NewCardForm.tsx` — add card (title + details)
- `src/lib/kanban.ts` — `BoardData` types, `initialData`, `moveCard`, `createId`
- `src/lib/api.ts` — auth fetch helpers
- `tests/kanban.spec.ts` — Playwright e2e
- Unit tests colocated as `*.test.ts(x)`

## Domain model

```ts
Card: { id, title, details }
Column: { id, title, cardIds: string[] }
BoardData: { columns: Column[], cards: Record<string, Card> }
```

Default columns (fixed for MVP): Backlog, Discovery, In Progress, Review, Done.

## Current behavior

- Sign-in gate via `AuthGate` (`/api/login`, `/api/me`, `/api/logout`)
- Rename columns (inline)
- Drag cards within/across columns
- Add cards; delete cards
- Log out from the board header
- **No card edit UI yet** (title/details are set at create time only) — product requires edit; add when wiring persistence (plan Part 7)
- **No board API or AI sidebar yet**

## Branding

CSS variables in `globals.css` match root `AGENTS.md` colors (`--accent-yellow`, `--primary-blue`, `--secondary-purple`, `--navy-dark`, `--gray-text`).

## Integration notes (later parts)

- Static export is enabled (`output: "export"`); Docker builds `out/` and FastAPI serves it
- Auth uses cookie session against `/api/*` on the same origin
- Replace in-memory `useState(initialData)` with `GET`/`PUT /api/board`
- Add AI chat sidebar without abandoning this board model
