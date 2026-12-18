import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Users, Trophy, Clock, ArrowLeft, Zap, AlertCircle } from "lucide-react";
import socket from "../socket/socket";
import "../styles/LiveQuiz.css";

export default function LiveQuizRoom() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const pin = params.get("pin") || "";
  const role = params.get("role") || "student";
  const [participants, setParticipants] = useState([]);
  const [status, setStatus] = useState(role === "host" ? "Waiting for students" : "Joining session...");
  const [error, setError] = useState("");
  const [question, setQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(-1);
  const [remaining, setRemaining] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [answerState, setAnswerState] = useState("");
  const [answered, setAnswered] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [progress, setProgress] = useState(null);
  const [quizTitle, setQuizTitle] = useState("");

  const onJoinError = useCallback((message) => { setError(message); setStatus("Unable to join"); }, []);
  const submitAnswer = () => {
    if (!selectedAnswer || answered || !question) return;
    socket.emit("submit-answer", { pin, questionIndex, answer: selectedAnswer }, (response) => {
      if (!response?.ok) { setAnswerState(response?.message || "Answer could not be submitted."); return; }
      setAnswered(true);
      setAnswerState(response.correct ? "Answer recorded — correct!" : "Answer recorded.");
    });
  };

  useEffect(() => {
    const onParticipants = (list) => setParticipants(Array.isArray(list) ? list : []);
    const onJoinSuccess = (data) => { setStatus(data.message); setError(""); };
    const onStarted = (data) => { setStatus("Quiz Started!"); setQuizTitle(data?.quizTitle || ""); };
    const onQuestion = (data) => {
      setQuestion(data); setQuestionIndex(data.index); setRemaining(Math.max(0, Math.ceil((data.endsAt - Date.now()) / 1000)));
      setSelectedAnswer(""); setAnswered(false); setAnswerState(""); setStatus("Quiz in progress");
    };
    const onTimer = (data) => { if (data.questionIndex === questionIndex || questionIndex < 0) setRemaining(data.remaining); };
    const onFinished = (data) => { setQuestion(null); setLeaderboard(data.leaderboard || []); setQuizTitle(data.quizTitle || quizTitle); setStatus("Quiz Completed!"); };
    const onProgress = setProgress;
    const onLeaderboard = (rows) => setLeaderboard(Array.isArray(rows) ? rows : []);
    socket.on("participant-joined", onParticipants);
    socket.on("join-success", onJoinSuccess);
    socket.on("join-error", onJoinError);
    socket.on("quiz-started", onStarted);
    socket.on("live-question", onQuestion);
    socket.on("live-timer", onTimer);
    socket.on("live-finished", onFinished);
    socket.on("live-progress", onProgress);
    socket.on("live-leaderboard", onLeaderboard);

    if (role === "host") {
      const hostToken = sessionStorage.getItem(`quizifyHostToken:${pin}`);
      socket.emit("host-rejoin", { pin, hostToken }, (r) => { if (!r?.ok) onJoinError(r?.message || "Unable to reconnect host."); else if (r.status === "running") setStatus("Quiz in progress"); else if (r.status === "completed") setStatus("Quiz Completed!"); });
    } else {
      const studentName = sessionStorage.getItem("liveStudentName");
      const studentEmail = sessionStorage.getItem("liveStudentEmail") || "";
      socket.emit("join-session", { pin, studentName, studentEmail }, (r) => {
        if (!r?.ok) onJoinError(r?.message || "Unable to join session.");
        else { setStatus(r.message); setError(""); }
      });
    }
    return () => {
      socket.off("participant-joined", onParticipants); socket.off("join-success", onJoinSuccess);
      socket.off("join-error", onJoinError); socket.off("quiz-started", onStarted);
      socket.off("live-question", onQuestion); socket.off("live-timer", onTimer);
      socket.off("live-finished", onFinished); socket.off("live-progress", onProgress);
      socket.off("live-leaderboard", onLeaderboard);
    };
  }, [pin, role, onJoinError]);

  const hostToken = sessionStorage.getItem(`quizifyHostToken:${pin}`);
  const startQuiz = () => socket.emit("start-session", { pin, hostToken }, (r) => { if (!r?.ok) setError(r?.message || "Could not start quiz."); });
  const nextQuestion = () => socket.emit("host-next-question", { pin, hostToken }, (r) => { if (!r?.ok) setError(r?.message || "Could not advance question."); });

  return (
    <div className="live-room-page">
      <header className="live-room-header"><h2>QUIZIFY<span>.</span></h2><button onClick={() => navigate(role === "host" ? "/host" : "/student")} className="exit-room"><ArrowLeft size={17}/> Exit Room</button></header>
      <main className="live-room-content">
        <div className="live-room-badge"><span/> LIVE QUIZ SESSION</div>
        <h1>{role === "host" ? "Host control room" : "You're in the"} <span>{role === "host" ? "" : "Game Room!"}</span></h1>
        <section className="pin-display-card"><p>YOUR GAME PIN</p><h2>{pin}</h2><span>{quizTitle || "Share this PIN with participants."}</span></section>
        <section className="room-status"><div className="room-status-icon"><Clock size={27}/></div><h2>{status}</h2>{error && <p className="live-error"><AlertCircle size={16}/> {error}</p>}
          {question && <div className="live-question-panel">
            <p>Question {question.index + 1} of {question.total}</p><h2>{question.questionText}</h2>
            <div className="live-countdown"><Clock size={18}/> {remaining}s remaining</div>
            {role === "student" ? <>
              <div className="live-options">{question.options.map((option, i) => <button key={`${i}-${option}`} className={selectedAnswer === option ? "selected" : ""} disabled={answered || remaining <= 0} onClick={() => setSelectedAnswer(option)}>{option}</button>)}</div>
              <button className="start-live-btn" disabled={!selectedAnswer || answered || remaining <= 0} onClick={submitAnswer}>{answered ? "Answer submitted" : "Submit answer"}</button>
              {answerState && <p>{answerState}</p>}
            </> : <>
              <p>Answers received: {progress?.answered ?? 0} / {progress?.total ?? participants.length}</p>
              <button className="start-live-btn" onClick={nextQuestion}>Next question</button>
            </>}
          </div>}
          {!question && status !== "Quiz Completed!" && role === "student" && <p>Waiting for the host to start the quiz.</p>}
        </section>
        <section className="participant-card"><div className="participant-icon"><Users size={25}/></div><div><h3>Participants ({participants.length})</h3>{participants.length ? participants.map(p => <p key={p.id}>{p.name}</p>) : <p>Waiting for participants...</p>}</div></section>
        {role === "host" && status === "Waiting for students" && <button className="start-live-btn" disabled={!participants.length} onClick={startQuiz}>Start Live Quiz</button>}
        {leaderboard.length > 0 && <section className="live-leaderboard"><h2><Trophy/> {status === "Quiz Completed!" ? "Final leaderboard" : "Live leaderboard"}</h2>{leaderboard.map((entry, i) => <div className="leaderboard-row" key={`${entry.name}-${i}`}><strong>#{i + 1} {entry.name}</strong><span>{entry.score} points</span></div>)}</section>}
        <div className="live-room-footer"><Zap size={16}/><span>Stay focused. Your challenge is coming!</span><Trophy size={17}/></div>
      </main>
    </div>
  );
}
