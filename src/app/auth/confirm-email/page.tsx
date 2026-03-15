"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";

function ConfirmEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const supabase = createClient();

  const [resendLoading, setResendLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState<"idle" | "sent" | "error">(
    "idle",
  );

  const handleResend = async () => {
    if (!email) return;
    setResendLoading(true);
    setResendStatus("idle");
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email });
      if (error) throw error;
      setResendStatus("sent");
    } catch {
      setResendStatus("error");
    } finally {
      setResendLoading(false);
    }
  };

  const displayEmail = email || "your inbox";

  return (
    <div
      className="setio-landing"
      style={{ width: "100vw", height: "100vh", borderRadius: 0 }}
    >
      <header className="setio-header">
        <Link href="/" className="setio-brand-logo">
          PEDAL®PLANNER
        </Link>
        <nav className="setio-nav-links">
          <Link href="/explore" className="setio-nav-link">
            Discover
          </Link>
          <Link href="#" className="setio-nav-link">
            Analysis
          </Link>
          <Link href="#" className="setio-nav-link">
            Community
          </Link>
          <Link href="/auth/login" className="setio-nav-link">
            Login
          </Link>
        </nav>
      </header>

      <div className="setio-split-layout">
        <section className="setio-left-panel" style={{ padding: "0 48px" }}>
          <div style={{ maxWidth: "440px", width: "100%" }}>
            <span className="setio-hero-label">Verification Required</span>
            <h1
              className="setio-hero-title"
              style={{
                fontSize: "48px",
                lineHeight: 1.1,
                marginBottom: "32px",
                textTransform: "uppercase",
              }}
            >
              Confirm your identity.
            </h1>

            <p
              style={{
                fontFamily: "var(--font-setio)",
                fontSize: "18px",
                lineHeight: 1.6,
                color: "#666666",
                marginBottom: "48px",
              }}
            >
              We&apos;ve sent a secure verification link to <br />
              <span
                style={{
                  color: "#1A1A1A",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                }}
              >
                {displayEmail}
              </span>
              . Please check your inbox and click the confirmation link to
              activate your account.
            </p>

            {resendStatus === "sent" && (
              <p
                style={{
                  fontSize: "11px",
                  color: "#1A1A1A",
                  fontFamily: "var(--font-mono-setio)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: "16px",
                  textAlign: "center",
                }}
              >
                Email resent — check your inbox.
              </p>
            )}
            {resendStatus === "error" && (
              <p
                style={{
                  fontSize: "11px",
                  color: "#B91C1C",
                  fontFamily: "var(--font-mono-setio)",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: "16px",
                  textAlign: "center",
                }}
              >
                Failed to resend. Please try again.
              </p>
            )}

            <div>
              <button
                onClick={handleResend}
                disabled={resendLoading}
                style={{
                  background: "transparent",
                  border: "1px solid #1A1A1A",
                  color: "#1A1A1A",
                  padding: "16px 32px",
                  fontFamily: "var(--font-mono-setio)",
                  fontSize: "11px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  cursor: resendLoading ? "not-allowed" : "pointer",
                  letterSpacing: "0.1em",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                onMouseEnter={(e) => {
                  if (!resendLoading) {
                    (e.currentTarget as HTMLButtonElement).style.background =
                      "#1A1A1A";
                    (e.currentTarget as HTMLButtonElement).style.color =
                      "#F5F5F5";
                  }
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "transparent";
                  (e.currentTarget as HTMLButtonElement).style.color =
                    "#1A1A1A";
                }}
              >
                {resendLoading && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                Resend Email
              </button>
              <span
                style={{
                  marginTop: "24px",
                  fontSize: "10px",
                  color: "#666666",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  display: "block",
                  textAlign: "center",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                Verification links expire in 24 hours
              </span>
            </div>
          </div>
        </section>

        <section className="setio-right-panel">
          <div className="setio-map-grid-bg"></div>

          <div className="setio-map-overlay-labels">
            <span className="setio-stat-label">Signal Status</span>
            <div className="setio-stat-val" style={{ fontSize: "14px" }}>
              Awaiting Verification
            </div>
          </div>

          <svg
            className="setio-route-svg"
            viewBox="0 0 500 800"
            style={{ opacity: 0.4 }}
          >
            <path
              d="M100,700 C150,600 50,500 200,400 S400,300 350,150"
              stroke="#1A1A1A"
              strokeWidth="1"
              fill="none"
            ></path>
            <circle cx="100" cy="700" r="3" fill="#1A1A1A"></circle>
            <circle cx="350" cy="150" r="3" fill="#1A1A1A"></circle>
            <circle cx="200" cy="400" r="2" fill="#1A1A1A"></circle>
          </svg>

          <div style={{ position: "absolute", bottom: "48px", right: "48px" }}>
            <div
              className="setio-stat-group"
              style={{
                textAlign: "right",
                borderRight: "1px solid var(--line-light)",
                paddingRight: "16px",
              }}
            >
              <span className="setio-stat-val">V1.0.42</span>
              <span className="setio-stat-label">System Protocol</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense>
      <ConfirmEmailContent />
    </Suspense>
  );
}
