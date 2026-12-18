
import LiveQuizResult from "../models/LiveQuizResult.js";

// STUDENT: GET MY LIVE QUIZ HISTORY
export const getMyLiveQuizHistory = async (req, res) => {
  try {
    const results = await LiveQuizResult.find({
      "participants.userId": req.user.id
    })
      .select("pin quizTitle participants completedAt createdAt")
      .sort({ completedAt: -1 });

    const history = results
      .map((result) => {
        const participant = result.participants.find(
          (p) => p.userId?.toString() === req.user.id
        );

        if (!participant) return null;

        return {
          pin: result.pin,
          quizTitle: result.quizTitle,
          score: participant.score,
          correctAnswers: participant.correctAnswers,
          totalQuestions: participant.totalQuestions,
          rank: participant.rank,
          completedAt: result.completedAt
        };
      })
      .filter(Boolean);

    res.status(200).json({
      success: true,
      count: history.length,
      history
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// HOST: GET MY HOSTED LIVE QUIZ REPORTS
export const getHostLiveQuizReports = async (req, res) => {
  try {
    const filter = req.user.role === "admin"
      ? {}
      : { host: req.user.id };

    const reports = await LiveQuizResult.find(filter)
      .populate("quiz", "title category duration")
      .sort({ completedAt: -1 });

    const formattedReports = reports.map((report) => ({
      pin: report.pin,
      quizTitle: report.quizTitle,
      quiz: report.quiz,
      participantCount: report.participants.length,
      participants: report.participants,
      completedAt: report.completedAt
    }));

    res.status(200).json({
      success: true,
      count: formattedReports.length,
      reports: formattedReports
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// HOST / ADMIN: GET RESULT BY PIN
export const getLiveQuizResultByPin = async (req, res) => {
  try {
    const filter = {
      pin: String(req.params.pin)
    };

    if (req.user.role !== "admin") {
      filter.host = req.user.id;
    }

    const result = await LiveQuizResult.findOne(filter)
      .populate("quiz", "title category duration");

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Live quiz result not found"
      });
    }

    res.status(200).json({
      success: true,
      result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
