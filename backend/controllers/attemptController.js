
import mongoose from "mongoose";
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";

// START QUIZ
export const startQuizAttempt = async (req, res) => {
  try {
    const quizId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quiz ID"
      });
    }

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    if (!quiz.questions || quiz.questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "This quiz has no questions"
      });
    }

    if (!Number.isFinite(quiz.duration) || quiz.duration <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid quiz duration"
      });
    }

    let selectedQuestions = [...quiz.questions];

    if (quiz.randomQuestions) {
      const requestedCount = Number(quiz.questionLimit);

      if (
        !Number.isInteger(requestedCount) ||
        requestedCount < 1 ||
        requestedCount > quiz.questions.length
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid random question count"
        });
      }

      for (let i = selectedQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [selectedQuestions[i], selectedQuestions[j]] =
          [selectedQuestions[j], selectedQuestions[i]];
      }

      selectedQuestions = selectedQuestions.slice(0, requestedCount);
    }

    const selectedQuestionIds = selectedQuestions.map(
      question => question._id
    );

    const attempt = await QuizAttempt.create({
      user: req.user.id,
      quiz: quiz._id,
      selectedQuestionIds,
      startedAt: new Date(),
      submittedAt: null,
      status: "in-progress",
      totalQuestions: selectedQuestions.length
    });

    const safeQuestions = selectedQuestions.map(question => ({
      _id: question._id,
      questionText: question.questionText,
      options: question.options
    }));

    return res.status(201).json({
      success: true,
      message: "Quiz started successfully",
      attempt: {
        attemptId: attempt._id,
        quizId: quiz._id,
        quizTitle: quiz.title,
        category: quiz.category,
        difficulty: quiz.difficulty,
        duration: quiz.duration,
        totalQuestions: selectedQuestions.length,
        startedAt: attempt.startedAt,
        status: attempt.status,
        questions: safeQuestions
      }
    });

  } catch (error) {
    console.error("START QUIZ ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// SUBMIT QUIZ
export const submitQuizAttempt = async (req, res) => {
  try {
    const { answers, attemptId } = req.body;
    const quizId = req.params.id;

    if (!attemptId) {
      return res.status(400).json({
        success: false,
        message: "Attempt ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attempt ID"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quiz ID"
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be an array"
      });
    }

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    const attempt = await QuizAttempt.findOne({
      _id: attemptId,
      quiz: quiz._id,
      user: req.user.id
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Quiz attempt not found"
      });
    }

    if (attempt.status !== "in-progress") {
      return res.status(400).json({
        success: false,
        message: "This quiz attempt is already completed or expired"
      });
    }

    const elapsedTime =
      Date.now() - new Date(attempt.startedAt).getTime();

    const allowedTime = quiz.duration * 60 * 1000;

    if (elapsedTime > allowedTime) {
      attempt.status = "expired";
      await attempt.save();

      return res.status(400).json({
        success: false,
        message: "Quiz time has expired. Submission rejected."
      });
    }

    const selectedIds =
      attempt.selectedQuestionIds?.length > 0
        ? attempt.selectedQuestionIds.map(String)
        : quiz.questions.map(question => question._id.toString());

    const submittedIds = answers.map(answer =>
      String(answer?.questionId || "")
    );

    if (new Set(submittedIds).size !== answers.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate question answers are not allowed"
      });
    }

    let score = 0;
    const evaluatedAnswers = [];

    for (const answer of answers) {
      if (
        !answer ||
        typeof answer.questionId !== "string" ||
        typeof answer.selectedAnswer !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid answer format"
        });
      }

      if (!selectedIds.includes(answer.questionId)) {
        return res.status(400).json({
          success: false,
          message: "Question does not belong to this attempt"
        });
      }

      const question = quiz.questions.find(
        q => q._id.toString() === answer.questionId
      );

      if (!question || !question.options.includes(answer.selectedAnswer)) {
        return res.status(400).json({
          success: false,
          message: "Invalid selected answer"
        });
      }

      const isCorrect =
        answer.selectedAnswer === question.correctAnswer;

      if (isCorrect) score++;

      evaluatedAnswers.push({
        questionId: question._id,
        selectedAnswer: answer.selectedAnswer,
        isCorrect
      });
    }

    // Unanswered questions count as incorrect
    const totalQuestions = selectedIds.length;

    const percentage = Number(
      ((score / totalQuestions) * 100).toFixed(2)
    );

    attempt.answers = evaluatedAnswers;
    attempt.score = score;
    attempt.totalQuestions = totalQuestions;
    attempt.percentage = percentage;
    attempt.status = "submitted";
    attempt.submittedAt = new Date();

    await attempt.save();

    return res.status(200).json({
      success: true,
      message: "Quiz submitted successfully",
      result: {
        attemptId: attempt._id,
        quizTitle: quiz.title,
        score,
        totalQuestions,
        percentage,
        status: attempt.status,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt
      }
    });

  } catch (error) {
    console.error("SUBMIT QUIZ ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
