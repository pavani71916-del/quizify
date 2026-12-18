

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    BookOpen,
    Users,
    Award,
    CheckCircle,
    Trophy,
    Clock3
} from "lucide-react";

import "../styles/HostReports.css";

function HostReports() {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [students, setStudents] = useState([]);
    const [liveReports, setLiveReports] = useState([]);

    const [loading, setLoading] = useState(true);
    const [liveLoading, setLiveLoading] = useState(true);

    const [normalError, setNormalError] = useState("");
    const [liveError, setLiveError] = useState("");

    // NORMAL QUIZ REPORTS
    useEffect(() => {
        const fetchReportData = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please login again.");
                }

                const response = await fetch(
                    "http://localhost:5000/api/quizzes/host-reports",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load quiz reports."
                    );
                }

                const reportList = data.reports || [];

                setQuizzes(reportList);

                const allAttempts = reportList.flatMap(
                    (quiz) => quiz.attempts || []
                );

                setStudents(allAttempts);

            } catch (error) {
                console.error("Normal Quiz Reports Error:", error);
                setNormalError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchReportData();
    }, []);

    // LIVE QUIZ REPORTS
    useEffect(() => {
        const fetchLiveReports = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please login again.");
                }

                const response = await fetch(
                    "http://localhost:5000/api/live-quizzes/reports",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Unable to load Live Quiz reports."
                    );
                }

                setLiveReports(data.reports || []);

            } catch (error) {
                console.error("Live Quiz Reports Error:", error);
                setLiveError(error.message);
            } finally {
                setLiveLoading(false);
            }
        };

        fetchLiveReports();
    }, []);

    // NORMAL QUIZ ANALYTICS
    const completed = students.filter(
        (student) => student.status === "submitted"
    ).length;

    const totalStudents = new Set(
        students
            .map((student) =>
                String(student.studentEmail || "")
                    .trim()
                    .toLowerCase()
            )
            .filter(Boolean)
    ).size;

    const averageScore =
        students.length > 0
            ? (
                students.reduce(
                    (total, student) =>
                        total + Number(student.percentage || 0),
                    0
                ) / students.length
            ).toFixed(1)
            : 0;

    // LIVE QUIZ ANALYTICS
    const liveParticipantCount = liveReports.reduce(
        (total, report) =>
            total + (report.participantCount || 0),
        0
    );

    return (
        <div className="host-reports-page">

            <button
                className="report-back-btn"
                onClick={() => navigate("/host")}
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>

            <h1>Host Reports & Analytics</h1>

            <p>
                Monitor quiz performance and student participation.
            </p>

            {/* NORMAL QUIZ ANALYTICS */}

            {loading ? (
                <p>Loading quiz reports...</p>
            ) : normalError ? (
                <p style={{ color: "#dc2626" }}>
                    {normalError}
                </p>
            ) : (
                <>
                    <div className="report-stats">

                        <div className="report-card">
                            <BookOpen />
                            <h2>{quizzes.length}</h2>
                            <p>Total Quizzes</p>
                        </div>

                        <div className="report-card">
                            <Users />
                            <h2>{totalStudents}</h2>
                            <p>Total Students</p>
                        </div>

                        <div className="report-card">
                            <CheckCircle />
                            <h2>{completed}</h2>
                            <p>Completed Quizzes</p>
                        </div>

                        <div className="report-card">
                            <Award />
                            <h2>{averageScore}%</h2>
                            <p>Average Score</p>
                        </div>

                    </div>

                    {/* QUIZ PERFORMANCE */}

                    <div className="report-table">

                        <h2>Quiz Performance Overview</h2>

                        {quizzes.length === 0 ? (
                            <p>No quiz data available yet.</p>
                        ) : (
                            <div
                                style={{
                                    width: "100%",
                                    overflowX: "auto"
                                }}
                            >
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Quiz Title</th>
                                            <th>Category</th>
                                            <th>Questions</th>
                                            <th>Total Attempts</th>
                                            <th>Average Score</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {quizzes.map((quiz) => (
                                            <tr key={quiz.quizId}>
                                                <td>{quiz.title}</td>

                                                <td>
                                                    {quiz.category || "-"}
                                                </td>

                                                <td>
                                                    {quiz.attempts?.[0]
                                                        ?.totalQuestions ?? "-"}
                                                </td>

                                                <td>
                                                    {quiz.totalAttempts}
                                                </td>

                                                <td>
                                                    {quiz.averageScore}%
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </div>

                    {/* NORMAL QUIZ STUDENT DETAILS */}

                    <div className="report-table">

                        <h2>Student Performance Details</h2>

                        {students.length === 0 ? (
                            <p>
                                No completed normal quiz attempts available yet.
                            </p>
                        ) : (
                            <div
                                style={{
                                    width: "100%",
                                    overflowX: "auto"
                                }}
                            >
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Student Name</th>
                                            <th>Email</th>
                                            <th>Score</th>
                                            <th>Percentage</th>
                                            <th>Status</th>
                                            <th>Submitted At</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {students.map((student, index) => (
                                            <tr key={student.attemptId || index}>
                                                <td>
                                                    {student.studentName}
                                                </td>

                                                <td>
                                                    {student.studentEmail}
                                                </td>

                                                <td>
                                                    {student.score}/
                                                    {student.totalQuestions}
                                                </td>

                                                <td>
                                                    {student.percentage}%
                                                </td>

                                                <td>
                                                    {student.status}
                                                </td>

                                                <td>
                                                    {student.submittedAt
                                                        ? new Date(
                                                            student.submittedAt
                                                        ).toLocaleString()
                                                        : "-"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </div>
                </>
            )}

            {/* LIVE QUIZ REPORTS */}

            <section
                className="report-table"
                style={{ marginTop: "35px" }}
            >

                <h2>
                    <Trophy
                        size={24}
                        style={{
                            display: "inline",
                            verticalAlign: "middle",
                            marginRight: "8px"
                        }}
                    />
                    Live Quiz Reports
                </h2>

                <p>
                    Completed live sessions and individual student performance.
                </p>

                {liveLoading ? (
                    <p>Loading Live Quiz reports...</p>
                ) : liveError ? (
                    <p style={{ color: "#dc2626" }}>
                        {liveError}
                    </p>
                ) : liveReports.length === 0 ? (
                    <p>
                        No completed Live Quiz sessions available yet.
                    </p>
                ) : (
                    <>
                        <div className="report-stats">

                            <div className="report-card">
                                <BookOpen />
                                <h2>{liveReports.length}</h2>
                                <p>Completed Live Sessions</p>
                            </div>

                            <div className="report-card">
                                <Users />
                                <h2>{liveParticipantCount}</h2>
                                <p>Total Participants</p>
                            </div>

                        </div>

                        {liveReports.map((report) => (

                            <div
                                key={report.pin}
                                style={{
                                    marginTop: "25px",
                                    padding: "20px",
                                    border: "1px solid #e5e7eb",
                                    borderRadius: "12px",
                                    background: "#ffffff"
                                }}
                            >

                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        flexWrap: "wrap",
                                        gap: "12px"
                                    }}
                                >
                                    <div>
                                        <h3>{report.quizTitle}</h3>

                                        <p>
                                            Game PIN:{" "}
                                            <strong>{report.pin}</strong>
                                        </p>

                                        <p>
                                            <Users
                                                size={15}
                                                style={{
                                                    display: "inline",
                                                    verticalAlign: "middle"
                                                }}
                                            />
                                            {" "}
                                            {report.participantCount} Participants
                                        </p>

                                        <p>
                                            <Clock3
                                                size={15}
                                                style={{
                                                    display: "inline",
                                                    verticalAlign: "middle"
                                                }}
                                            />
                                            {" "}
                                            {report.completedAt
                                                ? new Date(
                                                    report.completedAt
                                                ).toLocaleString()
                                                : "Date unavailable"}
                                        </p>
                                    </div>
                                </div>

                                <h4 style={{ marginTop: "20px" }}>
                                    Student Performance
                                </h4>

                                <div
                                    style={{
                                        width: "100%",
                                        overflowX: "auto"
                                    }}
                                >
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Rank</th>
                                                <th>Student Name</th>
                                                <th>Email</th>
                                                <th>Score</th>
                                                <th>Correct Answers</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {(report.participants || [])
                                                .slice()
                                                .sort(
                                                    (a, b) =>
                                                        a.rank - b.rank
                                                )
                                                .map((participant, index) => (
                                                    <tr
                                                        key={
                                                            participant.userId ||
                                                            participant.participantKey ||
                                                            index
                                                        }
                                                    >
                                                        <td>
                                                            #{participant.rank}
                                                        </td>

                                                        <td>
                                                            {participant.name}
                                                        </td>

                                                        <td>
                                                            {participant.email}
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {participant.score}
                                                                {" "}Points
                                                            </strong>
                                                        </td>

                                                        <td>
                                                            {participant.correctAnswers}
                                                            /
                                                            {participant.totalQuestions}
                                                        </td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>

                            </div>
                        ))}
                    </>
                )}

            </section>

        </div>
    );
}

export default HostReports;
