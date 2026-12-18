import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getQuizById, updateQuiz } from "../api/quizService";
import "../styles/CreateQuiz.css";

function EditQuiz() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Fetch selected quiz from MongoDB
    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const data = await getQuizById(id);

                setQuiz({
                    ...data,
                    questions: data.questions.map((question) => ({
                        question: question.questionText,
                        options: [...question.options],
                        correctAnswer: question.options.indexOf(
                            question.correctAnswer
                        ) >= 0
                            ? question.options.indexOf(question.correctAnswer)
                            : 0
                    }))
                });
            } catch (error) {
                console.error("Error fetching quiz:", error);
                alert("Quiz not found or unable to load it.");
                navigate("/manage-quizzes");
            } finally {
                setLoading(false);
            }
        };

        fetchQuiz();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setQuiz((previous) => ({
            ...previous,
            [name]: name === "duration" ? value : value
        }));
    };

    const handleQuestionChange = (index, value) => {
        const updatedQuestions = [...quiz.questions];

        updatedQuestions[index] = {
            ...updatedQuestions[index],
            question: value
        };

        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const updatedQuestions = [...quiz.questions];

        const updatedOptions = [...updatedQuestions[qIndex].options];
        updatedOptions[oIndex] = value;

        updatedQuestions[qIndex] = {
            ...updatedQuestions[qIndex],
            options: updatedOptions
        };

        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const handleCorrectAnswer = (qIndex, value) => {
        const updatedQuestions = [...quiz.questions];

        updatedQuestions[qIndex] = {
            ...updatedQuestions[qIndex],
            correctAnswer: Number(value)
        };

        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const handleSave = async (e) => {
        e.preventDefault();

        if (
            !quiz.title.trim() ||
            !Number.isFinite(Number(quiz.duration)) ||
            Number(quiz.duration) < 1 ||
            quiz.questions.length === 0 ||
            quiz.questions.some(
                (q) =>
                    !q.question.trim() ||
                    q.options.length !== 4 ||
                    q.options.some((option) => !option.trim())
            )
        ) {
            alert("Please complete all quiz fields and question options.");
            return;
        }

        const quizData = {
            title: quiz.title.trim(),
            subject: quiz.subject,
            difficulty: quiz.difficulty,
            duration: Number(quiz.duration),

            questions: quiz.questions.map((question) => ({
                questionText: question.question.trim(),
                options: question.options,
                correctAnswer:
                    question.options[question.correctAnswer]
            }))
        };

        try {
            setSaving(true);

            await updateQuiz(id, quizData);

            alert("Quiz updated successfully!");

            navigate("/manage-quizzes");
        } catch (error) {
            console.error("Error updating quiz:", error);

            alert(
                error.response?.data?.message ||
                "Unable to update quiz. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading quiz...</p>;
    }

    if (!quiz) {
        return <p>Quiz not found.</p>;
    }

    return (
        <div className="create-quiz-page">

            <button
                className="back-btn"
                type="button"
                onClick={() => navigate("/manage-quizzes")}
            >
                <ArrowLeft size={18} />
                Back to Manage Quizzes
            </button>

            <div className="create-quiz-container">

                <h1>Edit Quiz</h1>
                <p>Update your quiz details and questions.</p>

                <form onSubmit={handleSave}>

                    <div className="form-group">
                        <label>Quiz Title</label>

                        <input
                            type="text"
                            name="title"
                            value={quiz.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Subject</label>

                        <select
                            name="subject"
                            value={quiz.subject}
                            onChange={handleChange}
                        >
                            <option>Programming</option>
                            <option>Computer Science</option>
                            <option>Mathematics</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Difficulty</label>

                        <select
                            name="difficulty"
                            value={quiz.difficulty}
                            onChange={handleChange}
                        >
                            <option>Beginner</option>
                            <option>Intermediate</option>
                            <option>Advanced</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Duration (Minutes)</label>

                        <input
                            type="number"
                            name="duration"
                            value={quiz.duration}
                            onChange={handleChange}
                            min="1"
                            required
                        />
                    </div>

                    <h2>Questions</h2>

                    {quiz.questions.map((question, qIndex) => (

                        <div className="question-card" key={qIndex}>

                            <h3>Question {qIndex + 1}</h3>

                            <input
                                type="text"
                                placeholder="Enter your question"
                                value={question.question}
                                onChange={(e) =>
                                    handleQuestionChange(
                                        qIndex,
                                        e.target.value
                                    )
                                }
                                required
                            />

                            <label>Answer Options</label>

                            {question.options.map((option, oIndex) => (

                                <div className="option-row" key={oIndex}>

                                    <input
                                        type="radio"
                                        name={`correct-${qIndex}`}
                                        checked={
                                            question.correctAnswer === oIndex
                                        }
                                        onChange={() =>
                                            handleCorrectAnswer(
                                                qIndex,
                                                oIndex
                                            )
                                        }
                                    />

                                    <input
                                        type="text"
                                        value={option}
                                        placeholder={`Option ${oIndex + 1}`}
                                        onChange={(e) =>
                                            handleOptionChange(
                                                qIndex,
                                                oIndex,
                                                e.target.value
                                            )
                                        }
                                        required
                                    />

                                </div>

                            ))}

                            <small>
                                Select the radio button beside the correct answer.
                            </small>

                        </div>

                    ))}

                    <button
                        type="submit"
                        className="save-quiz-btn"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/manage-quizzes")}
                    >
                        Cancel
                    </button>

                </form>

            </div>
        </div>
    );
}

export default EditQuiz;