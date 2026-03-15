"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";

interface SetioNavbarProps {
  transparent?: boolean;
}

export default function SetioNavbar({ transparent = false }: SetioNavbarProps) {
  const pathname = usePathname();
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

  const headerStyle = transparent
    ? {}
    : ({
        position: "fixed",
        background: "rgba(245, 245, 245, 0.9)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--line-light)",
      } as React.CSSProperties);

  return (
    <header className="setio-header" style={headerStyle}>
      <Link href="/" className="setio-brand-logo">
        PEDAL®PLANNER
      </Link>
      <nav className="setio-nav-links">
        <Link href="/" className="setio-nav-link">
          Home
        </Link>
        <Link
          href="/explore"
          className="setio-nav-link"
          style={
            pathname === "/explore" || pathname.startsWith("/explore/")
              ? {
                  borderBottom: "2px solid var(--text-main)",
                  paddingBottom: "4px",
                }
              : undefined
          }
        >
          Explore
        </Link>
        {/* <Link
          href="/discover"
          className="setio-nav-link"
          style={
            pathname === "/discover"
              ? {
                  borderBottom: "2px solid var(--text-main)",
                  paddingBottom: "4px",
                }
              : undefined
          }
        >
          Discover
        </Link> */}
        <Link
          href="/community"
          className="setio-nav-link"
          style={
            pathname === "/community"
              ? {
                  borderBottom: "2px solid var(--text-main)",
                  paddingBottom: "4px",
                }
              : undefined
          }
        >
          Community
        </Link>
        {user ? (
          <Link
            href="/dashboard"
            className="setio-nav-link"
            style={{
              opacity: 1,
              ...(pathname === "/dashboard"
                ? {
                    borderBottom: "2px solid var(--text-main)",
                    paddingBottom: "4px",
                  }
                : {}),
            }}
          >
            Dashboard
          </Link>
        ) : (
          <Link
            href="/auth/login"
            className="setio-nav-link"
            style={{ opacity: 0.5 }}
          >
            Login
          </Link>
        )}
      </nav>
    </header>
  );
}
