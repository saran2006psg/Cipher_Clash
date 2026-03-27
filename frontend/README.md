<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# CyberQuest Challenge Portal Frontend

This frontend is integrated with the CyberSec event backend user APIs:

- Auth: signup, login, logout
- Question flow: current round questions and current sub-question progress
- Submissions: answer validation per current step
- Maintenance handling: explicit UX for backend 503 mode

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Create a local env file from the example by copying `.env.example` to `.env.local`.
3. Confirm the backend URL is configured in `.env.local`:
   `VITE_API_BASE_URL=https://cybersec-event-backend.onrender.com/api`
4. Run the app:
   `npm run dev`

## Notes

- Protected endpoints use `Authorization: Bearer <token>` automatically after login/signup.
- If backend responds with 503, the app shows a maintenance panel with retry.
- Admin endpoints are intentionally not used in this frontend flow.
