import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Users, Award, CheckCircle } from "lucide-react";
import { getQuizzes } from "../api/quizService";
import { getResults } from "../api/resultService";
import "../styles/HostReports.css";

function HostReports() {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReportData = async () => {
            try {
                const [quizData, resultData] = await Promise.all([
                    getQuizzes(),
                    getResults()
                ]);

                setQuizzes(Array.isArray(quizData) ? quizData : []);
                setStudents(Array.isArray(resultData) ? resultData : []);
            } catch (error) {
                console.error("Unable to load reports:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReportData();
    }, []);

    const completed = students.filter(
        (student) => student.status === "Completed"
    ).length;

    const totalStudents = new Set(
        students
            .map((student) =>
                String(student.studentEmail || "").trim().toLowerCase()
            )
            .filter((email) => email !== "")
    ).size;


    const averageScore =
        students.length > 0
            ? (
                students.reduce(
                    (total, student) =>
                        total +
                        (student.totalQuestions > 0
                            ? (student.score / student.totalQuestions) * 100
                            : 0),
                    0
                ) / students.length
            ).toFixed(1)
            : 0;

    return (
        <div className="host-reports-page">
            <button
                className="report-back-btn"
                onClick={() => navigate("/host")}
            >
                <ArrowLeft size={18} /> Back to Dashboard
            </button>

            <h1>Host Reports & Analytics</h1>
            <p>Monitor quiz performance and student participation.</p>

            {loading ? (
                <p>Loading reports...</p>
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

                    <div className="report-table">
                        <h2>Quiz Performance Overview</h2>

                        {quizzes.length === 0 ? (
                            <p>No quiz data available yet.</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Quiz Title</th>
                                        <th>Subject</th>
                                        <th>Difficulty</th>
                                        <th>Questions</th>
                                        <th>Duration</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {quizzes.map((quiz) => (
                                        <tr key={quiz._id}>
                                            <td>{quiz.title}</td>
                                            <td>{quiz.subject}</td>
                                            <td>{quiz.difficulty}</td>
                                            <td>{quiz.questions.length}</td>
                                            <td>{quiz.duration} Minutes</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default HostReports;