
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import {
    BookOpen,
    LayoutDashboard,
    Compass,
    History,
    Trophy,
    Search,
    Bell,
    UserRound,
    Clock3,
    Zap,
    ArrowUpRight,
    Play,
    Users,
    LogOut
} from "lucide-react";

import "../styles/StudentDashboard.css";
import { getQuizzes, getMyAttempts } from "../api/quizService";

function StudentDashboard() {
    const navigate = useNavigate();

    const [quizData, setQuizData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempts, setAttempts] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [category, setCategory] = useState("All");

    const [pin, setPin] = useState("");
    const [message, setMessage] = useState("");
    const [selectedQuiz, setSelectedQuiz] = useState(null);

    const categories = [
        "All",
        "Programming",
        "Computer Science",
        "Mathematics"
    ];

    // LOAD QUIZZES
    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getQuizzes();

                const quizList = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.quizzes)
                        ? data.quizzes
                        : Array.isArray(data?.data?.quizzes)
                            ? data.data.quizzes
                            : Array.isArray(data?.data)
                                ? data.data
                                : Array.isArray(data?.results)
                                    ? data.results
                                    : [];

                setQuizData(quizList);
                console.log("Quizzes loaded:", quizList);

            } catch (err) {
                console.error("Unable to load quizzes:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load quizzes. Please try again."
                );

                setQuizData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    // LOAD STUDENT QUIZ HISTORY
    useEffect(() => {
        const fetchAttempts = async () => {
            try {
                const data = await getMyAttempts();

                console.log("My quiz attempts response:", data);

                const resultList = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.attempts)
                        ? data.attempts
                        : Array.isArray(data?.results)
                            ? data.results
                            : Array.isArray(data?.data?.attempts)
                                ? data.data.attempts
                                : Array.isArray(data?.data)
                                    ? data.data
                                    : [];

                const formattedAttempts = resultList.map((result) => {
                    const score = Number(
                        result.score ??
                        result.correctAnswers ??
                        0
                    );

                    const totalQuestions = Number(
                        result.totalQuestions ??
                        result.selectedQuestionIds?.length ??
                        result.questions?.length ??
                        0
                    );

                    const percentage = totalQuestions > 0
                        ? Math.round(
                            result.percentage ??
                            (score / totalQuestions) * 100
                        )
                        : 0;

                    return {
                        id: result._id || result.id,
                        quizTitle:
                            result.quizTitle ||
                            result.quiz?.title ||
                            "Quiz Attempt",
                        correctAnswers: score,
                        totalQuestions,
                        percentage,
                        completedAt:
                            result.submittedAt ||
                            result.completedAt ||
                            result.updatedAt ||
                            result.createdAt
                    };
                });

                setAttempts(formattedAttempts);

                console.log(
                    "Formatted quiz history:",
                    formattedAttempts
                );

            } catch (err) {
                console.error(
                    "Unable to load quiz history:",
                    err.response?.data || err.message
                );

                setAttempts([]);
            }
        };

        fetchAttempts();
    }, []);

    // TOTAL POINTS
    const totalPoints = attempts.reduce(
        (total, attempt) =>
            total + Number(attempt.correctAnswers || 0),
        0
    );

    // FILTER QUIZZES
    const filteredQuizzes = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return quizData.filter((quiz) => {
            const subject = String(
                quiz.category || quiz.subject || ""
            ).trim().toLowerCase();

            const title = String(
                quiz.title || ""
            ).toLowerCase();

            const matchesCategory =
                category.toLowerCase() === "all" ||
                subject === category.trim().toLowerCase();

            const matchesSearch =
                title.includes(search) ||
                subject.includes(search);

            return matchesCategory && matchesSearch;
        });
    }, [quizData, category, searchTerm]);

    // JOIN LIVE QUIZ
    const handleJoinGame = (e) => {
        e.preventDefault();

        if (!/^\d{6}$/.test(pin)) {
            setMessage("Please enter a valid six-digit game PIN.");
            return;
        }

        const studentName = window.prompt("Enter your name:");

        if (!studentName || !studentName.trim()) {
            setMessage("Please enter your name to join.");
            return;
        }

        const studentEmail =
            window.prompt("Enter your email address (optional):") || "";

        sessionStorage.setItem(
            "liveStudentName",
            studentName.trim()
        );

        sessionStorage.setItem(
            "liveStudentEmail",
            studentEmail.trim()
        );

        navigate(
            `/live-quiz?pin=${encodeURIComponent(pin)}&role=student`
        );
    };

    return (
        <div className="student-layout">

            {/* SIDEBAR */}
            <aside className="student-sidebar">

                <div className="student-brand">
                    <div className="student-logo">📖</div>
                    <h2>quizify<span>.</span></h2>
                </div>

                <p className="sidebar-label">MENU</p>

                <nav className="student-nav">

                    <a href="#dashboard" className="nav-item active">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </a>

                    <a href="#quizzes" className="nav-item">
                        <Compass size={19} />
                        Explore Quizzes
                    </a>

                    <a href="#history" className="nav-item">
                        <History size={19} />
                        My Quiz History
                    </a>

                    <a href="#leaderboard" className="nav-item">
                        <Trophy size={19} />
                        Leaderboard
                    </a>

                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-help">
                        <div>💡</div>
                        <h4>Keep learning!</h4>
                        <p>
                            Every quiz brings you one step forward.
                        </p>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={() => {
                            window.location.href = "/login";
                        }}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="student-main" id="dashboard">

                {/* TOP HEADER */}
                <header className="student-header">

                    <div>
                        <p className="header-date">
                            YOUR LEARNING SPACE
                        </p>
                        <h2>Student Dashboard</h2>
                    </div>

                    <div className="header-right">

                        <label className="header-search">
                            <Search size={18} />

                            <input
                                type="search"
                                placeholder="Search quizzes..."
                                value={searchTerm}
                                onChange={(e) =>
                                    setSearchTerm(e.target.value)
                                }
                            />
                        </label>

                        <button
                            className="notification-btn"
                            type="button"
                            aria-label="Notifications"
                        >
                            <Bell size={20} />
                        </button>

                        <div className="student-profile">

                            <div className="profile-avatar">
                                <UserRound size={22} />
                            </div>

                            <div>
                                <strong>Student</strong>
                                <span>Learner</span>
                            </div>

                        </div>

                    </div>

                </header>

                {/* WELCOME BANNER */}
                <section className="student-welcome">

                    <div className="welcome-content">

                        <span className="welcome-badge">
                            <Zap size={14} />
                            READY TO LEARN?
                        </span>

                        <h1>
                            Welcome back, <span>Student!</span>
                        </h1>

                        <p>
                            Keep exploring, keep practicing and make
                            every answer count.
                        </p>

                        <a href="#quizzes" className="welcome-button">
                            Explore quizzes
                            <ArrowUpRight size={17} />
                        </a>

                    </div>

                    <div className="welcome-art">
                        <div className="welcome-circle">🎓</div>
                        <span className="welcome-star">✦</span>
                        <span className="welcome-star second">✧</span>
                    </div>

                </section>

                {/* STATISTICS */}
                <section className="student-stats">

                    <div className="stat-card">

                        <div className="stat-icon violet">
                            <BookOpen size={22} />
                        </div>

                        <div>
                            <p>Available Quizzes</p>
                            <h2>
                                {quizData.length
                                    .toString()
                                    .padStart(2, "0")}
                            </h2>
                        </div>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon orange">
                            <Trophy size={22} />
                        </div>

                        <div>
                            <p>Quizzes Completed</p>
                            <h2>
                                {attempts.length
                                    .toString()
                                    .padStart(2, "0")}
                            </h2>
                        </div>

                    </div>

                    <div className="stat-card">

                        <div className="stat-icon green">
                            <Zap size={22} />
                        </div>

                        <div>
                            <p>Total Points</p>
                            <h2>
                                {totalPoints
                                    .toString()
                                    .padStart(3, "0")}
                            </h2>
                        </div>

                    </div>

                </section>

                {/* AVAILABLE QUIZZES */}
                <section className="quiz-section" id="quizzes">

                    <div className="section-heading">

                        <div>
                            <h2>Explore Quizzes</h2>
                            <p>
                                Choose a subject and test your knowledge.
                            </p>
                        </div>

                        <span className="quiz-count">
                            {filteredQuizzes.length} quizzes
                        </span>

                    </div>

                    {/* CATEGORY FILTER */}
                    <div className="category-list">

                        {categories.map((item) => (
                            <button
                                key={item}
                                className={
                                    category === item
                                        ? "category-btn selected"
                                        : "category-btn"
                                }
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}

                    </div>

                    {/* QUIZ CARDS */}
                    <div className="student-quiz-grid">

                        {loading ? (

                            <p className="no-quizzes">
                                Loading quizzes...
                            </p>

                        ) : error ? (

                            <p className="no-quizzes">
                                {error}
                            </p>

                        ) : filteredQuizzes.length > 0 ? (

                            filteredQuizzes.map((quiz) => {

                                const subject =
                                    quiz.category || quiz.subject || "General";

                                const questions = Array.isArray(quiz.questions)
                                    ? quiz.questions
                                    : [];

                                return (
                                    <article
                                        className="student-quiz-card"
                                        key={quiz._id}
                                    >

                                        <div
                                            className={`quiz-card-icon ${quiz.color || ""}`}
                                        >
                                            {quiz.icon || "📚"}
                                        </div>

                                        <span className="quiz-level">
                                            {quiz.difficulty || "Beginner"}
                                        </span>

                                        <h3>{quiz.title}</h3>

                                        <p className="quiz-subject">
                                            {subject}
                                        </p>

                                        <div className="quiz-details">

                                            <span>
                                                <BookOpen size={15} />
                                                {questions.length} Questions
                                            </span>

                                            <span>
                                                <Clock3 size={15} />
                                                {quiz.duration || 0} min
                                            </span>

                                        </div>

                                        {quiz.randomQuestions &&
                                            quiz.questionLimit > 0 && (
                                                <p className="quiz-random-info">
                                                    Random {quiz.questionLimit} questions
                                                </p>
                                            )}

                                        <button
                                            className="start-quiz-btn"
                                            onClick={() =>
                                                navigate(`/quiz/${quiz._id}`)
                                            }
                                        >
                                            <Play size={16} />
                                            View Quiz
                                        </button>

                                    </article>
                                );
                            })

                        ) : (

                            <p className="no-quizzes">
                                No quizzes found. Try another search or category.
                            </p>

                        )}

                    </div>

                </section>

                {/* LIVE QUIZ */}
                <section className="live-quiz-section">

                    <div className="live-quiz-info">

                        <span className="live-label">
                            <span className="live-indicator"></span>
                            LIVE CHALLENGE
                        </span>

                        <h2>Join a Live Quiz!</h2>

                        <p>
                            Have a game PIN? Enter it below and
                            compete with your friends.
                        </p>

                        <form
                            onSubmit={handleJoinGame}
                            className="pin-form"
                        >

                            <input
                                type="text"
                                placeholder="Enter 6-digit PIN"
                                maxLength={6}
                                inputMode="numeric"
                                value={pin}
                                onChange={(e) => {
                                    setPin(
                                        e.target.value.replace(/\D/g, "")
                                    );
                                    setMessage("");
                                }}
                            />

                            <button type="submit">
                                Join Game
                                <ArrowUpRight size={16} />
                            </button>

                        </form>

                        {message && (
                            <p className="pin-message" role="status">
                                {message}
                            </p>
                        )}

                    </div>

                    <div className="live-illustration">
                        <Users size={65} />
                        <Trophy size={42} />
                    </div>

                </section>

                {/* QUIZ HISTORY */}
                <section className="history-section" id="history">

                    <div>
                        <h2>My Recent Activity</h2>

                        <p>
                            Your completed quiz attempts will appear here.
                        </p>
                    </div>

                    <div className="history-list">

                        {attempts.length > 0 ? (

                            attempts.map((attempt) => (

                                <article
                                    className="history-item"
                                    key={attempt.id}
                                >

                                    <div className="history-icon">
                                        📚
                                    </div>

                                    <div className="history-details">

                                        <h3>{attempt.quizTitle}</h3>

                                        <p>
                                            {attempt.completedAt
                                                ? new Date(
                                                    attempt.completedAt
                                                ).toLocaleString()
                                                : "Date unavailable"}
                                        </p>

                                    </div>

                                    <div className="history-score">

                                        <strong>
                                            {attempt.percentage}%
                                        </strong>

                                        <span>
                                            {attempt.correctAnswers}/
                                            {attempt.totalQuestions} Correct
                                        </span>

                                    </div>

                                </article>

                            ))

                        ) : (

                            <div className="empty-history">

                                <History size={35} />

                                <p>No quiz attempts yet.</p>

                                <span>
                                    Complete your first quiz to see your history.
                                </span>

                            </div>

                        )}

                    </div>

                </section>

                {/* FOOTER */}
                <footer className="student-footer">
                    © 2026 Quizify. Learn · Play · Grow.
                </footer>

            </main>

            {/* QUIZ PREVIEW MODAL */}
            {selectedQuiz && (

                <div className="quiz-modal-overlay">

                    <div className="quiz-modal">

                        <button
                            className="modal-close"
                            onClick={() => setSelectedQuiz(null)}
                            aria-label="Close quiz preview"
                        >
                            ×
                        </button>

                        <div className="modal-emoji">
                            {selectedQuiz.icon || "📚"}
                        </div>

                        <h2>{selectedQuiz.title}</h2>

                        <p>
                            {selectedQuiz.category ||
                                selectedQuiz.subject ||
                                "General"}
                        </p>

                        <div className="modal-details">

                            <span>
                                {Array.isArray(selectedQuiz.questions)
                                    ? selectedQuiz.questions.length
                                    : selectedQuiz.questions || 0} Questions
                            </span>

                            <span>
                                {selectedQuiz.duration || 0} min
                            </span>

                            <span>
                                {selectedQuiz.difficulty || "Beginner"}
                            </span>

                        </div>

                        <p className="modal-note">
                            This is a quiz preview.
                        </p>

                        <button
                            className="start-quiz-btn"
                            onClick={() => setSelectedQuiz(null)}
                        >
                            Close Preview
                        </button>

                    </div>

                </div>

            )}

        </div>
    );
}

export default StudentDashboard;
