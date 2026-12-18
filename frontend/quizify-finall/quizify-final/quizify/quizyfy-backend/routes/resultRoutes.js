const Result = require("../models/Result");
const express = require("express");
const router = express.Router();


// SAVE student result
router.post("/", async (req, res) => {
    try {
        const newResult = new Result(req.body);
        const savedResult = await newResult.save();

        res.status(201).json({
            message: "Result saved successfully",
            result: savedResult
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// GET all student results
router.get("/", async (req, res) => {
    try {
        const results = await Result.find()
            .populate("quizId", "title subject");

        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET results for a specific quiz
router.get("/quiz/:quizId", async (req, res) => {
    try {
        const results = await Result.find({
            quizId: req.params.quizId
        });

        res.status(200).json(results);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE a student result
router.delete("/:id", async (req, res) => {
    console.log("RESULT REQUEST RECEIVED:", req.body);
    
    try {
        const deletedResult = await Result.findByIdAndDelete(
            req.params.id
        );

        if (!deletedResult) {
            return res.status(404).json({
                message: "Result not found"
            });
        }

        res.status(200).json({
            message: "Result deleted successfully"
        });
    } catch (error) {
        console.error("RESULT SAVE ERROR:", error);

        res.status(400).json({
            message: error.message
        });
    }
    }
);

module.exports = router;