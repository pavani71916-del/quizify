import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Trash2, ArrowLeft } from "lucide-react";
import { createQuiz } from "../api/quizService";
import "../styles/CreateQuiz.css";

function CreateQuiz() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("Programming");
    const [difficulty, setDifficulty] = useState("Beginner");
    const [duration, setDuration] = useState(10);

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
        setQuestions(questions.filter((_, i) => i !== index));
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

        if (
            !title.trim() ||
            !duration ||
            Number(duration) < 1 ||
            questions.length === 0 ||
            questions.some(
                q => !q.question.trim() ||
                    q.options.some(option => !option.trim())
            )
        ) {
            alert("Please complete all quiz fields and question options.");
            return;
        }

        const quizData = {
            title: title.trim(),
            subject,
            difficulty,
            duration: Number(duration),

            questions: questions.map(q => ({
                questionText: q.question.trim(),
                options: q.options,
                correctAnswer: q.options[q.correctAnswer]
            }))
        };

        try {
            await createQuiz(quizData);

            alert("Quiz created successfully!");

            navigate("/host");
        } catch (error) {
            console.error("Error creating quiz:", error);

            alert(
                error.response?.data?.message ||
                "Unable to create quiz. Please check whether the backend server is running."
            );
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

                    <h2>Questions</h2>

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

                    <button type="submit" className="save-quiz-btn">
                        Save Quiz
                    </button>

                </form>

            </div>
        </div>
    );
}

export default CreateQuiz;