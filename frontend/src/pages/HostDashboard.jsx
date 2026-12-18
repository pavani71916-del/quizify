
import socket, { connectSocket } from "../socket/socket";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/HostDashboard.css";

import {
    LayoutDashboard,
    BookOpen,
    Users,
    PlusCircle,
    BarChart3
} from "lucide-react";

import { getQuizzes } from "../api/quizService";

function HostDashboard() {
    const navigate = useNavigate();

    const [livePin, setLivePin] = useState("");
    const [pinGenerated, setPinGenerated] = useState(false);

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedQuizId, setSelectedQuizId] = useState("");
    const [creatingSession, setCreatingSession] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("error");

    // Fetch quizzes from MongoDB
    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
               const data = await getQuizzes();

const quizList = Array.isArray(data)
    ? data
    : Array.isArray(data?.quizzes)
        ? data.quizzes
        : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.results)
                ? data.results
                : [];

setQuizzes(quizList);
            } catch (error) {
                console.error("Error fetching quizzes:", error);
                setMessage("Unable to load quizzes from the server.");
                setMessageType("error");
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    // Generate Live Quiz PIN
    const generatePin = () => {
        setMessage("");

        if (!selectedQuizId) {
            setMessage("Please select a quiz before generating a PIN.");
            setMessageType("error");
            return;
        }

        setCreatingSession(true);
        connectSocket();

        socket.emit("create-session", { quizId: selectedQuizId }, (response) => {
            setCreatingSession(false);

            if (!response?.ok) {
                setMessage(response?.message || "Unable to create live session.");
                setMessageType("error");
                return;
            }

            setLivePin(response.pin);

            sessionStorage.setItem(
                `quizifyHostToken:${response.pin}`,
                response.hostToken
            );

            setPinGenerated(true);
            localStorage.setItem("activeQuizPin", response.pin);

            setMessage("Live Quiz PIN generated successfully!");
            setMessageType("success");
        });
    };

    // Open Waiting Room
    const startLiveQuiz = () => {
        if (!livePin) {
            setMessage("Please generate a PIN first!");
            setMessageType("error");
            return;
        }

        localStorage.setItem("activeQuizPin", livePin);
        navigate(`/live-quiz?pin=${livePin}&role=host`);
    };

    const totalQuestions = quizzes.reduce(
        (total, quiz) => total + (quiz.questions?.length || 0),
        0
    );

    return (
        <div className="host-dashboard">

            {/* Sidebar */}
            <aside className="host-sidebar">

                <h2>Quizify</h2>
                <p>HOST PANEL</p>

                <nav>
                    <a href="#">Dashboard</a>

                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/manage-quizzes");
                        }}
                    >
                        My Quizzes
                    </a>

                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/create-quiz");
                        }}
                    >
                        Create Quiz
                    </a>

                    <a href="#">Live Sessions</a>

                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/student-results");
                        }}
                    >
                        Students
                    </a>

                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/host-reports");
                        }}
                    >
                        Reports
                    </a>

                    <a
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            navigate("/host-settings");
                        }}
                    >
                        Settings
                    </a>
                </nav>

                <button onClick={() => navigate("/")}>
                    Logout
                </button>

            </aside>

            {/* Main Content */}
            <main className="host-main">

                <header className="host-header">

                    <div>
                        <h1>Host Dashboard</h1>
                        <p>
                            Welcome back! Manage your quizzes and live sessions.
                        </p>
                    </div>

                    <button
                        className="create-btn"
                        onClick={() => navigate("/create-quiz")}
                    >
                        <PlusCircle size={18} />
                        Create Quiz
                    </button>

                </header>

                {/* Statistics */}
                <section className="host-stats">

                    <div className="stat-card">
                        <BookOpen />
                        <h3>Total Quizzes</h3>
                        <h2>{quizzes.length}</h2>
                    </div>

                    <div className="stat-card">
                        <Users />
                        <h3>Total Students</h3>
                        <h2>—</h2>
                    </div>

                    <div className="stat-card">
                        <BarChart3 />
                        <h3>Total Questions</h3>
                        <h2>{totalQuestions}</h2>
                    </div>

                    <div className="stat-card">
                        <LayoutDashboard />
                        <h3>Active Sessions</h3>
                        <h2>—</h2>
                    </div>

                </section>

                {/* Recent Quizzes */}
                <section className="host-content">

                    <h2>Recent Quizzes</h2>

                    <div className="quiz-table">

                        {loading ? (
                            <p>Loading quizzes...</p>
                        ) : quizzes.length === 0 ? (
                            <p>No quizzes created yet.</p>
                        ) : (
                            quizzes.slice().reverse().map((quiz) => (
                                <div
                                    className="quiz-row"
                                    key={quiz._id}
                                >
                                    <span>{quiz.title}</span>
                                    <span>{quiz.subject}</span>
                                    <span>
                                        {quiz.questions?.length || 0} Questions
                                    </span>
                                    <span className="status">
                                        Created
                                    </span>
                                </div>
                            ))
                        )}

                    </div>

                </section>

                {/* Live Quiz Session */}
                <div className="live-session-card">

                    <h2>Live Quiz Session</h2>

                    <p>
                        Generate a PIN for students to join your live quiz.
                    </p>

                    <label
                        className="live-quiz-select-label"
                        htmlFor="live-quiz-select"
                    >
                        Choose a quiz
                    </label>

                    <select
                        id="live-quiz-select"
                        value={selectedQuizId}
                        onChange={(e) => {
                            setSelectedQuizId(e.target.value);
                            setMessage("");
                        }}
                        disabled={creatingSession}
                    >
                        <option value="">Select a quiz...</option>

                        {quizzes.map((quiz) => (
                            <option key={quiz._id} value={quiz._id}>
                                {quiz.title}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={generatePin}
                        disabled={creatingSession || !selectedQuizId}
                    >
                        {creatingSession
                            ? "Creating session..."
                            : "Generate Live Quiz PIN"}
                    </button>

                    {/* Inline Message */}
                    {message && (
                        <p
                            role="alert"
                            style={{
                                color: messageType === "success"
                                    ? "green"
                                    : "#dc2626",
                                marginTop: "12px",
                                fontWeight: "600"
                            }}
                        >
                            {message}
                        </p>
                    )}

                    <button
                        onClick={startLiveQuiz}
                        disabled={!livePin}
                    >
                        Open Waiting Room
                    </button>

                    {pinGenerated && (
                        <div className="generated-pin">
                            <h3>Your Live Quiz PIN</h3>
                            <h1>{livePin}</h1>
                            <p>Share this PIN with your students.</p>
                        </div>
                    )}

                </div>

            </main>

        </div>
    );
}

export default HostDashboard;
