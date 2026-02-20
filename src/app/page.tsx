import Link from 'next/link';

export default function Home() {
  return (
    <div className="setio-landing">
      <header className="setio-header">
        <div className="setio-brand-logo">SETIO®VELO</div>
        <nav className="setio-nav-links">
          <Link href="/explore" className="setio-nav-link">Discover</Link>
          <Link href="#" className="setio-nav-link">Analysis</Link>
          <Link href="#" className="setio-nav-link">Community</Link>
          <Link href="/auth/login" className="setio-nav-link" style={{ opacity: 0.5 }}>Login</Link>
        </nav>
      </header>

      <div className="setio-split-layout">
        <section className="setio-left-panel">
          <span className="setio-hero-label">Route Planner V1.0</span>
          <h1 className="setio-hero-title">Discover the world’s most iconic cycling routes.</h1>
          <div className="setio-hero-actions">
            <Link href="/auth/signup">
              <button className="setio-btn setio-btn-primary">Sign Up Now</button>
            </Link>
            <Link href="/explore">
              <button className="setio-btn">Explore Routes</button>
            </Link>
          </div>

          <div className="setio-bottom-stats">
            <div className="setio-stat-group">
              <span className="setio-stat-val">12,400+</span>
              <span className="setio-stat-label">Mapped Segments</span>
            </div>
            <div className="setio-stat-group">
              <span className="setio-stat-val">HC Grade</span>
              <span className="setio-stat-label">Global Rankings</span>
            </div>
          </div>
        </section>

        <section className="setio-right-panel">
          <div className="setio-map-grid-bg"></div>

          <div className="setio-map-overlay-labels">
            <span className="setio-stat-label">Live Telemetry</span>
            <div className="setio-stat-val" style={{ fontSize: "14px" }}>Active Simulation</div>
          </div>

          <svg className="setio-route-svg" viewBox="0 0 500 800">
            <path className="setio-animated-path" d="M100,700 C150,600 50,500 200,400 S400,300 350,150" stroke="#1A1A1A" strokeWidth="2" fill="none"></path>
            <path d="M100,700 C150,600 50,500 200,400 S400,300 350,150" stroke="#CCCCCC" strokeWidth="0.5" fill="none"></path>

            <circle cx="100" cy="700" r="4" fill="#1A1A1A"></circle>
            <circle className="setio-pulse-node" cx="350" cy="150" r="4" fill="none" stroke="#1A1A1A" strokeWidth="1"></circle>
            <circle cx="350" cy="150" r="4" fill="#1A1A1A"></circle>
          </svg>

          <div style={{ position: "absolute", bottom: "48px", right: "48px" }}>
            <div className="setio-stat-group" style={{ textAlign: "right", borderLeft: 0, borderRight: "1px solid var(--line-light)", paddingRight: "16px" }}>
              <span className="setio-stat-val">Live</span>
              <span className="setio-stat-label">Elevation Data</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
