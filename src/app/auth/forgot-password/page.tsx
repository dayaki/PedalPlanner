"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { appVersion } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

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
        style={{ position: "absolute", padding: "48px" }}
      >
        <Link href="/" className="setio-brand-logo">
          PEDAL®PLANNER
        </Link>
      </header>

      <div className="setio-split-layout">
        <section
          className="setio-left-panel"
          style={{ padding: "0 8% 0 48px" }}
        >
          <span className="setio-hero-label" style={{ fontSize: "11px" }}>
            Security Protocols
          </span>
          <h1
            className="setio-hero-title"
            style={{
              fontSize: "56px",
              lineHeight: 1.0,
              marginBottom: "32px",
            }}
          >
            Recover Account Access.
          </h1>
          <p className="setio-instruction-text">
            Enter your registered email address below. If an account exists, we
            will transmit a secure reset vector to your inbox.
          </p>

          <form onSubmit={handleSubmit}>
            {error && (
              <div
                style={{
                  backgroundColor: "#FEE2E2",
                  color: "#B91C1C",
                  padding: "12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  marginBottom: "24px",
                  fontFamily: "var(--font-mono-setio)",
                  maxWidth: "420px",
                }}
              >
                {error}
              </div>
            )}
            {success && (
              <div
                style={{
                  backgroundColor: "#DCFCE7",
                  color: "#15803D",
                  padding: "12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  marginBottom: "24px",
                  fontFamily: "var(--font-mono-setio)",
                  maxWidth: "420px",
                }}
              >
                Reset link transmitted successfully. Check your inbox.
              </div>
            )}

            <div className="setio-form-group">
              <label className="setio-input-label">Your Email Address</label>
              <input
                type="email"
                className="setio-input-field"
                style={{ padding: "16px 0", fontSize: "14px" }}
                placeholder="username@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading || success}
              />
            </div>

            <div className="setio-auth-actions">
              <button
                type="submit"
                className="setio-btn setio-btn-primary"
                disabled={loading || success}
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {success ? "Vector Transmitted" : "Initialize Recovery"}
              </button>
              <Link href="/auth/login" className="setio-btn-back">
                ← Return to Login page
              </Link>
            </div>
          </form>

          <div className="setio-status-container">
            <div className="setio-status-item">
              <span className="setio-status-val">Encrypted</span>
              <span className="setio-status-label">Connection</span>
            </div>
            <div className="setio-status-item">
              <span className="setio-status-val">V{appVersion}</span>
              <span className="setio-status-label">Auth Module</span>
            </div>
          </div>
        </section>

        <section className="setio-right-panel">
          <div
            className="setio-map-grid-bg"
            style={{
              backgroundImage:
                "radial-gradient(var(--line-light) 1px, transparent 1px), linear-gradient(to right, rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.02) 1px, transparent 1px)",
            }}
          ></div>

          <svg
            className="setio-abstract-path"
            viewBox="0 0 400 600"
            fill="none"
          >
            <path
              className="setio-path-line"
              d="M50,550 C50,400 350,450 350,300 S50,200 150,50"
              stroke="#1A1A1A"
              strokeWidth="1.5"
            ></path>
            <circle cx="50" cy="550" r="3" fill="#1A1A1A"></circle>
            <circle
              cx="150"
              cy="50"
              r="3"
              fill="none"
              stroke="#1A1A1A"
              strokeWidth="1"
            ></circle>
            <circle
              cx="150"
              cy="50"
              r="8"
              fill="none"
              stroke="#1A1A1A"
              strokeWidth="0.5"
              opacity="0.3"
            ></circle>
          </svg>

          <div
            style={{
              position: "absolute",
              bottom: "48px",
              right: "48px",
              textAlign: "right",
            }}
          >
            <div
              className="setio-status-item"
              style={{
                borderLeft: 0,
                borderRight: "1px solid var(--line-light)",
                paddingLeft: 0,
                paddingRight: "16px",
              }}
            >
              <span className="setio-status-val">Global</span>
              <span className="setio-status-label">Network Nodes</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
