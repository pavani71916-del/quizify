
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  BookOpen,
  X,
  RefreshCw,
  AlertTriangle
} from "lucide-react";

import {
  getAllBankQuestions,
  addBankQuestion,
  updateBankQuestion,
  deleteBankQuestion
} from "../api/adminService";

import "../styles/QuestionBank.css";

const emptyForm = {
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: "",
  category: "",
  difficulty: "Medium"
};

function QuestionBank() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [questionToDelete, setQuestionToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ADMIN AUTHENTICATION
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (user.role !== "admin" || !localStorage.getItem("token")) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // LOAD QUESTIONS
  const loadQuestions = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllBankQuestions({
        search: search || undefined,
        category: category || undefined,
        difficulty: difficulty || undefined
      });

      setQuestions(data.questions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load questions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [search, category, difficulty]);

  // OPEN ADD FORM
  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // OPEN EDIT FORM
  const openEditForm = (question) => {
    setForm({
      questionText: question.questionText,
      options: [...question.options],
      correctAnswer: question.correctAnswer,
      category: question.category,
      difficulty: question.difficulty
    });

    setEditingId(question._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // UPDATE OPTION
  const updateOption = (index, value) => {
    setForm(previous => ({
      ...previous,
      options: previous.options.map((option, i) =>
        i === index ? value : option
      )
    }));
  };

  // ADD / UPDATE QUESTION
  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanOptions = form.options
      .map(option => option.trim())
      .filter(Boolean);

    if (cleanOptions.length < 2) {
      setError("Enter at least two options.");
      return;
    }

    if (!cleanOptions.includes(form.correctAnswer.trim())) {
      setError("Select a correct answer matching one of the options.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        options: cleanOptions,
        correctAnswer: form.correctAnswer.trim()
      };

      const response = editingId
        ? await updateBankQuestion(editingId, payload)
        : await addBankQuestion(payload);

      setSuccess(response.message);
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadQuestions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save question."
      );
    } finally {
      setSaving(false);
    }
  };

  // OPEN DELETE CONFIRMATION
  const openDeleteConfirmation = (question) => {
    setQuestionToDelete(question);
    setError("");
    setSuccess("");
  };

  // DELETE QUESTION
  const handleDelete = async () => {
    if (!questionToDelete || deleting) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      const response = await deleteBankQuestion(questionToDelete._id);

      setSuccess(response.message);
      setQuestionToDelete(null);

      await loadQuestions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete question."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="question-bank-page">

      {/* NAVBAR */}
      <header className="qb-navbar">
        <div className="qb-brand">
          <BookOpen size={25} />
          <div>
            <h2>Quizify</h2>
            <span>Question Bank Management</span>
          </div>
        </div>

        <button
          className="qb-back-button"
          onClick={() => navigate("/admin")}
        >
          <ArrowLeft size={17} />
          Admin Dashboard
        </button>
      </header>

      <main className="qb-container">

        {/* PAGE HEADING */}
        <section className="qb-heading">
          <div>
            <span className="qb-eyebrow">ADMINISTRATION</span>
            <h1>Question Bank</h1>
            <p>Create, organize and manage quiz questions.</p>
          </div>

          <button
            className="qb-add-button"
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Question
          </button>
        </section>

        {/* MESSAGES */}
        {error && (
          <div className="qb-message error">
            {error}
          </div>
        )}

        {success && (
          <div className="qb-message success">
            {success}
          </div>
        )}

        {/* SEARCH AND FILTERS */}
        <section className="qb-toolbar">

          <div className="qb-search">
            <Search size={18} />

            <input
              placeholder="Search questions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>

            {[...new Set(questions.map(q => q.category))].map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={e => setDifficulty(e.target.value)}
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <button
            className="qb-refresh-button"
            onClick={loadQuestions}
            disabled={loading}
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>

        </section>

        {/* QUESTION COUNT */}
        <div className="qb-count">
          Total Questions: <strong>{questions.length}</strong>
        </div>

        {/* QUESTION LIST */}
        {loading ? (
          <div className="qb-empty">
            Loading questions...
          </div>
        ) : questions.length === 0 ? (
          <div className="qb-empty">
            <BookOpen size={35} />
            <h3>No questions found</h3>
            <p>Add a question or change your filters.</p>
          </div>
        ) : (
          <section className="qb-list">

            {questions.map((question, index) => (
              <article className="qb-card" key={question._id}>

                <div className="qb-card-top">
                  <span className="qb-number">
                    Question {index + 1}
                  </span>

                  <div className="qb-tags">
                    <span className="qb-category">
                      {question.category}
                    </span>

                    <span className={`qb-difficulty ${question.difficulty?.toLowerCase()}`}>
                      {question.difficulty}
                    </span>
                  </div>
                </div>

                <h3>{question.questionText}</h3>

                <div className="qb-options">
                  {question.options.map((option, i) => (
                    <div
                      key={i}
                      className={
                        option === question.correctAnswer
                          ? "qb-option correct"
                          : "qb-option"
                      }
                    >
                      <span>
                        {String.fromCharCode(65 + i)}.
                      </span>

                      {option}

                      {option === question.correctAnswer && (
                        <strong>Correct Answer</strong>
                      )}
                    </div>
                  ))}
                </div>

                {/* ACTION BUTTONS */}
                <div className="qb-card-actions">

                  <button onClick={() => openEditForm(question)}>
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="qb-delete"
                    onClick={() => openDeleteConfirmation(question)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>

                </div>

              </article>
            ))}

          </section>
        )}

      </main>

      {/* ADD / EDIT QUESTION MODAL */}
      {showForm && (
        <div className="qb-modal-overlay">

          <div className="qb-modal">

            <div className="qb-modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Question" : "Add New Question"}
                </h2>

                <p>
                  Enter the question and its answer options.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="qb-close"
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Question</label>

              <textarea
                value={form.questionText}
                onChange={e => setForm({
                  ...form,
                  questionText: e.target.value
                })}
                placeholder="Enter your question"
                required
              />

              <label>Answer Options</label>

              {form.options.map((option, index) => (
                <input
                  key={index}
                  value={option}
                  onChange={e => updateOption(index, e.target.value)}
                  placeholder={`Option ${String.fromCharCode(65 + index)}`}
                />
              ))}

              <label>Correct Answer</label>

              <select
                value={form.correctAnswer}
                onChange={e => setForm({
                  ...form,
                  correctAnswer: e.target.value
                })}
                required
              >
                <option value="">Select correct answer</option>

                {form.options.filter(Boolean).map((option, index) => (
                  <option key={index} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <label>Subject / Category</label>

              <input
                value={form.category}
                onChange={e => setForm({
                  ...form,
                  category: e.target.value
                })}
                placeholder="e.g. Java, Python, Computer Science"
                required
              />

              <label>Difficulty Level</label>

              <select
                value={form.difficulty}
                onChange={e => setForm({
                  ...form,
                  difficulty: e.target.value
                })}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <button
                type="submit"
                className="qb-submit-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Question"
                    : "Save Question"}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* CUSTOM DELETE CONFIRMATION MODAL */}
      {questionToDelete && (
        <div
          className="qb-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setQuestionToDelete(null);
            }
          }}
        >
          <div
            className="qb-modal"
            style={{ maxWidth: "430px" }}
          >

            <div className="qb-modal-heading">

              <div>
                <h2>Delete Question?</h2>
                <p>Are you sure you want to delete this question?</p>
              </div>

              <button
                type="button"
                className="qb-close"
                onClick={() => setQuestionToDelete(null)}
                disabled={deleting}
              >
                <X size={20} />
              </button>

            </div>

            <div
              style={{
                padding: "16px",
                background: "rgba(239, 68, 68, 0.08)",
                borderRadius: "10px",
                marginBottom: "20px"
              }}
            >
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "10px",
                color: "#dc2626"
              }}>
                <AlertTriangle size={19} />
                <strong>Warning</strong>
              </div>

              <strong>{questionToDelete.questionText}</strong>

              <p style={{ marginBottom: 0 }}>
                This action cannot be undone.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px"
              }}
            >

              <button
                type="button"
                className="qb-back-button"
                onClick={() => setQuestionToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  background: "#dc2626",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 18px",
                  cursor: deleting ? "not-allowed" : "pointer",
                  fontWeight: "600",
                  opacity: deleting ? 0.7 : 1
                }}
              >
                {deleting ? "Deleting..." : "Delete Question"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default QuestionBank;
