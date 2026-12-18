
import mongoose from "mongoose";

const participantResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    participantKey: {
      type: String,
      default: ""
    },
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      default: ""
    },
    score: {
      type: Number,
      default: 0
    },
    correctAnswers: {
      type: Number,
      default: 0
    },
    totalQuestions: {
      type: Number,
      default: 0
    },
    rank: {
      type: Number,
      default: 0
    }
  },
  { _id: false }
);

const liveQuizResultSchema = new mongoose.Schema(
  {
    pin: {
      type: String,
      required: true,
      index: true
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    quizTitle: {
      type: String,
      required: true
    },
    participants: {
      type: [participantResultSchema],
      default: []
    },
    completedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

const LiveQuizResult = mongoose.model(
  "LiveQuizResult",
  liveQuizResultSchema
);

export default LiveQuizResult;
