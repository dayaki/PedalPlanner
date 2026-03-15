"use client";

import Link from "next/link";
import SetioNavbar from "@/components/layout/SetioNavbar";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";
import { appVersion } from "@/lib/utils";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const loadSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch {
        setUser(null);
      }
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
      setUser(session?.user ?? null);
      },
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  return (
    <div className="setio-landing">
      <SetioNavbar transparent />

      <div className="setio-split-layout">
        <section className="setio-left-panel">
          <span className="setio-hero-label">Pedal Planner V{appVersion}</span>
          <h1 className="setio-hero-title">
            Discover routes.
            <br /> Map yours.
            <br /> Ride further.
            {/* Discover new terrain without the guesswork. */}
            {/* Discover new cycling routes across Nigeria. */}
          </h1>
          <div className="setio-hero-actions">
            {user ? (
              <Link href="/dashboard" className="setio-btn setio-btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <Link href="/auth/signup" className="setio-btn setio-btn-primary">
                Get Started
              </Link>
            )}
            <Link href="/explore" className="setio-btn">
              Explore Routes
            </Link>
          </div>

          {/* <div className="setio-bottom-stats">
            <div className="setio-stat-group">
              <span className="setio-stat-val">12,400+</span>
              <span className="setio-stat-label">Mapped Segments</span>
            </div>
            <div className="setio-stat-group">
              <span className="setio-stat-val">HC Grade</span>
              <span className="setio-stat-label">Global Rankings</span>
            </div>
          </div> */}
        </section>

        <section className="setio-right-panel">
          <div className="setio-map-grid-bg"></div>

          {/* <div className="setio-map-overlay-labels">
            <span className="setio-stat-label">Live Telemetry</span>
            <div className="setio-stat-val" style={{ fontSize: "14px" }}>
              Active Simulation
            </div>
          </div> */}

          <svg className="setio-route-svg" viewBox="0 0 500 800">
            <path
              className="setio-animated-path"
              d="M100,700 C150,600 50,500 200,400 S400,300 350,150"
              stroke="#1A1A1A"
              strokeWidth="2"
              fill="none"
            ></path>
            <path
              d="M100,700 C150,600 50,500 200,400 S400,300 350,150"
              stroke="#CCCCCC"
              strokeWidth="0.5"
              fill="none"
            ></path>

            <circle cx="100" cy="700" r="4" fill="#1A1A1A"></circle>
            <circle
              className="setio-pulse-node"
              cx="350"
              cy="150"
              r="4"
              fill="none"
              stroke="#1A1A1A"
              strokeWidth="1"
            ></circle>
            <circle cx="350" cy="150" r="4" fill="#1A1A1A"></circle>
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
              <span className="setio-stat-val">Live</span>
              <span className="setio-stat-label">Elevation Data</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
