import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Trash2,
    Pencil,
    PlusCircle
} from "lucide-react";

import { getQuizzes, deleteQuiz as deleteQuizAPI } from "../api/quizService";

import "../styles/ManageQuizzes.css";

function ManageQuizzes() {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch quizzes from MongoDB
    const fetchQuizzes = async () => {
        try {
            const data = await getQuizzes();
            setQuizzes(data);
        } catch (error) {
            console.error("Error fetching quizzes:", error);
            alert("Unable to load quizzes from the server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
    }, []);

    // Delete quiz from MongoDB
    const handleDeleteQuiz = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this quiz?"
        );

        if (!confirmed) return;

        try {
            await deleteQuizAPI(id);

            setQuizzes((previousQuizzes) =>
                previousQuizzes.filter((quiz) => quiz._id !== id)
            );

            alert("Quiz deleted successfully!");
        } catch (error) {
            console.error("Error deleting quiz:", error);
            alert("Unable to delete quiz. Please try again.");
        }
    };

    return (
        <div className="manage-quizzes-page">

            <button
                className="back-btn"
                onClick={() => navigate("/host")}
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>

            <div className="manage-header">

                <div>
                    <h1>Manage Quizzes</h1>
                    <p>View and manage all your created quizzes.</p>
                </div>

                <button
                    className="create-new-btn"
                    onClick={() => navigate("/create-quiz")}
                >
                    <PlusCircle size={18} />
                    Create New Quiz
                </button>

            </div>

            <div className="quiz-count">
                Total Quizzes: {quizzes.length}
            </div>

            <div className="manage-quiz-list">

                {loading ? (
                    <p>Loading quizzes...</p>
                ) : quizzes.length === 0 ? (

                    <div className="empty-message">
                        <h3>No quizzes created yet</h3>
                        <p>Create your first quiz to see it here.</p>
                    </div>

                ) : (

                    quizzes.map((quiz) => (

                        <div
                            className="manage-quiz-card"
                            key={quiz._id}
                        >

                            <div className="quiz-info">

                                <h3>{quiz.title}</h3>

                                <p>
                                    {quiz.subject} | {quiz.difficulty}
                                </p>

                                <div className="quiz-details">

                                    <span>
                                        {quiz.questions?.length || 0} Questions
                                    </span>

                                    <span>
                                        {quiz.duration} Minutes
                                    </span>

                                </div>

                            </div>

                            <div className="quiz-actions">

                                <button
                                    className="edit-btn"
                                    onClick={() =>
                                        navigate(`/edit-quiz/${quiz._id}`)
                                    }
                                >
                                    <Pencil size={17} />
                                    Edit
                                </button>

                                <button
                                    className="delete-btn"
                                    onClick={() =>
                                        handleDeleteQuiz(quiz._id)
                                    }
                                >
                                    <Trash2 size={17} />
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default ManageQuizzes;