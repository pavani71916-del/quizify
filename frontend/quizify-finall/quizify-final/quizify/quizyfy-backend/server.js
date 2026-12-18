require("dotenv").config();

console.log("MongoDB URI loaded:", !!process.env.MONGO_URI);
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const crypto = require("crypto");

const connectDB = require("./config/db");
const Quiz = require("./models/Quiz");
const Result = require("./models/Result");
const quizRoutes = require("./routes/quizRoutes");
const resultRoutes = require("./routes/resultRoutes");

const app = express();
const server = http.createServer(app);
const allowedOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const io = new Server(server, { cors: { origin: allowedOrigin, methods: ["GET", "POST"] } });
app.use(cors({ origin: allowedOrigin }));
app.use(express.json());
app.use("/api/quizzes", quizRoutes);
app.use("/api/results", resultRoutes);
app.get("/", (_req, res) => res.send("Quizify Backend Server is Running!"));
app.get("/health", (_req, res) => res.json({ ok: true }));

// Prototype live sessions are held in memory. Restarting the backend ends active rooms.
const sessions = new Map();
const QUESTION_SECONDS = Math.max(5, Number(process.env.LIVE_QUESTION_SECONDS) || 20);
const makePin = () => String(Math.floor(100000 + Math.random() * 900000));
const publicQuestion = (question, index, total, timeLimit = QUESTION_SECONDS) => ({
  index, total,
  questionText: question.questionText,
  options: question.options,
  timeLimit
});
const leaderboardFor = (session) => [...session.students.values()]
  .map((s) => ({ name: s.name, score: s.score, answered: s.answers.length }))
  .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

