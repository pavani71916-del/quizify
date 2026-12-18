
import QuizAttempt from "../models/QuizAttempt.js";

// GET ALL ATTEMPTS OF LOGGED-IN USER
export const getMyAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      user: req.user.id
    })
      .populate("quiz", "title category duration")
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: attempts.length,
      attempts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// GET ONE ATTEMPT BY ID
export const getAttemptById = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate("quiz", "title category duration");

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Attempt not found"
      });
    }

    res.status(200).json({
      success: true,
      attempt
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
