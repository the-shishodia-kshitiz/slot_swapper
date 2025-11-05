# SlotSwapper — Peer-to-peer Time-slot Swapping App (Minimal Implementation)

## Overview
This repository contains a minimal full-stack implementation of **SlotSwapper**: users can create calendar events, mark them as *SWAPPABLE*, view other users' swappable slots, and request swaps. The backend is **Node.js + Express** with **SQLite (Sequelize ORM)**. The frontend is a simple **React** app.

This deliverable focuses on correctness of swap logic, JWT authentication, and the API endpoints requested. The UI is intentionally minimal to keep the project compact and easy to run locally.

## Design choices / assumptions
- SQLite used for simplicity and easy local setup.
- JWT authentication; token must be sent as `Authorization: Bearer <token>` in protected requests.
- Event `status` is a simple string with values: `BUSY`, `SWAPPABLE`, `SWAP_PENDING`.
- SwapRequest has statuses: `PENDING`, `ACCEPTED`, `REJECTED`.
- When a swap is accepted owners (`userId`) of the two Event rows are exchanged and both events set to `BUSY`.
- There is no calendar UI; events are listed with ISO timestamps. This is to prioritize backend correctness and a working demo UI.

## Setup & Run (local)
### Backend
1. Open a terminal and `cd backend`
2. Run `npm install`
3. Start the server: `npm start`
   - Server listens on port `4000` by default.
   - On first run it will create `database.sqlite` in the backend folder.

### Frontend (development)
1. Open a new terminal and `cd frontend`
2. Run `npm install`
3. Start the frontend: `npm start`
   - The React app expects the backend at `http://localhost:4000`.
   - If using a different host/port, update `src/App.js` API base URL accordingly.

## API Endpoints (summary)

| Method | Path | Description |
|---|---:|---|
| POST | /api/signup | Signup with `{name,email,password}`. Returns `{token,user}` |
| POST | /api/login | Login with `{email,password}`. Returns `{token,user}` |
| GET | /api/me | Get profile (requires Bearer token) |
| POST | /api/events | Create event `{title,startTime,endTime,status?}` |
| GET | /api/events | Get current user's events |
| PUT | /api/events/:id | Update event (owner only) |
| DELETE | /api/events/:id | Delete event (owner only) |
| GET | /api/swappable-slots | Get other users' events where status == SWAPPABLE |
| POST | /api/swap-request | Create swap request `{mySlotId,theirSlotId}` |
| GET | /api/swap-requests | List incoming/outgoing requests |
| POST | /api/swap-response/:requestId | Respond `{accept: true/false}` (must be toUser of request) |

### Notes about swap logic
- When creating a swap request, server verifies both slots exist and are SWAPPABLE.
- Both involved events are set to `SWAP_PENDING` to prevent double-offers.
- If rejected, both events revert to `SWAPPABLE` and request becomes `REJECTED`.
- If accepted, the two events swap owners (`userId` values are exchanged) and both are set to `BUSY`; request is `ACCEPTED`.

## Run tests (none included)
This minimal implementation does not include automated tests. If you want tests, I can add a test suite that focuses on swap-response logic.

## Challenges & Further Improvements
- Concurrency: The simple implementation swaps owners sequentially; in production you'd use DB transactions/locking to prevent race conditions.
- Real-time notifications: Could add WebSockets (Socket.io) so users receive instant notifications.
- Frontend: Expand with a calendar view (FullCalendar), better forms, validation, and nicer UX.
- Deployment: Add Dockerfile and docker-compose for one-command local startup.

---
If you'd like, I can:
- Add unit tests for the swap logic.
- Provide a Postman collection or OpenAPI spec.
- Improve frontend UX or add real-time notifications.