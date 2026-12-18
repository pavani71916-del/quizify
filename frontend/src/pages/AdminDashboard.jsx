
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Users,
    GraduationCap,
    UserCog,
    BookOpen,
    ClipboardList,
    Trash2,
    Plus,
    RefreshCw,
    LogOut,
    ShieldCheck,
    X,
    Database
} from "lucide-react";

import {
    getAllUsers,
    getAdminStats,
    createHost,
    deleteUser
} from "../api/adminService";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState({});
    const [users, setUsers] = useState([]);

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStudents: 0,
        totalHosts: 0,
        totalAdmins: 0,
        totalQuizzes: 0,
        totalAttempts: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showHostForm, setShowHostForm] = useState(false);
    const [hostName, setHostName] = useState("");
    const [hostEmail, setHostEmail] = useState("");
    const [hostPassword, setHostPassword] = useState("");
    const [creatingHost, setCreatingHost] = useState(false);

    // ADMIN AUTHENTICATION
    useEffect(() => {
        try {
            const savedUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            const token = localStorage.getItem("token");

            setUser(savedUser);

            if (!token || savedUser.role !== "admin") {
                navigate("/login", { replace: true });
            }
        } catch {
            navigate("/login", { replace: true });
        }
    }, [navigate]);

    // LOAD DASHBOARD DATA
    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [usersData, statsData] = await Promise.all([
                getAllUsers(),
                getAdminStats()
            ]);

            setUsers(usersData.users || []);
            setStats(statsData);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load admin dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user.role === "admin") {
            loadDashboard();
        }
    }, [user.role]);

    // CREATE HOST
    const handleCreateHost = async (e) => {
        e.preventDefault();

        try {
            setCreatingHost(true);
            setError("");
            setSuccess("");

            const response = await createHost({
                name: hostName,
                email: hostEmail,
                password: hostPassword
            });

            setSuccess(response.message);

            setHostName("");
            setHostEmail("");
            setHostPassword("");
            setShowHostForm(false);

            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create host account."
            );
        } finally {
            setCreatingHost(false);
        }
    };

    // DELETE USER
    const handleDeleteUser = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await deleteUser(id);

            setSuccess(response.message);

            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete user."
            );
        }
    };

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("quizifyDemoUser");

        navigate("/login");
    };

    // DASHBOARD STATISTICS
    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            color: "purple"
        },
        {
            title: "Students",
            value: stats.totalStudents,
            icon: GraduationCap,
            color: "blue"
        },
        {
            title: "Hosts",
            value: stats.totalHosts,
            icon: UserCog,
            color: "orange"
        },
        {
            title: "Quizzes",
            value: stats.totalQuizzes,
            icon: BookOpen,
            color: "green"
        },
        {
            title: "Quiz Attempts",
            value: stats.totalAttempts,
            icon: ClipboardList,
            color: "pink"
        }
    ];

    return (
        <div className="admin-page">

            {/* NAVBAR */}
            <header className="admin-navbar">

                <div className="admin-brand">
                    <span className="admin-brand-icon">
                        <ShieldCheck size={23} />
                    </span>

                    <div>
                        <h2>quizify.</h2>
                        <small>Administration Panel</small>
                    </div>
                </div>

                <div className="admin-nav-right">

                    <span className="admin-role">
                        <ShieldCheck size={15} />
                        Administrator
                    </span>

                    <button
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>

                </div>

            </header>

            <main className="admin-content">

                {/* PAGE HEADING */}
                <div className="admin-heading">

                    <div>
                        <span className="admin-eyebrow">
                            SYSTEM OVERVIEW
                        </span>

                        <h1>Admin Dashboard</h1>

                        <p>
                            Welcome back, {user.name || "Admin"}.
                            Manage your Quizify platform.
                        </p>
                    </div>

                    <button
                        className="admin-refresh"
                        onClick={loadDashboard}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </div>

                {/* MESSAGES */}
                {error && (
                    <div className="admin-message error-message">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="admin-message success-message">
                        {success}
                    </div>
                )}

                {/* STATISTICS */}
                <section className="admin-stats-grid">

                    {statCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div
                                className="admin-stat-card"
                                key={card.title}
                            >
                                <div className={`admin-stat-icon ${card.color}`}>
                                    <Icon size={23} />
                                </div>

                                <div>
                                    <p>{card.title}</p>
                                    <h2>
                                        {loading ? "..." : card.value}
                                    </h2>
                                </div>
                            </div>
                        );
                    })}

                </section>

                {/* QUESTION BANK MANAGEMENT */}
                <section className="admin-section">

                    <div className="admin-section-heading">

                        <div>
                            <h2>
                                <Database
                                    size={21}
                                    style={{
                                        verticalAlign: "middle",
                                        marginRight: "9px"
                                    }}
                                />
                                Question Bank Management
                            </h2>

                            <p>
                                Create, edit, search and organize questions
                                by category and difficulty.
                            </p>
                        </div>

                        <button
                            className="admin-primary-button"
                            onClick={() => navigate("/question-bank")}
                        >
                            <Database size={18} />
                            Manage Question Bank
                        </button>

                    </div>

                </section>

                {/* USER MANAGEMENT */}
                <section className="admin-section">

                    <div className="admin-section-heading">

                        <div>
                            <h2>User Management</h2>
                            <p>
                                View and manage registered Quizify users.
                            </p>
                        </div>

                        <button
                            className="admin-primary-button"
                            onClick={() => setShowHostForm(true)}
                        >
                            <Plus size={18} />
                            Create Host
                        </button>

                    </div>

                    {loading ? (
                        <div className="admin-loading">
                            Loading users...
                        </div>
                    ) : (
                        <div className="admin-table-wrapper">

                            <table className="admin-table">

                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Joined</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {users.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="empty-users"
                                            >
                                                No users found.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((item) => (
                                            <tr key={item._id}>

                                                <td className="admin-user-name">
                                                    {item.name}
                                                </td>

                                                <td>{item.email}</td>

                                                <td>
                                                    <span className={`role-badge ${item.role}`}>
                                                        {item.role}
                                                    </span>
                                                </td>

                                                <td>
                                                    {item.createdAt
                                                        ? new Date(item.createdAt).toLocaleDateString()
                                                        : "N/A"}
                                                </td>

                                                <td>
                                                    {item.role !== "admin" ? (
                                                        <button
                                                            className="admin-delete-button"
                                                            title="Delete user"
                                                            onClick={() =>
                                                                handleDeleteUser(
                                                                    item._id,
                                                                    item.name
                                                                )
                                                            }
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    ) : (
                                                        <span className="protected-admin">
                                                            Protected
                                                        </span>
                                                    )}
                                                </td>

                                            </tr>
                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>
                    )}

                </section>

                {/* SYSTEM INFORMATION */}
                <section className="admin-system-card">

                    <div className="system-icon">
                        <ShieldCheck size={25} />
                    </div>

                    <div>
                        <h3>Quizify System Management</h3>

                        <p>
                            Monitor registered users, manage host accounts,
                            and track quiz activity from one place.
                        </p>
                    </div>

                    <span className="system-status">
                        Admin Access
                    </span>

                </section>

            </main>

            {/* CREATE HOST MODAL */}
            {showHostForm && (
                <div className="admin-modal-overlay">

                    <div className="admin-modal">

                        <div className="admin-modal-heading">

                            <div>
                                <h2>Create Host Account</h2>
                                <p>
                                    Add a new host to Quizify.
                                </p>
                            </div>

                            <button
                                className="admin-modal-close"
                                onClick={() => setShowHostForm(false)}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleCreateHost}>

                            <label>Full Name</label>

                            <input
                                type="text"
                                placeholder="Enter host name"
                                value={hostName}
                                onChange={(e) => setHostName(e.target.value)}
                                required
                            />

                            <label>Email Address</label>

                            <input
                                type="email"
                                placeholder="Enter host email"
                                value={hostEmail}
                                onChange={(e) => setHostEmail(e.target.value)}
                                required
                            />

                            <label>Password</label>

                            <input
                                type="password"
                                placeholder="Minimum 8 characters"
                                value={hostPassword}
                                onChange={(e) => setHostPassword(e.target.value)}
                                minLength={8}
                                required
                            />

                            <button
                                type="submit"
                                className="admin-primary-button create-host-submit"
                                disabled={creatingHost}
                            >
                                {creatingHost
                                    ? "Creating..."
                                    : "Create Host Account"}
                            </button>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default AdminDashboard;
