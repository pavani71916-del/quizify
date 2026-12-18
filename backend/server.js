
import { createServer } from "http";
import { Server } from "socket.io";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import liveQuizRoutes from "./routes/liveQuizRoutes.js";

import registerLiveQuiz from "./socket/liveQuiz.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: true,
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

connectDB();

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/live-quizzes", liveQuizRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Quizify Backend is Healthy"
  });
});

// SOCKET.IO LIVE QUIZ
registerLiveQuiz(io);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Quizify Server running on port ${PORT}`);
  console.log("Quizify Live Quiz Socket.IO is ready");
});
