
import AdminDashboard from "./pages/AdminDashboard";
import QuestionBank from "./pages/QuestionBank";
import socket from "./socket/socket";
import HostSettings from "./pages/HostSettings";
import HostReports from "./pages/HostReports";
import StudentResults from "./pages/StudentResults";
import EditQuiz from "./pages/EditQuiz";
import ManageQuizzes from "./pages/ManageQuizzes";
import CreateQuiz from "./pages/CreateQuiz";
import HostDashboard from "./pages/HostDashboard";
import LiveQuizRoom from "./pages/LiveQuizRoom";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import StudentDashboard from "./pages/StudentDashboard";
import QuizPage from "./pages/QuizPage";

function App() {
  return (
    <Routes>
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/question-bank" element={<QuestionBank />} />
      <Route path="/host-settings" element={<HostSettings />} />
      <Route path="/host-reports" element={<HostReports />} />
      <Route path="/student-results" element={<StudentResults />} />
      <Route path="/edit-quiz/:id" element={<EditQuiz />} />
      <Route path="/manage-quizzes" element={<ManageQuizzes />} />
      <Route path="/create-quiz" element={<CreateQuiz />} />
      <Route path="/host" element={<HostDashboard />} />
      <Route path="/live-quiz" element={<LiveQuizRoom />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/student" element={<StudentDashboard />} />
      <Route path="/quiz/:quizId" element={<QuizPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
