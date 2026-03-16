"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Bike, LogOut, Map, LayoutDashboard, Compass } from "lucide-react";
import type { AuthChangeEvent, Session, User } from "@supabase/supabase-js";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();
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

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (
    pathname === "/" ||
    pathname === "/auth/login" ||
    pathname === "/auth/signup" ||
    pathname === "/auth/confirm-email" ||
    pathname === "/auth/forgot-password" ||
    pathname === "/welcome" ||
    pathname === "/explore" ||
    pathname === "/discover" ||
    pathname === "/community" ||
    pathname === "/dashboard" ||
    pathname === "/map" ||
    pathname === "/settings" ||
    pathname.startsWith("/explore/")
  )
    return null;

  return (
    <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl text-green-700"
            >
              <Bike className="h-6 w-6" />
              CycleRoute
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/explore"
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-green-700 transition-colors"
              >
                <Compass className="h-4 w-4" />
                Explore
              </Link>
              <Link
                href="/discover"
                className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-green-700 transition-colors"
              >
                <Map className="h-4 w-4" />
                Discover
              </Link>
              {user && (
                <>
                  <Link
                    href="/map"
                    className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-green-700 transition-colors"
                  >
                    <Map className="h-4 w-4" />
                    Plan Route
                  </Link>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-green-700 transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    My Routes
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm text-gray-500 hidden sm:inline">
                  {user.email}
                </span>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-1" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm" className="bg-green-700 hover:bg-green-800">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
