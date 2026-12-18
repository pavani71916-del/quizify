
import LiveQuizResult from "../models/LiveQuizResult.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Quiz from "../models/Quiz.js";
import User from "../models/User.js";

const sessions = new Map();

// GENERATE UNIQUE SIX-DIGIT PIN
const generatePin = () => {
  let pin;

  do {
    pin = String(Math.floor(100000 + Math.random() * 900000));
  } while (sessions.has(pin));

  return pin;
};

// VERIFY JWT AND GET USER
const getUserFromToken = async (token) => {
  if (!token) {
    throw new Error("Authentication token required. Please login first.");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

// GET SESSION BY PIN
const getSession = (pin) => {
  const session = sessions.get(String(pin));

  if (!session) {
    throw new Error("Invalid or expired PIN");
  }

  return session;
};

// SEND PUBLIC QUESTION
const publicQuestion = (question, index, total) => ({
  index,
  total,
  questionText: question.questionText,
  options: question.options
});

// SEND LEADERBOARD
const sendLeaderboard = (io, session) => {
  const leaderboard = [...session.participants.values()]
    .map((participant) => ({
      name: participant.name,
      score: participant.score,
      answered: participant.answered
    }))
    .sort((a, b) => b.score - a.score);

  io.to(session.pin).emit("live-leaderboard", leaderboard);
};

// SAVE FINAL RESULTS AND FINISH QUIZ
const finishQuiz = async (io, session) => {
  if (session.timer) {
    clearTimeout(session.timer);
    session.timer = null;
  }

  if (session.status === "completed") return;

  session.status = "completed";

  const sortedParticipants = [...session.participants.values()]
    .sort((a, b) => b.score - a.score);

  const leaderboard = sortedParticipants.map((participant) => ({
    name: participant.name,
    score: participant.score,
    answered: participant.answered
  }));

  try {
    const participants = sortedParticipants.map((participant, index) => ({
      userId: participant.userId,
      participantKey: participant.key,
      name: participant.name,
      email: participant.email,
      score: participant.score,
      correctAnswers: Math.round(participant.score / 10),
      totalQuestions: session.quiz.questions.length,
      rank: index + 1
    }));

    await LiveQuizResult.create({
      pin: session.pin,
      quiz: session.quiz._id,
      host: session.hostId,
      quizTitle: session.quiz.title,
      participants,
      completedAt: new Date()
    });

    console.log(
      `Live Quiz ${session.pin} results saved to MongoDB`
    );

  } catch (error) {
    console.error(
      "Live Quiz result saving failed:",
      error.message
    );
  }

  io.to(session.pin).emit("live-finished", {
    quizTitle: session.quiz.title,
    leaderboard
  });
};

// START QUESTION AND TIMER
const startQuestionTimer = (io, session) => {
  if (session.timer) {
    clearTimeout(session.timer);
  }

  const questionDuration = 30;

  session.endsAt = Date.now() + questionDuration * 1000;

  io.to(session.pin).emit("live-question", {
    ...publicQuestion(
      session.quiz.questions[session.questionIndex],
      session.questionIndex,
      session.quiz.questions.length
    ),
    endsAt: session.endsAt
  });

  session.timer = setTimeout(async () => {
    if (session.status !== "running") return;

    io.to(session.pin).emit("live-timer", {
      questionIndex: session.questionIndex,
      remaining: 0
    });

    sendLeaderboard(io, session);

    session.questionIndex += 1;

    if (session.questionIndex >= session.quiz.questions.length) {
      await finishQuiz(io, session);
    } else {
      session.participants.forEach((participant) => {
        participant.answered = false;
      });

      startQuestionTimer(io, session);
    }
  }, questionDuration * 1000);
};

// REGISTER SOCKET EVENTS
export default function registerLiveQuiz(io) {

  io.on("connection", (socket) => {

    // CREATE LIVE QUIZ SESSION
    socket.on(
      "create-session",
      async ({ quizId } = {}, callback = () => {}) => {
        try {
          const host = await getUserFromToken(
            socket.handshake.auth?.token
          );

          if (!["host", "admin"].includes(host.role)) {
            throw new Error("Only hosts can create live sessions");
          }

          if (!mongoose.isValidObjectId(quizId)) {
            throw new Error("Invalid quiz ID");
          }

          const quiz = await Quiz.findById(quizId);

          if (!quiz) {
            throw new Error("Quiz not found");
          }

          if (
            host.role !== "admin" &&
            quiz.createdBy.toString() !== host._id.toString()
          ) {
            throw new Error("You can only host your own quizzes");
          }

          if (!quiz.questions?.length) {
            throw new Error("This quiz has no questions");
          }

          const pin = generatePin();

          const hostToken =
            `${Date.now()}_${Math.random().toString(36).slice(2)}`;

          const session = {
            pin,
            hostId: host._id.toString(),
            hostSocketId: socket.id,
            hostToken,
            quiz,
            participants: new Map(),
            status: "waiting",
            questionIndex: 0,
            timer: null,
            endsAt: null
          };

          sessions.set(pin, session);

          socket.join(pin);

          callback({
            ok: true,
            pin,
            hostToken
          });

        } catch (error) {
          callback({
            ok: false,
            message: error.message
          });
        }
      }
    );

    // HOST REJOIN
    socket.on(
      "host-rejoin",
      ({ pin, hostToken } = {}, callback = () => {}) => {
        try {
          const session = getSession(pin);

          if (session.hostToken !== hostToken) {
            throw new Error("Invalid host session token");
          }

          session.hostSocketId = socket.id;

          socket.join(session.pin);

          callback({
            ok: true,
            status: session.status,
            quizTitle: session.quiz.title
          });

        } catch (error) {
          callback({
            ok: false,
            message: error.message
          });
        }
      }
    );

    // STUDENT JOIN SESSION
    socket.on(
      "join-session",
      async ({ pin } = {}, callback = () => {}) => {
        try {
          const session = getSession(pin);

          if (session.status !== "waiting") {
            throw new Error("This quiz has already started");
          }

          // VERIFY LOGGED-IN STUDENT USING JWT
          const user = await getUserFromToken(
            socket.handshake.auth?.token
          );

          if (user.role !== "student") {
            throw new Error("Only students can join live quizzes");
          }

          const participantKey = user._id.toString();

          const participant = {
            key: participantKey,
            userId: user._id,
            name: user.name,
            email: user.email,
            score: 0,
            answered: false,
            socketId: socket.id
          };

          session.participants.set(participantKey, participant);

          // SAVE PARTICIPANT KEY FOR ANSWER SUBMISSION
          socket.data.participantKey = participantKey;
          socket.data.liveQuizPin = session.pin;

          socket.join(session.pin);

          const participants = [
            ...session.participants.values()
          ].map((p) => ({
            name: p.name,
            score: p.score
          }));

          io.to(session.pin).emit(
            "participant-joined",
            participants
          );

          callback({
            ok: true,
            message: "Joined live quiz successfully"
          });

          socket.emit("join-success", {
            message: "Successfully joined the quiz"
          });

        } catch (error) {
          callback({
            ok: false,
            message: error.message
          });

          socket.emit("join-error", error.message);
        }
      }
    );

    // HOST START QUIZ
    socket.on(
      "start-session",
      ({ pin, hostToken } = {}, callback = () => {}) => {
        try {
          const session = getSession(pin);

          if (session.hostToken !== hostToken) {
            throw new Error("Host authorization failed");
          }

          if (session.status !== "waiting") {
            throw new Error("Quiz has already started");
          }

          if (session.participants.size === 0) {
            throw new Error(
              "Wait for at least one participant to join"
            );
          }

          session.status = "running";
          session.questionIndex = 0;

          session.participants.forEach((participant) => {
            participant.score = 0;
            participant.answered = false;
          });

          io.to(session.pin).emit("quiz-started", {
            quizTitle: session.quiz.title
          });

          startQuestionTimer(io, session);

          callback({ ok: true });

        } catch (error) {
          callback({
            ok: false,
            message: error.message
          });
        }
      }
    );

    // STUDENT SUBMIT ANSWER
    socket.on(
      "submit-answer",
      ({ pin, questionIndex, answer } = {}, callback = () => {}) => {
        try {
          const session = getSession(pin);

          if (session.status !== "running") {
            throw new Error("Quiz is not running");
          }

          if (String(pin) !== socket.data.liveQuizPin) {
            throw new Error("You have not joined this quiz");
          }

          if (questionIndex !== session.questionIndex) {
            throw new Error("This question is no longer active");
          }

          // USE VERIFIED STUDENT ID
          const participantKey = socket.data.participantKey;

          const participant =
            session.participants.get(participantKey);

          if (!participant) {
            throw new Error("Join the quiz first");
          }

          if (participant.socketId !== socket.id) {
            throw new Error("This session is active on another connection");
          }

          if (participant.answered) {
            throw new Error("Answer already submitted");
          }

          const question =
            session.quiz.questions[session.questionIndex];

          const correct =
            String(answer).trim().toLowerCase() ===
            String(question.correctAnswer).trim().toLowerCase();

          participant.answered = true;

          if (correct) {
            participant.score += 10;
          }

          callback({
            ok: true,
            correct,
            message: correct
              ? "Correct answer!"
              : "Incorrect answer"
          });

          io.to(session.pin).emit("live-progress", {
            answered: [
              ...session.participants.values()
            ].filter((p) => p.answered).length,

            total: session.participants.size
          });

          sendLeaderboard(io, session);

        } catch (error) {
          callback({
            ok: false,
            message: error.message
          });
        }
      }
    );

    // HOST NEXT QUESTION
    socket.on(
      "host-next-question",
      async ({ pin, hostToken } = {}, callback = () => {}) => {
        try {
          const session = getSession(pin);

          if (session.hostToken !== hostToken) {
            throw new Error("Host authorization failed");
          }

          if (session.status !== "running") {
            throw new Error("Quiz is not running");
          }

          if (session.timer) {
            clearTimeout(session.timer);
            session.timer = null;
          }

          session.questionIndex += 1;

          if (
            session.questionIndex >= session.quiz.questions.length
          ) {
            await finishQuiz(io, session);

          } else {
            session.participants.forEach((participant) => {
              participant.answered = false;
            });

            startQuestionTimer(io, session);
          }

          callback({ ok: true });

        } catch (error) {
          callback({
            ok: false,
            message: error.message
          });
        }
      }
    );

    // DISCONNECT
    socket.on("disconnect", () => {
      // Keep participant records so temporary disconnections
      // do not erase their scores.
    });

  });
}
