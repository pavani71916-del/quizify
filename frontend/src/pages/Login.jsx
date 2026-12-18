
import Button from "../components/Button";
import FeatureCard from "../components/FeatureCard";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axiosConfig";
import "../styles/Login.css";

function Login() {
    const [activeTab, setActiveTab] = useState("login");
    const [showPassword, setShowPassword] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("student");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const endpoint =
                activeTab === "register"
                    ? "/auth/register"
                    : "/auth/login";

            const requestData =
                activeTab === "register"
                    ? { name, email, password, role }
                    : { email, password };

            const response = await API.post(endpoint, requestData);

            const {
                token,
                user,
                message: responseMessage
            } = response.data;

            if (!token || !user) {
                throw new Error("Authentication response is incomplete.");
            }

            // Save authentication details
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Remove old demo account data
            localStorage.removeItem("quizifyDemoUser");

            setMessageType("success");
            setMessage(responseMessage || "Authentication successful!");

            // Redirect according to account role
            if (user.role === "admin") {
                navigate("/admin");
            } else if (user.role === "host") {
                navigate("/host");
            } else {
                navigate("/student");
            }

        } catch (error) {
            setMessageType("error");

            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setMessage("");
        setName("");
        setEmail("");
        setPassword("");
        setRole("student");
        setShowPassword(false);
    };

    return (
        <div className="login-container">

            <div className="login-left">

                <div className="brand">
                    <div className="brand-logo">📖</div>
                    <h2>quizify.</h2>
                    <span className="playground">
                        🟢 Your learning playground
                    </span>
                </div>

                <div className="hero-content">

                    <p className="tagline">✨ LEARN DIFFERENTLY</p>

                    <h1>
                        Make every
                        <br />
                        answer <span>count.</span>
                    </h1>

                    <p className="hero-description">
                        Turn what you learn into what you achieve.
                        Practice, compete, and celebrate every little win.
                    </p>

                    <FeatureCard
                        icon="🎓"
                        title="Learn at your pace"
                        description="Topic-based quizzes made for you"
                    />

                    <FeatureCard
                        icon="🏆"
                        title="Play and compete"
                        description="Live challenges with friends"
                    />

                    <div className="xp-card"></div>

                </div>
            </div>

            <div className="login-right">

                <div className="login-card">

                    <h2>
                        {activeTab === "login"
                            ? "Welcome back!"
                            : "Create your account"}
                    </h2>

                    <p className="sub-text">
                        {activeTab === "login"
                            ? "Sign in to pick up right where you left off."
                            : "Join Quizify and start learning today."}
                    </p>

                    <div className="login-tabs">

                        <button
                            type="button"
                            className={activeTab === "login" ? "selected" : ""}
                            onClick={() => handleTabChange("login")}
                        >
                            Sign in
                        </button>

                        <button
                            type="button"
                            className={activeTab === "register" ? "selected" : ""}
                            onClick={() => handleTabChange("register")}
                        >
                            Create account
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        {message && (
                            <div
                                role="alert"
                                style={{
                                    backgroundColor:
                                        messageType === "success"
                                            ? "#e8f8ee"
                                            : "#fdeaea",
                                    color:
                                        messageType === "success"
                                            ? "#16803c"
                                            : "#c62828",
                                    padding: "12px 15px",
                                    borderRadius: "8px",
                                    marginBottom: "15px",
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    border:
                                        messageType === "success"
                                            ? "1px solid #b7ebc6"
                                            : "1px solid #f3baba"
                                }}
                            >
                                {message}
                            </div>
                        )}

                        {activeTab === "register" && (
                            <>
                                <label>Full name</label>

                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />

                                <label>Select your role</label>

                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "13px",
                                        marginBottom: "18px",
                                        border: "1px solid #ddd",
                                        borderRadius: "8px",
                                        fontSize: "15px",
                                        backgroundColor: "#fff",
                                        color: "#333"
                                    }}
                                >
                                    <option value="student">Student</option>
                                    <option value="host">Host</option>
                                </select>
                            </>
                        )}

                        <label>Email address</label>

                        <input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <label>Password</label>

                        <div className="password-input">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={activeTab === "register" ? 8 : 1}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>

                        {activeTab === "login" && (
                            <div className="login-options">

                                <label>
                                    <input type="checkbox" />
                                    Remember me
                                </label>

                                <a href="#forgot">Forgot password?</a>

                            </div>
                        )}

                        <Button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Please wait..."
                                : activeTab === "login"
                                    ? "Sign in →"
                                    : "Create account →"}
                        </Button>

                    </form>

                    <p className="security">
                        🔒 Your learning space, safe and secure
                    </p>

                    <p className="terms">
                        By continuing, you agree to our
                        <a href="#terms"> Terms of Service </a>
                        and
                        <a href="#privacy"> Privacy Policy.</a>
                    </p>

                </div>
            </div>

        </div>
    );
}

export default Login;
