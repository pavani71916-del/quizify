function FeatureCard({ icon, title, description }) {
    return (
        <div className="feature-card">
            <span>{icon}</span>

            <div>
                <h3>{title}</h3>
                <p>{description}</p>
            </div>

            <b>✓</b>
        </div>
    );
}

export default FeatureCard;