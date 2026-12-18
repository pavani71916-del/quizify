import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import "../styles/HostSettings.css";

function HostSettings() {
    const navigate = useNavigate();

    const [settings, setSettings] = useState(() => {
        return JSON.parse(localStorage.getItem("hostSettings")) || {
            name: "Quizify Host",
            email: "host@example.com",
            notifications: true,
        };
    });

    const [password, setPassword] = useState("");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setSettings({
            ...settings,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSave = (e) => {
        e.preventDefault();

        localStorage.setItem("hostSettings", JSON.stringify(settings));

        alert("Settings saved successfully!");
        setPassword("");
    };

    return (
        <div className="host-settings-page">
            <button
                className="settings-back-btn"
                onClick={() => navigate("/host")}
            >
                <ArrowLeft size={18} /> Back to Dashboard
            </button>

            <h1>Host Settings</h1>
            <p>Manage your profile and account preferences.</p>

            <form className="settings-form" onSubmit={handleSave}>
                <h2>Profile Information</h2>

                <label>Host Name</label>
                <input
                    type="text"
                    name="name"
                    value={settings.name}
                    onChange={handleChange}
                    required
                />

                <label>Email Address</label>
                <input
                    type="email"
                    name="email"
                    value={settings.email}
                    onChange={handleChange}
                    required
                />

                <h2>Change Password</h2>

                <label>New Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                />

                <h2>Notification Preferences</h2>

                <label className="notification-option">
                    <input
                        type="checkbox"
                        name="notifications"
                        checked={settings.notifications}
                        onChange={handleChange}
                    />
                    Receive notifications
                </label>

                <button type="submit" className="save-settings-btn">
                    <Save size={18} /> Save Settings
                </button>
            </form>
        </div>
    );
}

export default HostSettings;