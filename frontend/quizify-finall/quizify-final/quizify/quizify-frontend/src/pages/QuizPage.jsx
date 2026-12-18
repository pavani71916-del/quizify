import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getQuizById } from "../api/quizService";
import { saveResult } from "../api/resultService";

function QuizPage() {
    const { quizId } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const data = await getQuizById(quizId);

                const quizData = data.quiz || data;

                setQuiz(quizData);
                setQuestions(quizData.questions || []);
                setTimeLeft((quizData.duration || 15) * 60);

            } catch (err) {
                console.error("Error loading quiz:", err);
                setError("Unable to load quiz. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchQuiz();
    }, [quizId]);

    useEffect(() => {
        if (!quiz || result || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((previous) => previous - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [quiz, result, timeLeft]);

    const handleAnswer = (optionIndex) => {
        setAnswers((previous) => ({
            ...previous,
            [currentQuestion]: optionIndex
        }));
    };

    const handleSubmit = async () => {
        if (!quiz || saving || result) return;

        const studentName = window.prompt("Enter your name:");
        if (!studentName || !studentName.trim()) return;

        const studentEmail = window.prompt("Enter your email:");
        if (!studentEmail || !studentEmail.trim()) return;

        let score = 0;

        questions.forEach((question, index) => {
            const selectedIndex = answers[index];

            if (
                selectedIndex !== undefined &&
                question.options[selectedIndex] === question.correctAnswer
            ) {
                score++;
            }
        });

        setSaving(true);

        try {
            await saveResult({
                studentName: studentName.trim(),
                studentEmail: studentEmail.trim(),
                quizId: quiz._id,
                quizTitle: quiz.title,
                score,
                totalQuestions: questions.length
            });

            setResult({
                score,
                totalQuestions: questions.length
            });

        } catch (err) {
            console.error("Error saving result:", err);
            setError("Your result could not be saved. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        if (timeLeft === 0 && quiz && !result && !loading) {
            // Timer reaches zero.
            // Student can submit the quiz manually.
        }
    }, [timeLeft, quiz, result, loading]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
    };

    if (loading) {
        return <h2 style={{ padding: "30px" }}>Loading quiz...</h2>;
    }

    if (error && !quiz) {
        return (
            <div style={{ padding: "30px" }}>
                <h2>{error}</h2>
                <button onClick={() => navigate("/student")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (!quiz || questions.length === 0) {
        return (
            <div style={{ padding: "30px" }}>
                <h2>No questions available for this quiz.</h2>
                <button onClick={() => navigate("/student")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (result) {
        return (
            <div style={{
                maxWidth: "600px",
                margin: "60px auto",
                padding: "30px",
                textAlign: "center",
                background: "white",
                borderRadius: "15px"
            }}>
                <h1>Quiz Completed!</h1>

                <h2>
                    Your Score: {result.score} / {result.totalQuestions}
                </h2>

                <h2>
                    {Math.round(
                        (result.score / result.totalQuestions) * 100
                    )}%
                </h2>

                <p>Result saved successfully!</p>

                <button onClick={() => navigate("/student")}>
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const question = questions[currentQuestion];

    return (
        <div style={{
            maxWidth: "850px",
            margin: "40px auto",
            padding: "30px",
            background: "white",
            borderRadius: "15px"
        }}>

            <button onClick={() => navigate("/student")}>
                ← Back to Dashboard
            </button>

            <h1>{quiz.title}</h1>

            <p>
                Question {currentQuestion + 1} of {questions.length}
            </p>

            <h3>Time Remaining: {formatTime(timeLeft)}</h3>

            <hr />

            <h2>{question.questionText}</h2>

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "15px",
                marginTop: "25px"
            }}>
                {question.options.map((option, index) => (
                    <button
                        key={index}
                        onClick={() => handleAnswer(index)}
                        style={{
                            padding: "15px",
                            borderRadius: "10px",
                            border: answers[currentQuestion] === index
                                ? "2px solid #7652e8"
                                : "1px solid #ddd",
                            background: answers[currentQuestion] === index
                                ? "#eee9ff"
                                : "white",
                            cursor: "pointer",
                            textAlign: "left"
                        }}
                    >
                        {option}
                    </button>
                ))}
            </div>

            <div style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "30px"
            }}>
                <button
                    disabled={currentQuestion === 0}
                    onClick={() => setCurrentQuestion((previous) => previous - 1)}
                >
                    Previous
                </button>

                {currentQuestion < questions.length - 1 ? (
                    <button
                        onClick={() => setCurrentQuestion((previous) => previous + 1)}
                    >
                        Next
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        disabled={saving}
                    >
                        {saving ? "Submitting..." : "Submit Quiz"}
                    </button>
                )}
            </div>

            {error && <p style={{ color: "red" }}>{error}</p>}

        </div>
    );
}

export default QuizPage;