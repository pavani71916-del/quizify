
import express from "express";

import {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz
} from "../controllers/quizController.js";

import {
  startQuizAttempt,
  submitQuizAttempt
} from "../controllers/attemptController.js";

import {
  getMyAttempts,
  getAttemptById
} from "../controllers/attemptHistoryController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

import {
  getHostQuizReports
} from "../controllers/hostQuizReportController.js";

const router = express.Router();

// All quizzes
router.get("/", getAllQuizzes);

// Host reports
router.get(
  "/host-reports",
  protect,
  authorizeRoles("host", "admin"),
  getHostQuizReports
);

// Student attempt history - BEFORE /:id
router.get("/attempts/my", protect, getMyAttempts);
router.get("/attempts/:id", protect, getAttemptById);

// Create quiz
router.post("/", protect, createQuiz);

// Start and submit attempts
router.post("/:id/start", protect, startQuizAttempt);
router.post("/:id/submit", protect, submitQuizAttempt);

// Individual quiz routes - keep these LAST
router.get("/:id", getQuizById);
router.put("/:id", protect, updateQuiz);
router.delete("/:id", protect, deleteQuiz);

export default router;
