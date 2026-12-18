
import express from "express";

import {
  getMyLiveQuizHistory,
  getHostLiveQuizReports,
  getLiveQuizResultByPin
} from "../controllers/liveQuizHistoryController.js";

import {
  protect,
  authorizeRoles
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student live quiz history
router.get(
  "/history/my",
  protect,
  getMyLiveQuizHistory
);

// Host and admin reports
router.get(
  "/reports",
  protect,
  authorizeRoles("host", "admin"),
  getHostLiveQuizReports
);

// Host and admin result lookup by PIN
router.get(
  "/result/:pin",
  protect,
  authorizeRoles("host", "admin"),
  getLiveQuizResultByPin
);

export default router;
