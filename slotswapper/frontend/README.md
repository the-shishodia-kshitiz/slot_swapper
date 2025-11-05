# SlotSwapper Frontend (Next.js + Tailwind)
This is the upgraded frontend for SlotSwapper built with Next.js (App Router), Tailwind CSS, and lucide-react icons.
It is written in JavaScript and pre-wired to the backend at `http://localhost:5000/api`.

## Setup
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Run dev server:
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000

## Notes
- The app expects the backend API to be available at `http://localhost:5000/api`.
- Auth tokens are stored in `localStorage` and sent as `Bearer` token for protected routes.
