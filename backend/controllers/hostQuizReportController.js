
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";

export const getHostQuizReports = async (req, res) => {
  try {
    // Fetch all quizzes for Host Reports
    const quizzes = await Quiz.find({})
      .select("title category duration createdAt")
      .sort({ createdAt: -1 });

    const quizIds = quizzes.map((quiz) => quiz._id);

    const attempts = quizIds.length
      ? await QuizAttempt.find({
          quiz: { $in: quizIds },
          status: "submitted"
        })
          .populate("user", "name email")
          .sort({ submittedAt: -1 })
      : [];

    const reports = quizzes.map((quiz) => {
      const quizAttempts = attempts.filter(
        (attempt) =>
          attempt.quiz &&
          attempt.quiz.toString() === quiz._id.toString()
      );

      return {
        quizId: quiz._id,
        title: quiz.title,
        category: quiz.category,
        duration: quiz.duration,
        totalAttempts: quizAttempts.length,
        averageScore: quizAttempts.length
          ? Number(
              (
                quizAttempts.reduce(
                  (sum, attempt) => sum + (attempt.percentage || 0),
                  0
                ) / quizAttempts.length
              ).toFixed(1)
            )
          : 0,
        attempts: quizAttempts.map((attempt) => ({
          attemptId: attempt._id,
          studentName: attempt.user?.name || "Unknown",
          studentEmail: attempt.user?.email || "",
          score: attempt.score,
          totalQuestions: attempt.totalQuestions,
          percentage: attempt.percentage,
          status: attempt.status,
          submittedAt: attempt.submittedAt
        }))
      };
    });

    const uniqueStudents = new Set(
      attempts
        .map((attempt) => attempt.user?._id?.toString())
        .filter(Boolean)
    );

    const averageScore = attempts.length
      ? Number(
          (
            attempts.reduce(
              (sum, attempt) => sum + (attempt.percentage || 0),
              0
            ) / attempts.length
          ).toFixed(1)
        )
      : 0;

    return res.status(200).json({
      success: true,
      totalQuizzes: quizzes.length,
      totalStudents: uniqueStudents.size,
      completedAttempts: attempts.length,
      averageScore,
      reports
    });
  } catch (error) {
    console.error("HOST QUIZ REPORT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
