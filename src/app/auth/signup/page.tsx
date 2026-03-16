"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Loader2, X } from "lucide-react";
import { appVersion } from "@/lib/utils";

const PENDING_SIGNUP_EMAIL_KEY = "pending-signup-email";

type ModalType = "tos" | "privacy" | null;

const MODAL_CONTENT = {
  tos: {
    title: "Terms of Service",
    lastUpdated: "February 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: 'By creating an account or using Pedal Planner (the "Service"), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.',
      },
      {
        heading: "2. Description of Service",
        body: "Pedal Planner is a cycling route planning platform that allows users to create, save, share, and discover cycling routes. The Service includes route mapping tools, elevation analysis, community features, and related functionality.",
      },
      {
        heading: "3. User Accounts",
        body: "You must provide accurate information when creating an account. You are responsible for maintaining the confidentiality of your credentials and for all activity that occurs under your account. You must be at least 16 years of age to use the Service.",
      },
      {
        heading: "4. User Content",
        body: "You retain ownership of routes and content you create. By sharing content publicly, you grant Pedal Planner a non-exclusive, royalty-free licence to display and distribute that content within the Service. You must not upload content that infringes third-party rights or violates applicable law.",
      },
      {
        heading: "5. Acceptable Use",
        body: "You agree not to misuse the Service, including but not limited to: attempting to gain unauthorised access to systems, scraping data without permission, uploading malicious code, or using the Service for any unlawful purpose.",
      },
      {
        heading: "6. Telemetry & Analytics",
        body: "The Service may collect anonymised usage data (e.g. feature interactions, performance metrics) to improve the platform. This data does not identify you personally and is processed in accordance with our Privacy Policy.",
      },
      {
        heading: "7. Third-Party Services",
        body: "The Service integrates with third-party mapping and routing providers (including OpenStreetMap contributors). Your use of those services is subject to their respective terms.",
      },
      {
        heading: "8. Disclaimers",
        body: "Routes are provided for informational purposes only. Always assess road conditions, traffic, and your own fitness before riding. Pedal Planner accepts no liability for accidents, injuries, or losses arising from use of route data.",
      },
      {
        heading: "9. Limitation of Liability",
        body: "To the maximum extent permitted by law, Pedal Planner shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.",
      },
      {
        heading: "10. Changes to Terms",
        body: "We may update these Terms from time to time. Continued use of the Service after changes are posted constitutes acceptance of the revised Terms.",
      },
      {
        heading: "11. Governing Law",
        body: "These Terms are governed by the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "February 2026",
    sections: [
      {
        heading: "1. Who We Are",
        body: 'Pedal Planner ("we", "us", "our") operates the cycling route planning platform available at this domain. This policy explains how we collect, use, and protect your personal data.',
      },
      {
        heading: "2. Data We Collect",
        body: "We collect information you provide directly (name, email address, password) when you register. We also collect route data you create, usage analytics, and technical data such as IP address, browser type, and device information.",
      },
      {
        heading: "3. How We Use Your Data",
        body: "We use your data to: provide and improve the Service; authenticate your account; send transactional emails (e.g. email confirmation, password reset); send marketing communications if you have opted in; and analyse usage patterns to improve the platform.",
      },
      {
        heading: "4. Legal Basis for Processing",
        body: "We process your data on the basis of: contract performance (to provide the Service); legitimate interests (to improve and secure the Service); consent (for marketing emails); and legal obligation where applicable.",
      },
      {
        heading: "5. Data Sharing",
        body: "We do not sell your personal data. We may share data with trusted service providers (e.g. cloud hosting, analytics) who process data on our behalf under strict data processing agreements. Public routes you choose to share are visible to all users.",
      },
      {
        heading: "6. Cookies",
        body: "We use essential cookies to maintain your session and preferences. We may use analytics cookies to understand how the Service is used. You can manage cookie preferences through your browser settings.",
      },
      {
        heading: "7. Data Retention",
        body: "We retain your account data for as long as your account is active. You may request deletion of your account and associated data at any time by contacting us.",
      },
      {
        heading: "8. Your Rights",
        body: "Depending on your jurisdiction, you may have rights to access, correct, delete, or port your personal data, and to object to or restrict certain processing. To exercise these rights, contact us at privacy@pedalplanner.com.",
      },
      {
        heading: "9. Security",
        body: "We implement industry-standard security measures including encryption in transit (TLS) and at rest. However, no system is completely secure and we cannot guarantee absolute security.",
      },
      {
        heading: "10. Children's Privacy",
        body: "The Service is not directed at children under 16. We do not knowingly collect personal data from children. If you believe a child has provided us data, please contact us immediately.",
      },
      {
        heading: "11. Changes to This Policy",
        body: "We may update this Privacy Policy periodically. We will notify you of material changes via email or a prominent notice on the Service.",
      },
      {
        heading: "12. Contact",
        body: "For any privacy-related questions, contact us at privacy@pedalplanner.com.",
      },
    ],
  },
};

