# Zyra — Counselor Student Action Center

A full-stack mini feature that helps a counselor quickly understand a student's priorities, tasks, unread messages, and urgency level.

---

## Project Structure

```
zyra-assessment/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── students.ts       # GET /students/:id/action-center
│   │   │   └── tasks.ts          # PATCH /tasks/:taskId/status
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts   # Request ID attachment + central error handler
│   │   │   └── requestLogger.ts  # Structured request logging
│   │   ├── data/
│   │   │   └── mockData.ts       # In-memory mock data (students, tasks, messages)
│   │   └── index.ts              # Express app entry point
│   ├── tests/
│   │   └── actionCenter.test.ts  # Integration tests (Jest + Supertest)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── StudentProfile.tsx # Student info, GPA, enrollment status
│   │   │   ├── TaskList.tsx       # Sortable task list with inline status update
│   │   │   ├── MessageBadge.tsx   # Message list with unread count
│   │   │   └── UrgencyBadge.tsx   # Computed urgency indicator
│   │   ├── hooks/
│   │   │   └── useActionCenter.ts # TanStack Query: fetch + mutation
│   │   ├── store/
│   │   │   └── taskStore.ts       # Zustand: optimistic updating task IDs
│   │   ├── test/
│   │   │   ├── setup.ts
│   │   │   └── ActionCenter.test.tsx
│   │   ├── types.ts
│   │   └── App.tsx
│   └── package.json
└── README.md
```

---

## Setup & Run

### Prerequisites

- Node.js 18+
- npm 9+

### Backend

```bash
cd backend
npm install
npm run dev        # starts on http://localhost:3001
```

To build for production:

```bash
npm run build
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # starts on http://localhost:5173
```

The Vite dev server proxies `/students` and `/tasks` to `http://localhost:3001`, so no CORS configuration is needed during development.

---

## API Contract

### `GET /students/:id/action-center`

Returns a student's full action-center payload.

**Path params:** `id` — student ID (e.g. `stu_001`)

**Response 200:**
```json
{
  "student": {
    "id": "stu_001",
    "name": "Maya Patel",
    "email": "maya.patel@school.edu",
    "grade": 11,
    "gpa": 3.2,
    "counselorId": "csl_001",
    "enrollmentStatus": "at_risk"
  },
  "tasks": [ /* Task[] */ ],
  "messages": [ /* Message[] */ ],
  "unreadCount": 2,
  "urgencyLevel": "urgent"
}
```

**`urgencyLevel` logic:**
- `"urgent"` — any open task has `priority: "urgent"`
- `"high"` — any open task has `priority: "high"` (and none are urgent)
- `"normal"` — otherwise

**Response 404:**
```json
{ "error": { "message": "Student with id \"stu_999\" not found", "requestId": "..." } }
```

---

### `PATCH /tasks/:taskId/status`

Updates a task's status.

**Path params:** `taskId` — task ID (e.g. `tsk_001`)

**Request body:**
```json
{ "status": "todo" | "in_progress" | "completed" }
```

**Response 200:**
```json
{ "task": { /* updated Task */ } }
```

**Response 400** — missing or invalid `status` field  
**Response 404** — task not found

All error responses include a `requestId` for traceability.

---

## Architecture Notes

### Backend

**Express + TypeScript (CommonJS)**

The backend is a straightforward Express app with three layers:

1. **Middleware** — `attachRequestId` stamps every request with a UUID (returned as `X-Request-Id` header). `requestLogger` logs method, path, status, duration, and request ID on response finish. `errorHandler` is the last middleware and formats all thrown errors consistently.

2. **Routes** — `students.ts` handles the read path: it joins students, tasks, and messages from in-memory mock data and computes `urgencyLevel` and `unreadCount` before responding. `tasks.ts` handles the write path: it validates the incoming status against an allowlist and mutates the in-memory array (simulating a DB write).

3. **Data** — `mockData.ts` holds the exact mock data as mutable arrays. In a real system this would be replaced by MongoDB queries.

**Why CommonJS?** The existing `tsconfig.json` used `module: nodenext` which requires `.js` extensions on all imports. Switching to CommonJS + `moduleResolution: node` removes that friction and is compatible with Jest/ts-jest without extra config.

### Frontend

**React 19 + Vite + TypeScript**

- **TanStack React Query** manages all server state. `useActionCenter` fetches the full action-center payload and caches it per student ID. `useUpdateTaskStatus` runs the PATCH mutation and invalidates the cache on success, triggering a background refetch.

- **Zustand** (`taskStore`) tracks which task IDs are currently being updated. This gives immediate visual feedback (the select is disabled and shows "Saving…") while the mutation is in flight, without needing to thread mutation state through props.

- **Component breakdown:** `StudentProfile` is a pure display component. `TaskList` sorts tasks by priority (urgent → low), separates open from completed (completed tasks are in a collapsible `<details>`), and renders a `TaskCard` per task. `MessageBadge` renders the message list with unread items visually highlighted. `UrgencyBadge` maps the computed urgency level to a colour-coded badge.

- **Accessibility:** All interactive elements have labels. Status selects use `aria-busy` during updates. Loading and error states use `role="status"` and `role="alert"` respectively. Completed tasks use a native `<details>`/`<summary>` for keyboard-accessible disclosure.

### Performance Decisions & Tradeoffs

| Decision | Rationale | Tradeoff |
|---|---|---|
| `staleTime: 30s` on queries | Avoids redundant refetches when switching between students and back | Data can be up to 30s stale; acceptable for a counselor dashboard |
| In-memory mock data (mutable array) | Simple, zero-dependency persistence for the assessment | Not thread-safe; resets on server restart; would be replaced by MongoDB in production |
| Single `/action-center` endpoint | One round-trip loads everything the page needs | Over-fetches if only tasks or only messages are needed; a GraphQL or field-selection approach would be more efficient at scale |
| Zustand for updating task IDs | Lightweight client state without prop drilling | Overkill for this scale; `useState` in `TaskCard` would also work, but Zustand demonstrates the pattern asked for |
| Vite proxy in dev | No CORS config needed during development | Requires the backend to be running; in production, a reverse proxy (nginx, Cloud Run ingress) would handle this |

---

## Running Tests

### Backend (Jest + Supertest)

```bash
cd backend
npm test
```

8 integration tests covering:
- `GET /students/:id/action-center` — happy path, unread count, 404, request ID header
- `PATCH /tasks/:taskId/status` — status update, invalid status, missing body, 404

### Frontend (Vitest + Testing Library)

```bash
cd frontend
npm test
```

8 component tests covering:
- Loading spinner
- Student name, urgency badge, task titles, message badge
- Error state
- Student switching via nav
