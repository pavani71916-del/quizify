import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Award, CheckCircle } from "lucide-react";
import { getResults } from "../api/resultService";
import "../styles/StudentResults.css";

function StudentResults() {
    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const data = await getResults();
                setStudents(data);
            } catch (err) {
                console.error("Unable to fetch results:", err);
                setError("Unable to load student results.");
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, []);

    const totalStudents = students.length;

    const completedStudents = students.filter(
        (student) => student.status === "Completed"
    ).length;

    const getPercentage = (student) => {
        const total = Number(student.totalQuestions || 0);

        if (total === 0) return 0;

        return (Number(student.score || 0) / total) * 100;
    };

    const averageScore =
        totalStudents > 0
            ? (
                students.reduce(
                    (total, student) => total + getPercentage(student),
                    0
                ) / totalStudents
            ).toFixed(1)
            : 0;

    return (
        <div className="student-results-page">

            <button
                className="results-back-btn"
                onClick={() => navigate("/host")}
            >
                <ArrowLeft size={18} /> Back to Dashboard
            </button>

            <h1>Student Participation & Results</h1>
            <p>View student participation and quiz performance.</p>

            <div className="results-stats">

                <div className="result-stat-card">
                    <Users size={28} />
                    <h2>{totalStudents}</h2>
                    <p>Total Students</p>
                </div>

                <div className="result-stat-card">
                    <CheckCircle size={28} />
                    <h2>{completedStudents}</h2>
                    <p>Completed Quizzes</p>
                </div>

                <div className="result-stat-card">
                    <Award size={28} />
                    <h2>{averageScore}%</h2>
                    <p>Average Score</p>
                </div>

            </div>

            <div className="results-table-container">

                <h2>Student Results</h2>

                {loading ? (
                    <p className="no-results">Loading student results...</p>
                ) : error ? (
                    <p className="no-results">{error}</p>
                ) : students.length === 0 ? (
                    <p className="no-results">
                        No student results available yet.
                    </p>
                ) : (

                    <table>
                        <thead>
                            <tr>
                                <th>Student Name</th>
                                <th>Quiz</th>
                                <th>Score</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map((student) => (
                                <tr key={student._id}>
                                    <td>{student.studentName}</td>
                                    <td>{student.quizTitle}</td>
                                    <td>{getPercentage(student).toFixed(1)}%</td>
                                    <td>{student.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                )}

            </div>
        </div>
    );
}

export default StudentResults;