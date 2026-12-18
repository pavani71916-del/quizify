
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Trash2, ArrowLeft, Shuffle } from "lucide-react";
import { createQuiz } from "../api/quizService";
import "../styles/CreateQuiz.css";

function CreateQuiz() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("Programming");
    const [difficulty, setDifficulty] = useState("Beginner");
    const [duration, setDuration] = useState(10);
    const [randomQuestions, setRandomQuestions] = useState(false);
    const [questionLimit, setQuestionLimit] = useState(1);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");
    const [saving, setSaving] = useState(false);

    const [questions, setQuestions] = useState([
        {
            question: "",
            options: ["", "", "", ""],
            correctAnswer: 0
        }
    ]);

    const addQuestion = () => {
        setQuestions([
            ...questions,
            {
                question: "",
                options: ["", "", "", ""],
                correctAnswer: 0
            }
        ]);
    };

    const removeQuestion = (index) => {
        const updated = questions.filter((_, i) => i !== index);
        setQuestions(updated);

        if (Number(questionLimit) > updated.length) {
            setQuestionLimit(updated.length || 1);
        }
    };

    const handleQuestionChange = (index, value) => {
        const updated = [...questions];
        updated[index].question = value;
        setQuestions(updated);
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const updated = [...questions];
        updated[qIndex].options[oIndex] = value;
        setQuestions(updated);
    };

    const handleCorrectAnswer = (qIndex, value) => {
        const updated = [...questions];
        updated[qIndex].correctAnswer = Number(value);
        setQuestions(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!title.trim()) {
            setMessage("Please enter a quiz title.");
            setMessageType("error");
            return;
        }

        if (!duration || Number(duration) < 1) {
            setMessage("Please enter a valid duration.");
            setMessageType("error");
            return;
        }

        if (
            questions.length === 0 ||
            questions.some(
                q => !q.question.trim() ||
                    q.options.some(option => !option.trim())
            )
        ) {
            setMessage("Please complete all questions and answer options.");
            setMessageType("error");
            return;
        }

        if (
            randomQuestions &&
            (
                !Number.isInteger(Number(questionLimit)) ||
                Number(questionLimit) < 1 ||
                Number(questionLimit) > questions.length
            )
        ) {
            setMessage(
                `Random question count must be between 1 and ${questions.length}.`
            );
            setMessageType("error");
            return;
        }

        const quizData = {
            title: title.trim(),
            category: subject,
            subject,
            difficulty,
            duration: Number(duration),
            randomQuestions,
            questionLimit: randomQuestions ? Number(questionLimit) : 0,

            questions: questions.map(q => ({
                questionText: q.question.trim(),
                options: q.options.map(option => option.trim()),
                correctAnswer: q.options[q.correctAnswer].trim()
            }))
        };

        try {
            setSaving(true);

            await createQuiz(quizData);

            setMessage("Quiz created successfully! Redirecting to dashboard...");
            setMessageType("success");

            setTimeout(() => {
                navigate("/host");
            }, 1500);

        } catch (error) {
            console.error("Error creating quiz:", error);

            setMessage(
                error.response?.data?.message ||
                "Unable to create quiz. Please try again."
            );

            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="create-quiz-page">

            <button
                className="back-btn"
                onClick={() => navigate("/host")}
            >
                <ArrowLeft size={18} /> Back to Dashboard
            </button>

            <div className="create-quiz-container">

                <h1>Create New Quiz</h1>
                <p>Enter quiz details and add your questions.</p>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Quiz Title</label>
                        <input
                            type="text"
                            placeholder="Enter quiz title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    <div className="form-row">

                        <div className="form-group">
                            <label>Subject</label>
                            <select
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                            >
                                <option>Programming</option>
                                <option>Computer Science</option>
                                <option>Mathematics</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Difficulty</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                            >
                                <option>Beginner</option>
                                <option>Intermediate</option>
                                <option>Advanced</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Duration (minutes)</label>
                            <input
                                type="number"
                                min="1"
                                value={duration}
                                onChange={(e) => setDuration(e.target.value)}
                            />
                        </div>

                    </div>

                    <div className="form-group">
                        <label
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px"
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={randomQuestions}
                                onChange={(e) =>
                                    setRandomQuestions(e.target.checked)
                                }
                            />
                            <Shuffle size={18} />
                            Enable Random Questions
                        </label>

                        <small>
                            Students receive randomly selected questions when
                            they start this quiz.
                        </small>
                    </div>

                    {randomQuestions && (
                        <div className="form-group">
                            <label>Number of Questions per Attempt</label>

                            <input
                                type="number"
                                min="1"
                                max={questions.length}
                                value={questionLimit}
                                onChange={(e) =>
                                    setQuestionLimit(e.target.value)
                                }
                            />

                            <small>
                                You added {questions.length} questions.
                                Select between 1 and {questions.length}.
                            </small>
                        </div>
                    )}

                    <h2>Questions ({questions.length})</h2>

                    {questions.map((q, qIndex) => (
                        <div className="question-card" key={qIndex}>

                            <div className="question-heading">
                                <h3>Question {qIndex + 1}</h3>

                                {questions.length > 1 && (
                                    <button
                                        type="button"
                                        className="delete-btn"
                                        onClick={() => removeQuestion(qIndex)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>

                            <input
                                type="text"
                                placeholder="Enter your question"
                                value={q.question}
                                onChange={(e) =>
                                    handleQuestionChange(qIndex, e.target.value)
                                }
                            />

                            <label>Answer Options</label>

                            {q.options.map((option, oIndex) => (
                                <div className="option-row" key={oIndex}>
                                    <input
                                        type="radio"
                                        name={`correct-${qIndex}`}
                                        checked={q.correctAnswer === oIndex}
                                        onChange={() =>
                                            handleCorrectAnswer(qIndex, oIndex)
                                        }
                                    />

                                    <input
                                        type="text"
                                        placeholder={`Option ${oIndex + 1}`}
                                        value={option}
                                        onChange={(e) =>
                                            handleOptionChange(
                                                qIndex,
                                                oIndex,
                                                e.target.value
                                            )
                                        }
                                    />
                                </div>
                            ))}

                            <small>
                                Select the radio button beside the correct answer.
                            </small>

                        </div>
                    ))}

                    <button
                        type="button"
                        className="add-question-btn"
                        onClick={addQuestion}
                    >
                        <PlusCircle size={18} /> Add Question
                    </button>

                    {message && (
                        <p
                            role="alert"
                            style={{
                                color: messageType === "success"
                                    ? "green"
                                    : "#dc2626",
                                fontWeight: "600",
                                marginTop: "15px"
                            }}
                        >
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="save-quiz-btn"
                        disabled={saving}
                    >
                        {saving ? "Saving Quiz..." : "Save Quiz"}
                    </button>

                </form>

            </div>
        </div>
    );
}

export default CreateQuiz;
