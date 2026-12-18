# Quizify – Final Live Quiz Integration

This package preserves the existing Quizify React/Vite frontend and Express/MongoDB backend and includes the live-session implementation.

## Included live quiz flow

1. Host selects a quiz loaded from MongoDB and creates a six-digit session PIN.
2. Backend validates the quiz and stores the active session in memory.
3. Students join using the PIN and a display name. A stable browser-session participant key prevents duplicate entries when the page is refreshed.
4. Host sees participant updates and starts the session.
5. Backend sends the active question and its end timestamp to everyone in the room. Correct answers are not sent to the browser.
6. Backend controls the per-question countdown (based on quiz duration divided across its questions) and advances automatically when time expires. Host can also move to the next question.
7. Students submit one answer per question. The backend validates it, calculates the score, and broadcasts live leaderboard updates.
8. On completion, final leaderboard is broadcast and each participant's result is saved to MongoDB. Stored result score is a percentage.

## Setup

### 1. Backend

Open a terminal in `quizyfy-backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and set your own MongoDB connection string:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 2. Frontend

Open a second terminal in `quizify-frontend`:

```bash
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). If your frontend is hosted elsewhere, set `VITE_SOCKET_URL` in a frontend `.env` file to the backend URL before starting Vite.

## Two-browser test

1. Open the host dashboard in a normal browser window.
2. Select a quiz that has at least one question and generate a PIN.
3. Enter the host waiting room and keep it open.
4. Open a private/incognito window, open the student dashboard, enter the same PIN, and provide a student name (and optional email).
5. Confirm the host sees the participant. Repeat with another student if desired.
6. Click **Start Live Quiz** in the host room. Both browsers should receive the same question and countdown.
7. Submit an answer from the student browser. The host should see answer progress and both rooms should receive leaderboard updates.
8. Let the timer expire or use **Next question** as host. After the final question, confirm the final leaderboard and check the saved results through the existing reports/results pages or `GET /api/results`.

## Important limitations

- Live sessions are held in server memory. Restarting the backend clears active PINs and sessions.
- Host control is protected by a random session token returned at session creation and stored in that browser tab's `sessionStorage`. This is not a replacement for full user authentication/authorization.
- Student identity is a display name and optional email entered by the user; it is not verified authentication.
- The frontend dependency installation/build and a complete two-browser/MongoDB end-to-end run must be performed in the target Windows environment. In the preparation environment, `npm ci` timed out, so a successful Vite production build could not be confirmed here.
