# Quizify live quiz implementation

## What is included
- Host selects a quiz stored in MongoDB before creating a session.
- Backend creates a unique six-digit PIN and validates student joins.
- Socket.IO broadcasts participant changes and quiz state.
- Host starts the quiz; questions are sent without `correctAnswer`.
- Each question has a server-controlled countdown (default 20 seconds; set `LIVE_QUESTION_SECONDS` to change it).
- Students submit one answer per question. The backend checks it against the stored correct answer.
- Host can advance early; otherwise the server advances when the timer expires.
- Server-calculated scores are sent in the final leaderboard and saved to MongoDB Results.

## Setup (Windows)
1. Keep your original folder as a backup and extract this ZIP.
2. Create `quizyfy-backend/.env` using `.env.example`. Set your own MongoDB connection string; never share this file.
3. In a terminal, run `cd quizyfy-backend`, `npm install`, then `npm run dev`.
4. In another terminal, run `cd quizify-frontend`, `npm install`, then `npm run dev`.
5. Open the Vite URL. The host selects a quiz, generates a PIN, and opens the waiting room. Students enter that PIN from the Student Dashboard.

## Important limitations
- Live session state is in server memory. Restarting the backend ends active rooms.
- This project does not yet implement authenticated host/student identities. The host socket owns its session while connected, but production deployment requires login-backed authorization, rate limiting, HTTPS, and persistent session storage.
- Timer is a shared server countdown of 20 seconds per question, not the quiz document's overall duration field.
- Final results are stored using the existing Result model. If an email is not provided, a synthetic local email is generated for compatibility with the required schema.
- A real multi-browser test with your MongoDB database is required after installing dependencies and configuring `.env`.
