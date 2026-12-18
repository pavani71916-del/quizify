
import Quiz from "../models/Quiz.js";

// Validate questions
const validateQuestions = (questions) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    return "At least one question is required";
  }

  for (const question of questions) {
    if (
      !question.questionText ||
      typeof question.questionText !== "string"
    ) {
      return "Every question must have questionText";
    }

    if (
      !Array.isArray(question.options) ||
      question.options.length < 2
    ) {
      return "Every question must have at least two options";
    }

    if (
      typeof question.correctAnswer !== "string" ||
      !question.options.includes(question.correctAnswer)
    ) {
      return "Correct answer must match one of the question options";
    }
  }

  return null;
};

const validateRandomSettings = (randomQuestions, questionLimit, total) => {
  if (typeof randomQuestions !== "boolean") {
    return "Invalid random question setting";
  }

  if (!randomQuestions) return null;

  if (
    !Number.isInteger(Number(questionLimit)) ||
    Number(questionLimit) < 1 ||
    Number(questionLimit) > total
  ) {
    return `Random question count must be between 1 and ${total}`;
  }

  return null;
};

// CREATE QUIZ
export const createQuiz = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      duration,
      questions,
      difficulty = "Beginner",
      randomQuestions = false,
      questionLimit = 0
    } = req.body;

    if (
      !title ||
      !category ||
      !Number.isFinite(Number(duration)) ||
      Number(duration) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid title, category and duration are required"
      });
    }

    if (!["Beginner", "Intermediate", "Advanced"].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty level"
      });
    }

    const questionError = validateQuestions(questions);

    if (questionError) {
      return res.status(400).json({
        success: false,
        message: questionError
      });
    }

    const randomError = validateRandomSettings(
      randomQuestions,
      Number(questionLimit),
      questions.length
    );

    if (randomError) {
      return res.status(400).json({
        success: false,
        message: randomError
      });
    }

    const quiz = await Quiz.create({
      title: title.trim(),
      description,
      category,
      duration: Number(duration),
      difficulty,
      randomQuestions,
      questionLimit: randomQuestions ? Number(questionLimit) : 0,
      questions,
      createdBy: req.user.id
    });

    const safeQuiz = await Quiz.findById(quiz._id)
      .select("-questions.correctAnswer")
      .populate("createdBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Quiz created successfully",
      quiz: safeQuiz
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET ALL QUIZZES
export const getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .select("-questions.correctAnswer")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET QUIZ BY ID
export const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .select("-questions.correctAnswer")
      .populate("createdBy", "name email");

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    return res.status(200).json({
      success: true,
      quiz
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// UPDATE QUIZ
export const updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    if (quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this quiz"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "duration",
      "questions",
      "difficulty",
      "randomQuestions",
      "questionLimit"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    if (
      updateData.duration !== undefined &&
      (
        !Number.isFinite(Number(updateData.duration)) ||
        Number(updateData.duration) <= 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration must be a positive number"
      });
    }

    if (updateData.duration !== undefined) {
      updateData.duration = Number(updateData.duration);
    }

    const difficulty = updateData.difficulty ?? quiz.difficulty;

    if (!["Beginner", "Intermediate", "Advanced"].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty level"
      });
    }

    if (updateData.questions !== undefined) {
      const questionError = validateQuestions(updateData.questions);

      if (questionError) {
        return res.status(400).json({
          success: false,
          message: questionError
        });
      }
    }

    const finalQuestions = updateData.questions ?? quiz.questions;
    const randomQuestions =
      updateData.randomQuestions ?? quiz.randomQuestions ?? false;
    const questionLimit =
      updateData.questionLimit ?? quiz.questionLimit ?? 0;

    const randomError = validateRandomSettings(
      randomQuestions,
      Number(questionLimit),
      finalQuestions.length
    );

    if (randomError) {
      return res.status(400).json({
        success: false,
        message: randomError
      });
    }

    if (updateData.randomQuestions === false) {
      updateData.questionLimit = 0;
    } else if (randomQuestions) {
      updateData.questionLimit = Number(questionLimit);
    }

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .select("-questions.correctAnswer")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Quiz updated successfully",
      quiz: updatedQuiz
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// DELETE QUIZ
export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found"
      });
    }

    if (quiz.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this quiz"
      });
    }

    await Quiz.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Quiz deleted successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
