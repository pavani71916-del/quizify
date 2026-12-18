const express = require("express");
const router = express.Router();

const Quiz = require("../models/Quiz");

// CREATE a new quiz
router.post("/", async (req, res) => {
    try {
        const newQuiz = new Quiz(req.body);
        const savedQuiz = await newQuiz.save();

        res.status(201).json({
            message: "Quiz created successfully",
            quiz: savedQuiz
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// GET all quizzes
router.get("/", async (req, res) => {
    try {
        const quizzes = await Quiz.find();

        res.status(200).json(quizzes);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET a quiz by ID
router.get("/:id", async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json(quiz);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// UPDATE a quiz
router.put("/:id", async (req, res) => {
    try {
        const updatedQuiz = await Quiz.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedQuiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json({
            message: "Quiz updated successfully",
            quiz: updatedQuiz
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE a quiz
router.delete("/:id", async (req, res) => {
    try {
        const deletedQuiz = await Quiz.findByIdAndDelete(req.params.id);

        if (!deletedQuiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        res.status(200).json({
            message: "Quiz deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;