import SetioHeader from "@/components/layout/SetioHeader";

export default function CommunityComingSoonPage() {
    return (
        <div className="setio-landing" style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", position: "relative" }}>
            <div className="setio-community-grid-bg"></div>

            <SetioHeader active="community" />

            <main className="setio-community-hero">
                <span className="setio-community-label">Community / Feature Status</span>

                <div className="setio-community-badge">
                    <span className="setio-community-dot"></span>
                    Under Construction
                </div>

                <h1 className="setio-community-heading">Coming<br />Soon</h1>

                <div className="setio-community-teaser">
                    <p className="setio-community-text">The Global Peloton is converging. Real-time segment analytics, decentralized route sharing, and high-fidelity performance leaderboards — all on the way.</p>
                </div>

                <div style={{ marginTop: "48px", opacity: 0.4 }}>
                    <span className="setio-community-label" style={{ marginBottom: 0 }}>Status: Feature Offline — Check Back Soon</span>
                </div>
            </main>
        </div>
    );
}
