
import QuestionBank from "../models/QuestionBank.js";

// ADD QUESTION
export const addQuestion = async (req, res) => {
  try {
    const {
      questionText,
      options,
      correctAnswer,
      category,
      difficulty
    } = req.body;

    if (
      !questionText?.trim() ||
      !Array.isArray(options) ||
      options.length < 2 ||
      !correctAnswer?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All question fields are required."
      });
    }

    const cleanOptions = options.map(option =>
      String(option).trim()
    );

    if (cleanOptions.some(option => !option)) {
      return res.status(400).json({
        success: false,
        message: "Options cannot be empty."
      });
    }

    if (!cleanOptions.includes(correctAnswer.trim())) {
      return res.status(400).json({
        success: false,
        message: "Correct answer must match one of the options."
      });
    }

    const question = await QuestionBank.create({
      questionText: questionText.trim(),
      options: cleanOptions,
      correctAnswer: correctAnswer.trim(),
      category: category.trim(),
      difficulty: difficulty || "Medium",
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Question added successfully.",
      question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ALL QUESTIONS
export const getAllQuestions = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    if (search) {
      filter.questionText = {
        $regex: search,
        $options: "i"
      };
    }

    const questions = await QuestionBank.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: questions.length,
      questions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE QUESTION
export const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID."
      });
    }

    const question = await QuestionBank.findById(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found."
      });
    }

    const {
      questionText,
      options,
      correctAnswer,
      category,
      difficulty
    } = req.body;

    const updatedOptions = options !== undefined
      ? options.map(option => String(option).trim())
      : question.options;

    const updatedAnswer = correctAnswer !== undefined
      ? correctAnswer.trim()
      : question.correctAnswer;

    if (
      updatedOptions.length < 2 ||
      updatedOptions.some(option => !option) ||
      !updatedOptions.includes(updatedAnswer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid options and correct answer."
      });
    }

    if (
      difficulty !== undefined &&
      !["Easy", "Medium", "Hard"].includes(difficulty)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty level."
      });
    }

    question.questionText = questionText?.trim() || question.questionText;
    question.options = updatedOptions;
    question.correctAnswer = updatedAnswer;
    question.category = category?.trim() || question.category;
    question.difficulty = difficulty || question.difficulty;

    await question.save();

    res.status(200).json({
      success: true,
      message: "Question updated successfully.",
      question
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// DELETE QUESTION
export const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid question ID."
      });
    }

    const question = await QuestionBank.findByIdAndDelete(id);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Question deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
