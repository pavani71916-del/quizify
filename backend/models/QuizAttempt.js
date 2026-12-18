
import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },

  selectedAnswer: {
    type: String,
    required: true
  },

  isCorrect: {
    type: Boolean,
    required: true
  }
});

const quizAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true
    },

    // Questions assigned to this particular student
    selectedQuestionIds: {
      type: [{
        type: mongoose.Schema.Types.ObjectId
      }],
      default: []
    },

    startedAt: {
      type: Date,
      default: Date.now
    },

    submittedAt: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["in-progress", "submitted", "expired"],
      default: "in-progress"
    },

    answers: {
      type: [answerSchema],
      default: []
    },

    score: {
      type: Number,
      required: true,
      default: 0
    },

    totalQuestions: {
      type: Number,
      required: true
    },

    percentage: {
      type: Number,
      required: true,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const QuizAttempt = mongoose.model(
  "QuizAttempt",
  quizAttemptSchema
);

export default QuizAttempt;