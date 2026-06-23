# TODO.md

## Phase 3 — Socket.IO Live Updates

- [ ] Backend: add Socket.IO ASGI dependencies to `backend/requirements.txt`
- [ ] Backend: wire an `AsyncServer` Socket.IO instance into FastAPI (`backend/app/main.py`)
- [ ] Backend: implement `join_project` to subscribe clients to `project_{project_id}` rooms
- [ ] Backend: in `POST /api/v1/rum/sessions` emit `rum_event` + `active_users` updates after DB commit
- [ ] Backend: ensure tenant isolation by using `project_id` derived from `X-RUM-API-KEY` only
- [ ] Frontend: add `socket.io-client`, connect to backend, and emit `join_project` with `project_id`
- [ ] Frontend: wire widget listeners:
  - [ ] `rum_event` → Live Activity Feed
  - [ ] `active_users` → Active Users widget
  - [ ] `performance_update` → Performance trends / Core Web Vitals widget (when ingestion exists)
  - [ ] Errors widget updates (when ingestion exists)
- [ ] Local verification:
  - [ ] dashboard updates without refresh
  - [ ] project A and project B updates are isolated (no data mix)

