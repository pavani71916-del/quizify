
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { startQuizAttempt, submitQuizAttempt } from "../api/quizService";

function QuizPage() {
    const { quizId } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [attemptId, setAttemptId] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);
    const [saving, setSaving] = useState(false);

    const submittedRef = useRef(false);

    // Start attempt and receive selected questions from backend
    useEffect(() => {
        let active = true;

        const startQuiz = async () => {
            try {
                const data = await startQuizAttempt(quizId);

                if (!data.success || !data.attempt) {
                    throw new Error(data.message || "Unable to start quiz.");
                }

                if (!active) return;

                const attempt = data.attempt;

                setQuiz(attempt);
                setAttemptId(attempt.attemptId);
                setQuestions(attempt.questions || []);
                setTimeLeft((attempt.duration || 15) * 60);

            } catch (err) {
                console.error("Error starting quiz:", err);

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to start quiz. Please try again."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        startQuiz();

        return () => {
            active = false;
        };
    }, [quizId]);

    const handleSubmit = useCallback(async (isAutoSubmit = false) => {
        if (!quiz || !attemptId || saving || result || submittedRef.current) {
            return;
        }

        if (!isAutoSubmit && Object.keys(answers).length !== questions.length) {
            setError("Please answer all questions before submitting.");
            return;
        }

        submittedRef.current = true;
        setSaving(true);
        setError("");

        const submittedAnswers = questions
            .filter(question => answers[question._id] !== undefined)
            .map(question => ({
                questionId: question._id,
                selectedAnswer: question.options[answers[question._id]]
            }));

        try {
            const data = await submitQuizAttempt(quizId, {
                attemptId,
                answers: submittedAnswers
            });

            if (!data.success || !data.result) {
                throw new Error(data.message || "Submission failed.");
            }

            setResult(data.result);

        } catch (err) {
            console.error("Error submitting quiz:", err);

            submittedRef.current = false;

            setError(
                err.response?.data?.message ||
                err.message ||
                "Your result could not be submitted. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }, [quiz, attemptId, saving, result, answers, questions, quizId]);

    // Countdown timer
    useEffect(() => {
        if (!quiz || result || loading || saving || timeLeft <= 0) {
            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft(previous => Math.max(0, previous - 1));
        }, 1000);

        return () => clearTimeout(timer);
    }, [quiz, result, loading, saving, timeLeft]);

    // Automatically submit when timer reaches zero
    useEffect(() => {
        if (quiz && attemptId && timeLeft === 0 && !result && !loading) {
            handleSubmit(true);
        }
    }, [timeLeft, quiz, attemptId, result, loading, handleSubmit]);

    const handleAnswer = (optionIndex) => {
        const question = questions[currentQuestion];

        if (!question || saving || timeLeft <= 0) return;

        setAnswers(previous => ({
            ...previous,
            [question._id]: optionIndex
        }));

        setError("");
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
    };

    if (loading) {
        return (
            <div style={styles.center}>
                <h2>Starting Quiz...</h2>
                <p>Preparing your questions. Please wait.</p>
            </div>
        );
    }

    if (error && !quiz) {
        return (
            <div style={styles.center}>
                <h2>Unable to Start Quiz</h2>
                <p style={styles.error}>{error}</p>
                <button style={styles.button} onClick={() => navigate("/student")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (!quiz || questions.length === 0) {
        return (
            <div style={styles.center}>
                <h2>No questions available for this quiz.</h2>
                <button style={styles.button} onClick={() => navigate("/student")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (result) {
        return (
            <div style={styles.resultCard}>
                <h1>Quiz Completed!</h1>
                <p style={styles.subtitle}>{result.quizTitle}</p>

                <div style={styles.scoreCircle}>
                    <h1>{result.percentage}%</h1>
                </div>

                <h2>
                    Your Score: {result.score} / {result.totalQuestions}
                </h2>

                <p>Correct Answers: {result.score}</p>
                <p>Incorrect / Unanswered: {result.totalQuestions - result.score}</p>
                <p style={styles.success}>Result saved successfully!</p>

                <button
                    style={styles.button}
                    onClick={() => navigate("/student")}
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const question = questions[currentQuestion];
    const selectedAnswer = answers[question._id];

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                <div style={styles.header}>
                    <div>
                        <h1>{quiz.quizTitle}</h1>
                        <p>{quiz.category} | {quiz.difficulty}</p>
                    </div>

                    <div style={{
                        ...styles.timer,
                        color: timeLeft <= 60 ? "#dc2626" : "#2563eb"
                    }}>
                        ⏱ {formatTime(timeLeft)}
                    </div>
                </div>

                <div style={styles.progressSection}>
                    <div style={styles.progressText}>
                        <span>Question {currentQuestion + 1} of {questions.length}</span>
                        <span>{Object.keys(answers).length} Answered</span>
                    </div>

                    <div style={styles.progressTrack}>
                        <div style={{
                            ...styles.progressFill,
                            width: `${((currentQuestion + 1) / questions.length) * 100}%`
                        }} />
                    </div>
                </div>

                <div style={styles.questionCard}>
                    <h2>{question.questionText}</h2>

                    <div style={styles.options}>
                        {question.options.map((option, index) => (
                            <button
                                key={index}
                                type="button"
                                disabled={saving || timeLeft <= 0}
                                onClick={() => handleAnswer(index)}
                                style={{
                                    ...styles.option,
                                    ...(selectedAnswer === index
                                        ? styles.selectedOption
                                        : {})
                                }}
                            >
                                <span style={styles.optionLetter}>
                                    {String.fromCharCode(65 + index)}
                                </span>
                                <span>{option}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {error && (
                    <p style={styles.error} role="alert">{error}</p>
                )}

                <div style={styles.navigation}>
                    <button
                        style={styles.secondaryButton}
                        disabled={currentQuestion === 0 || saving}
                        onClick={() => setCurrentQuestion(previous => previous - 1)}
                    >
                        Previous
                    </button>

                    {currentQuestion < questions.length - 1 ? (
                        <button
                            style={styles.button}
                            disabled={saving}
                            onClick={() => setCurrentQuestion(previous => previous + 1)}
                        >
                            Next Question
                        </button>
                    ) : (
                        <button
                            style={styles.submitButton}
                            disabled={saving}
                            onClick={() => handleSubmit(false)}
                        >
                            {saving ? "Submitting..." : "Submit Quiz"}
                        </button>
                    )}
                </div>

                <div style={styles.questionNavigation}>
                    <p>Jump to question:</p>

                    <div style={styles.numberGrid}>
                        {questions.map((item, index) => (
                            <button
                                key={item._id}
                                disabled={saving}
                                onClick={() => setCurrentQuestion(index)}
                                style={{
                                    ...styles.numberButton,
                                    ...(currentQuestion === index
                                        ? styles.activeNumber
                                        : {}),
                                    ...(answers[item._id] !== undefined
                                        ? styles.answeredNumber
                                        : {})
                                }}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>
                </div>

                {saving && <p style={styles.subtitle}>Saving your result...</p>}

            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#f3f4f6",
        padding: "35px 15px"
    },
    container: {
        maxWidth: "850px",
        margin: "0 auto",
        padding: "30px",
        background: "#ffffff",
        borderRadius: "15px",
        boxShadow: "0 5px 25px rgba(0,0,0,0.07)"
    },
    center: {
        maxWidth: "600px",
        margin: "70px auto",
        padding: "30px",
        textAlign: "center",
        background: "#ffffff",
        borderRadius: "15px"
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        flexWrap: "wrap",
        marginBottom: "25px"
    },
    timer: {
        fontSize: "24px",
        fontWeight: "bold",
        padding: "12px 18px",
        background: "#eff6ff",
        borderRadius: "10px"
    },
    progressSection: {
        marginBottom: "25px"
    },
    progressText: {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "10px",
        color: "#4b5563"
    },
    progressTrack: {
        height: "9px",
        background: "#e5e7eb",
        borderRadius: "10px",
        overflow: "hidden"
    },
    progressFill: {
        height: "100%",
        background: "#2563eb",
        borderRadius: "10px",
        transition: "width 0.2s"
    },
    questionCard: {
        padding: "25px",
        border: "1px solid #e5e7eb",
        borderRadius: "12px"
    },
    options: {
        display: "grid",
        gap: "12px",
        marginTop: "25px"
    },
    option: {
        display: "flex",
        alignItems: "center",
        gap: "14px",
        width: "100%",
        padding: "15px",
        textAlign: "left",
        background: "#ffffff",
        border: "1px solid #d1d5db",
        borderRadius: "9px",
        cursor: "pointer",
        fontSize: "15px"
    },
    selectedOption: {
        background: "#eff6ff",
        border: "2px solid #2563eb"
    },
    optionLetter: {
        display: "grid",
        placeItems: "center",
        minWidth: "30px",
        height: "30px",
        borderRadius: "50%",
        background: "#e5e7eb",
        fontWeight: "bold"
    },
    navigation: {
        display: "flex",
        justifyContent: "space-between",
        gap: "12px",
        marginTop: "25px"
    },
    button: {
        padding: "12px 22px",
        background: "#2563eb",
        color: "#ffffff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "600"
    },
    secondaryButton: {
        padding: "12px 22px",
        background: "#e5e7eb",
        color: "#111827",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer"
    },
    submitButton: {
        padding: "12px 22px",
        background: "#16a34a",
        color: "#ffffff",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "600"
    },
    questionNavigation: {
        marginTop: "30px",
        borderTop: "1px solid #e5e7eb",
        paddingTop: "20px"
    },
    numberGrid: {
        display: "flex",
        flexWrap: "wrap",
        gap: "9px"
    },
    numberButton: {
        width: "38px",
        height: "38px",
        border: "1px solid #d1d5db",
        borderRadius: "7px",
        background: "#ffffff",
        cursor: "pointer"
    },
    activeNumber: {
        border: "2px solid #2563eb",
        fontWeight: "bold"
    },
    answeredNumber: {
        background: "#dcfce7",
        borderColor: "#16a34a"
    },
    resultCard: {
        maxWidth: "600px",
        margin: "60px auto",
        padding: "35px",
        textAlign: "center",
        background: "#ffffff",
        borderRadius: "15px",
        boxShadow: "0 5px 25px rgba(0,0,0,0.07)"
    },
    scoreCircle: {
        width: "130px",
        height: "130px",
        margin: "25px auto",
        display: "grid",
        placeItems: "center",
        borderRadius: "50%",
        background: "#dbeafe",
        color: "#1d4ed8"
    },
    subtitle: {
        color: "#6b7280"
    },
    error: {
        color: "#dc2626",
        fontWeight: "600",
        marginTop: "15px"
    },
    success: {
        color: "#16a34a",
        fontWeight: "600"
    }
};

export default QuizPage;
