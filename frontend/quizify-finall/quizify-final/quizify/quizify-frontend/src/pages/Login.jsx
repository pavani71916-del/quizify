import Button from "../components/Button";
import FeatureCard from "../components/FeatureCard";
import { useState } from "react";
import "../styles/Login.css";

function Login() {
    const [activeTab, setActiveTab] = useState("login");
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        alert("Form submitted successfully!");
    };

    return (
        <div className="login-container">

            {/* Left Section */}
            <div className="login-left">

                <div className="brand">
                    <div className="brand-logo">📖</div>
                    <h2>quizify.</h2>
                    <span className="playground">🟢 Your learning playground</span>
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
                    <div className="xp-card">
                        ⭐
                        <div>
                            <h4>You're on a roll!</h4>
                            <p>Every quiz makes you better</p>
                        </div>
                        <strong>+20 XP</strong>
                    </div>

                </div>
            </div>

            {/* Right Section */}
            <div className="login-right">

                <div className="login-form-container">

                    <p className="welcome-text">WELCOME BACK</p>

                    <h1>
                        {activeTab === "login"
                            ? "Ready to level up?"
                            : "Create your account"}
                    </h1>

                    <p className="sub-text">
                        {activeTab === "login"
                            ? "Sign in to pick up right where you left off."
                            : "Join Quizify and start learning today."}
                    </p>

                    <div className="login-tabs">

                        <button
                            className={activeTab === "login" ? "selected" : ""}
                            onClick={() => setActiveTab("login")}
                        >
                            Sign in
                        </button>

                        <button
                            className={activeTab === "register" ? "selected" : ""}
                            onClick={() => setActiveTab("register")}
                        >
                            Create account
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        {activeTab === "register" && (
                            <>
                                <label>Full name</label>
                                <input
                                    type="text"
                                    placeholder="Enter your full name"
                                    required
                                />
                            </>
                        )}

                        <label>Email address</label>
                        <input
                            type="email"
                            placeholder="you@example.com"
                            required
                        />

                        <label>Password</label>

                        <div className="password-input">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                minLength="6"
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

                        <Button type="submit" className="login-button">
                            {activeTab === "login"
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