"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function WelcomePage() {
  const router = useRouter();

  return (
    <div
      className="setio-landing"
      style={{
        width: "100vw",
        height: "100vh",
        borderRadius: 0,
        position: "relative",
      }}
    >
      <header
        className="setio-header"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "40px 48px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 100,
        }}
      >
        <Link href="/" className="setio-brand-logo" style={{ fontSize: "24px" }}>
          SETIO®VELO
        </Link>
        <nav className="setio-nav-links" style={{ gap: "32px" }}>
          <Link href="/explore" className="setio-nav-link">
            Discover
          </Link>
          <Link href="#" className="setio-nav-link">
            Analysis
          </Link>
          <Link href="#" className="setio-nav-link">
            Community
          </Link>
          <Link
            href="/auth/login"
            className="setio-nav-link"
            style={{ opacity: 0.5 }}
          >
            Login
          </Link>
        </nav>
      </header>

      <div className="setio-split-layout">
        <section
          className="setio-left-panel"
          style={{
            flex: "0 0 520px",
            padding: "0 60px",
            backgroundColor: "var(--bg-color, #F5F5F5)",
          }}
        >
          <span
            className="setio-hero-label"
            style={{ fontSize: "11px", marginBottom: "24px" }}
          >
            Setup Assistant
          </span>
          <h1
            className="setio-hero-title"
            style={{
              fontSize: "56px",
              marginBottom: "48px",
              letterSpacing: "-0.02em",
            }}
          >
            Ready to map your next journey?
          </h1>

          <div style={{ listStyle: "none", marginBottom: "48px" }}>
            <div
              style={{ marginBottom: "24px", display: "flex", gap: "16px" }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "var(--text-muted, #666666)",
                  width: "20px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                01
              </span>
              <div
                style={{
                  fontSize: "13px",
                  lineHeight: 1.5,
                  color: "var(--text-main, #1A1A1A)",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                <strong
                  style={{
                    display: "block",
                    textTransform: "uppercase",
                    fontSize: "11px",
                    letterSpacing: "0.05em",
                    marginBottom: "4px",
                  }}
                >
                  Select Terrain
                </strong>
                Browse through the global grid to find your target coordinates or
                elevation profile.
              </div>
            </div>
            <div
              style={{ marginBottom: "24px", display: "flex", gap: "16px" }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "var(--text-muted, #666666)",
                  width: "20px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                02
              </span>
              <div
                style={{
                  fontSize: "13px",
                  lineHeight: 1.5,
                  color: "var(--text-main, #1A1A1A)",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                <strong
                  style={{
                    display: "block",
                    textTransform: "uppercase",
                    fontSize: "11px",
                    letterSpacing: "0.05em",
                    marginBottom: "4px",
                  }}
                >
                  Define Waypoints
                </strong>
                Click anywhere on the simulation grid to drop start, mid, and
                end points for your route.
              </div>
            </div>
            <div
              style={{ marginBottom: "24px", display: "flex", gap: "16px" }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "var(--text-muted, #666666)",
                  width: "20px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                03
              </span>
              <div
                style={{
                  fontSize: "13px",
                  lineHeight: 1.5,
                  color: "var(--text-main, #1A1A1A)",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                <strong
                  style={{
                    display: "block",
                    textTransform: "uppercase",
                    fontSize: "11px",
                    letterSpacing: "0.05em",
                    marginBottom: "4px",
                  }}
                >
                  Sync Telemetry
                </strong>
                Connect your VELO® device to overlay real-world performance
                metrics onto the path.
              </div>
            </div>
          </div>

          <button
            onClick={() => router.push("/map")}
            style={{
              background: "transparent",
              border: "1px solid var(--text-main, #1A1A1A)",
              color: "var(--text-main, #1A1A1A)",
              padding: "16px 32px",
              fontFamily: "var(--font-mono-setio)",
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "uppercase",
              cursor: "pointer",
              transition: "all 0.2s ease",
              letterSpacing: "0.1em",
              width: "fit-content",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "var(--text-main, #1A1A1A)";
              (e.currentTarget as HTMLButtonElement).style.color =
                "var(--bg-color, #F5F5F5)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "transparent";
              (e.currentTarget as HTMLButtonElement).style.color =
                "var(--text-main, #1A1A1A)";
            }}
          >
            Create Your First Route
          </button>

          <div
            style={{
              position: "absolute",
              bottom: "48px",
              left: "48px",
              display: "flex",
              gap: "40px",
            }}
          >
            <div
              style={{
                borderLeft: "1px solid var(--line-light, #CCCCCC)",
                paddingLeft: "16px",
              }}
            >
              <span
                style={{
                  fontSize: "9px",
                  color: "var(--text-muted, #666666)",
                  textTransform: "uppercase",
                  letterSpacing: "0.15em",
                  display: "block",
                  marginBottom: "4px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                Current View
              </span>
              <span
                style={{
                  fontFamily: "var(--font-setio)",
                  fontSize: "14px",
                  textTransform: "uppercase",
                }}
              >
                Global Grid
              </span>
            </div>
            <div
              style={{
                borderLeft: "1px solid var(--line-light, #CCCCCC)",
                paddingLeft: "16px",
              }}
            >
              <span
                style={{
                  fontSize: "9px",
                  color: "var(--text-muted, #666666)",
                  textTransform: "uppercase",
                  letterSpacing: "0.15em",
                  display: "block",
                  marginBottom: "4px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                Coord System
              </span>
              <span
                style={{
                  fontFamily: "var(--font-setio)",
                  fontSize: "14px",
                  textTransform: "uppercase",
                }}
              >
                WGS 84
              </span>
            </div>
          </div>
        </section>

        <section
          className="setio-right-panel"
          style={{
            flex: 1,
            position: "relative",
            backgroundColor: "#F0F0F0",
            overflow: "hidden",
            borderLeft: "1px solid var(--line-light, #CCCCCC)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="setio-map-grid-bg"></div>

          <div
            style={{
              position: "absolute",
              width: "40px",
              height: "40px",
              pointerEvents: "none",
              top: "40px",
              left: "40px",
            }}
          >
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                top: 0,
                left: "50%",
                width: "1px",
                height: "100%",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                left: 0,
                top: "50%",
                height: "1px",
                width: "100%",
              }}
            ></div>
          </div>
          <div
            style={{
              position: "absolute",
              width: "40px",
              height: "40px",
              pointerEvents: "none",
              top: "40px",
              right: "40px",
            }}
          >
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                top: 0,
                left: "50%",
                width: "1px",
                height: "100%",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                left: 0,
                top: "50%",
                height: "1px",
                width: "100%",
              }}
            ></div>
          </div>
          <div
            style={{
              position: "absolute",
              width: "40px",
              height: "40px",
              pointerEvents: "none",
              bottom: "48px",
              left: "48px",
            }}
          >
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                top: 0,
                left: "50%",
                width: "1px",
                height: "100%",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                left: 0,
                top: "50%",
                height: "1px",
                width: "100%",
              }}
            ></div>
          </div>
          <div
            style={{
              position: "absolute",
              width: "40px",
              height: "40px",
              pointerEvents: "none",
              bottom: "48px",
              right: "48px",
            }}
          >
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                top: 0,
                left: "50%",
                width: "1px",
                height: "100%",
              }}
            ></div>
            <div
              style={{
                position: "absolute",
                background: "var(--line-light, #CCCCCC)",
                left: 0,
                top: "50%",
                height: "1px",
                width: "100%",
              }}
            ></div>
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 5,
              textAlign: "center",
              padding: "40px",
              maxWidth: "400px",
            }}
          >
            <div
              style={{
                width: "1px",
                height: "60px",
                background: "var(--text-main, #1A1A1A)",
                margin: "0 auto 32px",
              }}
            ></div>
            <h2
              style={{
                fontFamily: "var(--font-setio)",
                fontSize: "24px",
                marginBottom: "16px",
                textTransform: "uppercase",
                letterSpacing: "-0.01em",
              }}
            >
              Select a route to begin
            </h2>
            <p
              style={{
                fontSize: "12px",
                color: "var(--text-muted, #666666)",
                lineHeight: 1.6,
                marginBottom: "32px",
                fontFamily: "var(--font-mono-setio)",
              }}
            >
              Your canvas is currently empty. Use the explorer or manual entry
              to populate the simulation grid with ride data.
            </p>
            <button
              onClick={() => router.push("/explore")}
              style={{
                background: "transparent",
                border: "1px solid var(--text-main, #1A1A1A)",
                color: "var(--text-main, #1A1A1A)",
                padding: "12px 24px",
                fontFamily: "var(--font-mono-setio)",
                fontSize: "10px",
                fontWeight: 700,
                textTransform: "uppercase",
                cursor: "pointer",
                transition: "all 0.2s ease",
                letterSpacing: "0.1em",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "var(--text-main, #1A1A1A)";
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--bg-color, #F5F5F5)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "transparent";
                (e.currentTarget as HTMLButtonElement).style.color =
                  "var(--text-main, #1A1A1A)";
              }}
            >
              Open Route Library
            </button>
          </div>

          <div style={{ position: "absolute", bottom: "48px", right: "48px" }}>
            <div
              style={{
                textAlign: "right",
                borderRight: "1px solid var(--line-light, #CCCCCC)",
                paddingRight: "16px",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-setio)",
                  fontSize: "14px",
                  textTransform: "uppercase",
                  display: "block",
                }}
              >
                0.00%
              </span>
              <span
                style={{
                  fontSize: "9px",
                  color: "var(--text-muted, #666666)",
                  textTransform: "uppercase",
                  letterSpacing: "0.15em",
                  display: "block",
                  marginTop: "4px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                Simulation Ready
              </span>
            </div>
          </div>

          <div style={{ position: "absolute", top: "40px", right: "48px" }}>
            <span
              style={{
                fontSize: "9px",
                color: "var(--text-muted, #666666)",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
                textAlign: "right",
                display: "block",
                fontFamily: "var(--font-mono-setio)",
              }}
            >
              Status: Standby
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