function LegalModal({
  type,
  onClose,
}: {
  type: ModalType;
  onClose: () => void;
}) {
  if (!type) return null;
  const content = MODAL_CONTENT[type];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(4px)",
        padding: "24px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "#fff",
          borderRadius: "4px",
          maxWidth: "640px",
          width: "100%",
          maxHeight: "80vh",
          display: "flex",
          flexDirection: "column",
          border: "1px solid var(--line-light, #E5E5E5)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid var(--line-light, #E5E5E5)",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "10px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#888",
                fontFamily: "var(--font-mono-setio)",
                marginBottom: "4px",
              }}
            >
              Legal Document
            </div>
            <h2
              style={{
                fontSize: "18px",
                fontWeight: 600,
                margin: 0,
                fontFamily: "var(--font-setio)",
              }}
            >
              {content.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              color: "#888",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: "24px", flex: 1 }}>
          <p
            style={{
              fontSize: "11px",
              color: "#888",
              fontFamily: "var(--font-mono-setio)",
              marginBottom: "24px",
            }}
          >
            Last updated: {content.lastUpdated}
          </p>
          {content.sections.map((section) => (
            <div key={section.heading} style={{ marginBottom: "20px" }}>
              <h3
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                  fontFamily: "var(--font-mono-setio)",
                }}
              >
                {section.heading}
              </h3>
              <p
                style={{
                  fontSize: "13px",
                  lineHeight: 1.7,
                  color: "#444",
                  margin: 0,
                }}
              >
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid var(--line-light, #E5E5E5)",
          }}
        >
          <button
            onClick={onClose}
            className="setio-btn setio-btn-primary"
            style={{ width: "100%" }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState<ModalType>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!agreedToTerms) {
      setError(
        "You must agree to the Terms of Service and Privacy Policy to continue.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const nameParts = name.trim().split(/\s+/);
      const firstName = nameParts[0] ?? "";
      const lastName = nameParts.slice(1).join(" ");

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name.trim(),
            first_name: firstName,
            last_name: lastName,
            newsletter_subscribed: newsletter,
          },
        },
      });
      if (error) throw error;

      window.localStorage.setItem(PENDING_SIGNUP_EMAIL_KEY, email);
      router.push("/auth/confirm-email");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <LegalModal type={modal} onClose={() => setModal(null)} />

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
            <Link href="/auth/login" className="setio-nav-link">
              Login
            </Link>
          </nav>
        </header>

        <div className="setio-split-layout">
          <section className="setio-left-panel" style={{ padding: "0 48px" }}>
            <div
              className="setio-form-container"
              style={{ maxWidth: "440px", width: "100%" }}
            >
              <span className="setio-hero-label">Join the Collective</span>
              <h1
                className="setio-hero-title"
                style={{ fontSize: "48px", lineHeight: 1.1 }}
              >
                Create your pedal profile.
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

                <div
                  className="setio-input-group"
                  style={{ position: "relative" }}
                >
                  <label
                    className="setio-input-label"
                    style={{ display: "block", fontSize: "10px" }}
                  >
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="setio-input-field"
                    placeholder="Kelechi Ojo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div
                  className="setio-input-group"
                  style={{ position: "relative" }}
                >
                  <label
                    className="setio-input-label"
                    style={{ display: "block", fontSize: "10px" }}
                  >
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="setio-input-field"
                    placeholder="rider@pedalplanner.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div
                  className="setio-input-group"
                  style={{ position: "relative" }}
                >
                  <label
                    className="setio-input-label"
                    style={{ display: "block", fontSize: "10px" }}
                  >
                    Password
                  </label>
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

                <div
                  className="setio-input-group"
                  style={{ position: "relative" }}
                >
                  <label
                    className="setio-input-label"
                    style={{ display: "block", fontSize: "10px" }}
                  >
                    Confirm Password
                  </label>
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
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                  />
                  <span className="setio-checkbox-text">
                    I agree to the{" "}
                    <button
                      type="button"
                      onClick={() => setModal("tos")}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        cursor: "pointer",
                        textDecoration: "underline",
                        fontFamily: "inherit",
                        fontSize: "inherit",
                        color: "inherit",
                      }}
                    >
                      Terms of Service
                    </button>{" "}
                    and{" "}
                    <button
                      type="button"
                      onClick={() => setModal("privacy")}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        cursor: "pointer",
                        textDecoration: "underline",
                        fontFamily: "inherit",
                        fontSize: "inherit",
                        color: "inherit",
                      }}
                    >
                      Privacy Policy
                    </button>
                    , including telemetry data processing.
                  </span>
                </label>

                <label
                  className="setio-checkbox-container"
                  style={{ marginTop: "8px" }}
                >
                  <input
                    type="checkbox"
                    checked={newsletter}
                    onChange={(e) => setNewsletter(e.target.checked)}
                  />
                  <span className="setio-checkbox-text">
                    Subscribe to newsletter. We will send you updates about new
                    features and deals from our partners.
                  </span>
                </label>

                <button
                  type="submit"
                  className="setio-btn setio-btn-primary"
                  disabled={loading}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "8px",
                    marginTop: "24px",
                  }}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Create Account
                </button>
              </form>

              <div className="setio-form-footer">
                <Link href="/auth/login" className="setio-switch-link">
                  Already a member? <span>Sign In</span>
                </Link>
              </div>
            </div>
          </section>

          <section className="setio-right-panel">
            <div className="setio-map-grid-bg"></div>

            <div className="setio-map-overlay-labels">
              <span className="setio-stat-label">Global Network</span>
              <div className="setio-stat-val" style={{ fontSize: "14px" }}>
                Encrypted Node Sync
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

            <div
              style={{ position: "absolute", bottom: "48px", right: "48px" }}
            >
              <div
                className="setio-stat-group"
                style={{
                  textAlign: "right",
                  borderRight: "1px solid var(--line-light)",
                  paddingRight: "16px",
                }}
              >
                <span className="setio-stat-val">V{appVersion}</span>
                <span className="setio-stat-label">System Protocol</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
