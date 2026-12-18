
import express from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";

import QuestionBank from "../models/QuestionBank.js";

import {
  addQuestion,
  getAllQuestions,
  updateQuestion,
  deleteQuestion
} from "../controllers/questionBankController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require Admin authentication
router.use(protect, authorizeRoles("admin"));

// GET ALL USERS
router.get("/users", async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      totalUsers: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// SYSTEM STATISTICS
router.get("/stats", async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalHosts,
      totalAdmins,
      totalQuizzes,
      totalAttempts
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "host" }),
      User.countDocuments({ role: "admin" }),
      Quiz.countDocuments(),
      QuizAttempt.countDocuments()
    ]);

    res.json({
      success: true,
      totalUsers,
      totalStudents,
      totalHosts,
      totalAdmins,
      totalQuizzes,
      totalAttempts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// CREATE HOST ACCOUNT
router.post("/hosts", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Valid name, email and password required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const host = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "host"
    });

    res.status(201).json({
      success: true,
      message: "Host account created successfully",
      user: {
        id: host._id,
        name: host.name,
        email: host.email,
        role: host.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE USER
router.delete("/users/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be deleted"
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// QUESTION BANK - ADD QUESTION
router.post("/questions", addQuestion);

// QUESTION BANK - GET ALL QUESTIONS
router.get("/questions", getAllQuestions);

// QUESTION BANK - UPDATE QUESTION
router.put("/questions/:id", updateQuestion);

// QUESTION BANK - DELETE QUESTION
router.delete("/questions/:id", deleteQuestion);

export default router;