function clearTimer(session) {
  if (session.timer) clearInterval(session.timer);
  session.timer = null;
}
function broadcastQuestion(pin, session) {
  const q = session.quiz.questions[session.questionIndex];
  if (!q) return finishSession(pin, session);
  session.questionSeconds = Math.max(10, Math.floor(((Number(session.quiz.duration) || 10) * 60) / session.quiz.questions.length));
  session.questionEndsAt = Date.now() + session.questionSeconds * 1000;
  io.to(pin).emit("live-question", {
    ...publicQuestion(q, session.questionIndex, session.quiz.questions.length, session.questionSeconds),
    endsAt: session.questionEndsAt
  });
  clearTimer(session);
  session.timer = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((session.questionEndsAt - Date.now()) / 1000));
    io.to(pin).emit("live-timer", { remaining, questionIndex: session.questionIndex });
    if (remaining <= 0) advanceQuestion(pin, session);
  }, 1000);
}
async function finishSession(pin, session) {
  clearTimer(session);
  session.status = "completed";
  const leaderboard = leaderboardFor(session);
  io.to(pin).emit("live-finished", { leaderboard, quizTitle: session.quiz.title });
  // Save each participant's server-calculated score once.
  for (const student of session.students.values()) {
    if (student.saved) continue;
    student.saved = true;
    try {
      await Result.create({
        studentName: student.name,
        studentEmail: student.email || `${student.name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@live.quizify.local`,
        quizId: session.quiz._id,
        quizTitle: session.quiz.title,
        score: Math.round((student.score / session.quiz.questions.length) * 100),
        totalQuestions: session.quiz.questions.length,
        status: "Completed"
      });
    } catch (err) { console.error("Could not save live result:", err.message); }
  }
}
function advanceQuestion(pin, session) {
  if (session.status !== "running") return;
  clearTimer(session);
  session.questionIndex += 1;
  if (session.questionIndex >= session.quiz.questions.length) return void finishSession(pin, session);
  broadcastQuestion(pin, session);
}

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("create-session", async (payload, ack = () => {}) => {
    try {
      const quizId = typeof payload === "object" ? payload.quizId : null;
      if (!quizId || !mongoose.isValidObjectId(quizId)) return ack({ ok: false, message: "Select a valid quiz first." });
      const quiz = await Quiz.findById(quizId).lean();
      if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) return ack({ ok: false, message: "Quiz not found or has no questions." });
      let pin = makePin();
      while (sessions.has(pin)) pin = makePin();
      const hostToken = crypto.randomBytes(32).toString("hex");
      const session = { pin, hostId: socket.id, hostToken, quiz, participants: new Map(), students: new Map(), status: "waiting", questionIndex: -1, timer: null, questionEndsAt: null };
      sessions.set(pin, session);
      socket.join(pin);
      socket.data.hostPin = pin;
      ack({ ok: true, pin, hostToken, quizTitle: quiz.title });
      console.log("Live session created:", pin, quiz.title);
    } catch (err) { console.error(err); ack({ ok: false, message: "Unable to create live session." }); }
  });

  socket.on("host-rejoin", ({ pin, hostToken } = {}, ack = () => {}) => {
    const s = sessions.get(String(pin));
    if (!s || !hostToken || s.hostToken !== hostToken) return ack({ ok: false, message: "Host verification failed. Return to the host dashboard and create a new session." });
    s.hostId = socket.id; socket.data.hostPin = s.pin; socket.join(s.pin);
    socket.emit("participant-joined", [...s.participants.values()]);
    if (s.status === "running") {
      socket.emit("quiz-started", { quizTitle: s.quiz.title, totalQuestions: s.quiz.questions.length });
      socket.emit("live-question", { ...publicQuestion(s.quiz.questions[s.questionIndex], s.questionIndex, s.quiz.questions.length, s.questionSeconds), endsAt: s.questionEndsAt });
    }
    if (s.status === "completed") socket.emit("live-finished", { leaderboard: leaderboardFor(s), quizTitle: s.quiz.title });
    ack({ ok: true, status: s.status });
  });

  socket.on("join-session", ({ pin, studentName, studentEmail } = {}, ack = () => {}) => {
    const s = sessions.get(String(pin));
    if (!s) return ack({ ok: false, message: "Invalid or expired quiz PIN." });
    const name = String(studentName || "").trim().slice(0, 60);
    if (!name) return ack({ ok: false, message: "Please enter your name." });
    const clientKey = String(socket.handshake.auth?.participantKey || socket.id);
    let student = s.students.get(clientKey);
    if (s.status !== "waiting" && !student) return ack({ ok: false, message: "This quiz has already started. New participants cannot join." });
    if (!student) {
      student = { clientKey, socketId: socket.id, name, email: String(studentEmail || "").trim().toLowerCase(), score: 0, answers: [], saved: false };
      s.students.set(clientKey, student);
    } else {
      student.socketId = socket.id;
      if (student.email && !student.email.includes("@live.quizify.local")) student.email = student.email;
    }
    s.participants.set(clientKey, { id: clientKey, name: student.name });
    socket.data.pin = s.pin; socket.data.clientKey = clientKey; socket.join(s.pin);
    io.to(s.hostId).emit("participant-joined", [...s.participants.values()]);
    if (s.status === "running") {
      socket.emit("quiz-started", { quizTitle: s.quiz.title, totalQuestions: s.quiz.questions.length });
      socket.emit("live-question", { ...publicQuestion(s.quiz.questions[s.questionIndex], s.questionIndex, s.quiz.questions.length, s.questionSeconds), endsAt: s.questionEndsAt });
    } else if (s.status === "completed") {
      socket.emit("live-finished", { leaderboard: leaderboardFor(s), quizTitle: s.quiz.title });
    }
    ack({ ok: true, message: s.status === "waiting" ? "Successfully joined the quiz!" : "Reconnected to your live quiz.", status: s.status });
  });

  socket.on("start-session", ({ pin, hostToken } = {}, ack = () => {}) => {
    const s = sessions.get(String(pin));
    if (!s || s.hostId !== socket.id || s.hostToken !== hostToken) return ack({ ok: false, message: "Only the session host can start this quiz." });
    if (s.status !== "waiting") return ack({ ok: false, message: "This quiz has already started." });
    s.status = "running"; s.questionIndex = 0;
    io.to(s.pin).emit("quiz-started", { quizTitle: s.quiz.title, totalQuestions: s.quiz.questions.length });
    broadcastQuestion(s.pin, s);
    ack({ ok: true });
  });

  socket.on("submit-answer", ({ pin, questionIndex, answer } = {}, ack = () => {}) => {
    const s = sessions.get(String(pin));
    const student = s?.students.get(socket.data.clientKey);
    if (!s || s.status !== "running" || !student || socket.data.pin !== s.pin) return ack({ ok: false, message: "You are not an active participant." });
    if (questionIndex !== s.questionIndex) return ack({ ok: false, message: "This question is no longer active." });
    if (Date.now() > s.questionEndsAt) return ack({ ok: false, message: "Time is up." });
    if (student.answers.some((a) => a.questionIndex === questionIndex)) return ack({ ok: false, message: "Your answer has already been recorded." });
    const q = s.quiz.questions[questionIndex];
    const correct = String(answer).trim() === String(q.correctAnswer).trim();
    if (correct) student.score += 1;
    student.answers.push({ questionIndex, answer: String(answer), correct });
    ack({ ok: true, correct, score: student.score });
    io.to(s.hostId).emit("live-progress", { answered: [...s.students.values()].filter(x => x.answers.some(a => a.questionIndex === questionIndex)).length, total: s.students.size });
    io.to(s.pin).emit("live-leaderboard", leaderboardFor(s));
  });

  socket.on("host-next-question", ({ pin, hostToken } = {}, ack = () => {}) => {
    const s = sessions.get(String(pin));
    if (!s || s.hostId !== socket.id || s.hostToken !== hostToken) return ack({ ok: false, message: "Only the host can move to the next question." });
    advanceQuestion(s.pin, s); ack({ ok: true });
  });

  socket.on("disconnect", () => {
    const pin = socket.data.pin;
    const s = pin && sessions.get(pin);
    if (s && socket.data.clientKey) {
      const student = s.students.get(socket.data.clientKey);
      if (student && student.socketId === socket.id) {
        student.socketId = null;
        s.participants.delete(socket.data.clientKey);
        io.to(s.hostId).emit("participant-joined", [...s.participants.values()]);
      }
    }
    console.log("Socket disconnected:", socket.id);
  });
});

async function startServer() {
  try {
    await connectDB();
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log(`Quizify server running on port ${PORT}; Socket.IO ready.`));
  } catch (error) { console.error("Server startup failed:", error); process.exit(1); }
}
startServer();
