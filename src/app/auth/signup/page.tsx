"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/map";
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          }
        }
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
    <div className="setio-landing" style={{ width: "100vw", height: "100vh", borderRadius: 0 }}>
      <header className="setio-header">
        <Link href="/" className="setio-brand-logo">SETIO®VELO</Link>
        <nav className="setio-nav-links">
          <Link href="/explore" className="setio-nav-link">Discover</Link>
          <Link href="#" className="setio-nav-link">Analysis</Link>
          <Link href="#" className="setio-nav-link">Community</Link>
          <Link href="/auth/login" className="setio-nav-link">Login</Link>
        </nav>
      </header>

      <div className="setio-split-layout">
        <section className="setio-left-panel" style={{ padding: "0 48px" }}>
          <div className="setio-form-container" style={{ maxWidth: "440px", width: "100%" }}>
            <span className="setio-hero-label">Join the Collective</span>
            <h1 className="setio-hero-title" style={{ fontSize: "48px", lineHeight: 1.1 }}>Create your performance profile.</h1>

            <form onSubmit={handleSubmit}>
              {error && (
                <div style={{ backgroundColor: "#FEE2E2", color: "#B91C1C", padding: "12px", borderRadius: "6px", fontSize: "12px", marginBottom: "24px", fontFamily: "var(--font-mono-setio)" }}>
                  {error}
                </div>
              )}

              <div className="setio-input-group" style={{ position: "relative" }}>
                <label className="setio-input-label" style={{ display: "block", fontSize: "10px" }}>Full Name</label>
                <input
                  type="text"
                  className="setio-input-field"
                  placeholder="Lachlan Morton"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="setio-input-group" style={{ position: "relative" }}>
                <label className="setio-input-label" style={{ display: "block", fontSize: "10px" }}>Email Address</label>
                <input
                  type="email"
                  className="setio-input-field"
                  placeholder="rider@setiovelo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="setio-input-group" style={{ position: "relative" }}>
                <label className="setio-input-label" style={{ display: "block", fontSize: "10px" }}>Password</label>
                <input
                  type="password"
                  className="setio-input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <div className="setio-input-group" style={{ position: "relative" }}>
                <label className="setio-input-label" style={{ display: "block", fontSize: "10px" }}>Confirm Password</label>
                <input
                  type="password"
                  className="setio-input-field"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <label className="setio-checkbox-container">
                <input type="checkbox" required />
                <span className="setio-checkbox-text">I agree to the Terms of Service and Privacy Policy, including telemetry data processing.</span>
              </label>

              <button type="submit" className="setio-btn setio-btn-primary" disabled={loading} style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: "8px" }}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Account
              </button>
            </form>

            <div className="setio-form-footer">
              <Link href="/auth/login" className="setio-switch-link">Already a member? <span>Sign In</span></Link>
            </div>
          </div>
        </section>

        <section className="setio-right-panel">
          <div className="setio-map-grid-bg"></div>

          <div className="setio-map-overlay-labels">
            <span className="setio-stat-label">Global Network</span>
            <div className="setio-stat-val" style={{ fontSize: "14px" }}>Encrypted Node Sync</div>
          </div>

          <svg className="setio-route-svg" viewBox="0 0 500 800" style={{ opacity: 0.4 }}>
            <path d="M100,700 C150,600 50,500 200,400 S400,300 350,150" stroke="#1A1A1A" strokeWidth="1" fill="none"></path>
            <circle cx="100" cy="700" r="3" fill="#1A1A1A"></circle>
            <circle cx="350" cy="150" r="3" fill="#1A1A1A"></circle>
            <circle cx="200" cy="400" r="2" fill="#1A1A1A"></circle>
          </svg>

          <div style={{ position: "absolute", bottom: "48px", right: "48px" }}>
            <div className="setio-stat-group" style={{ textAlign: "right", borderRight: "1px solid var(--line-light)", paddingRight: "16px" }}>
              <span className="setio-stat-val">V1.0.42</span>
              <span className="setio-stat-label">System Protocol</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
