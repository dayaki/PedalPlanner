"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Loader2 } from "lucide-react";

function LoginPageContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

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
          <Link href="/community" className="setio-nav-link">
            Community
          </Link>
          <Link
            href="/auth/signup"
            className="setio-nav-link"
            style={{ color: "var(--text-main)" }}
          >
            Sign up
          </Link>
        </nav>
      </header>

      <div className="setio-split-layout">
        <section className="setio-left-panel" style={{ padding: "0 48px" }}>
          <div className="setio-form-container">
            {/* <span className="setio-hero-label">Authentication V2.4</span> */}
            <h1
              className="setio-hero-title"
              style={{ fontSize: "48px", lineHeight: 1.1 }}
            >
              Welcome Back to the Peloton.
            </h1>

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
                  }}
                >
                  {error}
                </div>
              )}

              <div className="setio-input-group">
                <label className="setio-input-label">Email Address</label>
                <input
                  type="email"
                  className="setio-form-input"
                  placeholder="rider@pedalplanner.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="setio-input-group">
                <label className="setio-input-label">Password</label>
                <input
                  type="password"
                  className="setio-form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="setio-form-options">
                <label className="setio-checkbox-label">
                  <input type="checkbox" /> Remember me
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="setio-forgot-link"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                className="setio-btn setio-btn-primary"
                disabled={loading}
                style={{
                  width: "100%",
                  marginBottom: "16px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Authorize Access
              </button>

              <div className="login-footer">
                Don&apos;t have a profile?{" "}
                <Link href="/auth/signup">Create Account</Link>
              </div>
            </form>
          </div>

          <div className="setio-bottom-stats">
            <div className="setio-stat-group">
              <span className="setio-stat-val">Secure</span>
              <span className="setio-stat-label">SSL Connection</span>
            </div>
            <div className="setio-stat-group">
              <span className="setio-stat-val">Active</span>
              <span className="setio-stat-label">Session Token</span>
            </div>
          </div>
        </section>

        <section
          className="setio-right-panel"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="setio-map-grid-bg"></div>

          <div
            className="setio-telemetry-node"
            style={{ top: "20%", left: "30%" }}
          >
            [ 45.4215° N, 75.6972° W ]
          </div>
          <div
            className="setio-telemetry-node"
            style={{ bottom: "15%", right: "25%" }}
          >
            ENCRYPT_KEY: AES-256
          </div>

          <svg
            className="setio-route-svg"
            style={{ opacity: 0.3 }}
            viewBox="0 0 500 800"
          >
            <path
              d="M100,700 C150,600 50,500 200,400 S400,300 350,150"
              stroke="#1A1A1A"
              strokeWidth="0.5"
              fill="none"
            ></path>
            <circle cx="200" cy="400" r="2" fill="#1A1A1A"></circle>
            <circle cx="350" cy="150" r="2" fill="#1A1A1A"></circle>
          </svg>

          <div style={{ position: "absolute", bottom: "48px", right: "48px" }}>
            <div
              className="setio-stat-group"
              style={{
                textAlign: "right",
                borderLeft: 0,
                borderRight: "1px solid var(--line-light)",
                paddingRight: "16px",
              }}
            >
              <span className="setio-stat-val">Global</span>
              <span className="setio-stat-label">Network Nodes</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginPageContent />
    </Suspense>
  );
}
