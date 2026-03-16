"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function WelcomePage() {
  const router = useRouter();

  return (
    <div className="setio-landing relative h-screen w-screen rounded-none">
      <header className="setio-header absolute inset-x-0 top-0 z-100 flex items-center justify-between px-12 py-10">
        <Link href="/" className="setio-brand-logo text-2xl">
          PEDAL®PLANNER
        </Link>
        <nav className="setio-nav-links gap-8">
          <Link href="/dashboard" className="setio-nav-link">
            Dashboard
          </Link>
          <Link href="/explore" className="setio-nav-link">
            Discover
          </Link>
          <Link href="/community" className="setio-nav-link">
            Community
          </Link>
        </nav>
      </header>

      <div className="setio-split-layout">
        <section className="setio-left-panel relative basis-[520px] px-[60px] bg-(--bg-color)">
          <span className="setio-hero-label mb-6 text-[11px]">
            Setup Assistant
          </span>
          <h1 className="setio-hero-title mb-12 text-[56px] tracking-[-0.02em]">
            Ready to map your next journey?
          </h1>

          <div className="mb-12 list-none">
            <div className="mb-6 flex gap-4">
              <span className="w-5 text-[11px] font-bold text-(--text-muted) [font-family:var(--font-mono-setio)]">
                01
              </span>
              <div className="text-[13px] leading-normal text-(--text-main) [font-family:var(--font-mono-setio)]">
                <strong className="mb-1 block text-[11px] uppercase tracking-[0.05em]">
                  Select Terrain
                </strong>
                Browse through the global grid to find your target coordinates
                or elevation profile.
              </div>
            </div>
            <div className="mb-6 flex gap-4">
              <span className="w-5 text-[11px] font-bold text-(--text-muted) [font-family:var(--font-mono-setio)]">
                02
              </span>
              <div className="text-[13px] leading-normal text-(--text-main) [font-family:var(--font-mono-setio)]">
                <strong className="mb-1 block text-[11px] uppercase tracking-[0.05em]">
                  Define Waypoints
                </strong>
                Click anywhere on the simulation grid to drop start, mid, and
                end points for your route.
              </div>
            </div>
            <div className="mb-6 flex gap-4">
              <span className="w-5 text-[11px] font-bold text-(--text-muted) [font-family:var(--font-mono-setio)]">
                03
              </span>
              <div className="text-[13px] leading-normal text-(--text-main) [font-family:var(--font-mono-setio)]">
                <strong className="mb-1 block text-[11px] uppercase tracking-[0.05em]">
                  Sync Telemetry
                </strong>
                Download and import your mapped route into your bike computer to
                overlay real-world performance metrics onto the path.
              </div>
            </div>
          </div>

          <button
            onClick={() => router.push("/map")}
            className="w-fit cursor-pointer border border-(--text-main) bg-transparent px-8 py-4 text-[11px] font-bold uppercase tracking-widest text-(--text-main) transition-all duration-200 ease-in-out [font-family:var(--font-mono-setio)] hover:bg-(--text-main) hover:text-(--bg-color)"
          >
            Create Your First Route
          </button>

          <div className="absolute bottom-12 left-12 flex gap-10">
            <div className="border-l border-(--line-light) pl-4">
              <span className="mb-1 block text-[9px] uppercase tracking-[0.15em] text-(--text-muted) [font-family:var(--font-mono-setio)]">
                Current View
              </span>
              <span className="text-[14px] uppercase [font-family:var(--font-setio)]">
                Global Grid
              </span>
            </div>
            <div className="border-l border-(--line-light) pl-4">
              <span className="mb-1 block text-[9px] uppercase tracking-[0.15em] text-(--text-muted) [font-family:var(--font-mono-setio)]">
                Coord System
              </span>
              <span className="text-[14px] uppercase [font-family:var(--font-setio)]">
                WGS 84
              </span>
            </div>
          </div>
        </section>

        <section className="setio-right-panel relative flex flex-1 items-center justify-center overflow-hidden border-l border-(--line-light) bg-[#F0F0F0]">
          <div className="setio-map-grid-bg"></div>

          <div className="pointer-events-none absolute left-10 top-10 h-10 w-10">
            <div className="absolute left-1/2 top-0 h-full w-px bg-(--line-light)"></div>
            <div className="absolute left-0 top-1/2 h-px w-full bg-(--line-light)"></div>
          </div>
          <div className="pointer-events-none absolute right-10 top-10 h-10 w-10">
            <div className="absolute left-1/2 top-0 h-full w-px bg-(--line-light)"></div>
            <div className="absolute left-0 top-1/2 h-px w-full bg-(--line-light)"></div>
          </div>
          <div className="pointer-events-none absolute bottom-12 left-12 h-10 w-10">
            <div className="absolute left-1/2 top-0 h-full w-px bg-(--line-light)"></div>
            <div className="absolute left-0 top-1/2 h-px w-full bg-(--line-light)"></div>
          </div>
          <div className="pointer-events-none absolute bottom-12 right-12 h-10 w-10">
            <div className="absolute left-1/2 top-0 h-full w-px bg-(--line-light)"></div>
            <div className="absolute left-0 top-1/2 h-px w-full bg-(--line-light)"></div>
          </div>

          <div className="relative z-5 max-w-[400px] p-10 text-center">
            <div className="mx-auto mb-8 h-[60px] w-px bg-(--text-main)"></div>
            <h2 className="mb-4 text-2xl uppercase tracking-[-0.01em] [font-family:var(--font-setio)]">
              Select a route to begin
            </h2>
            <p className="mb-8 text-xs leading-[1.6] text-(--text-muted) [font-family:var(--font-mono-setio)]">
              Your canvas is currently empty. Use the explorer or manual entry
              to populate the simulation grid with ride data.
            </p>
            <button
              onClick={() => router.push("/map")}
              className="cursor-pointer border border-(--text-main) bg-transparent px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-(--text-main) transition-all duration-200 ease-in-out [font-family:var(--font-mono-setio)] hover:bg-(--text-main) hover:text-(--bg-color)"
            >
              Open Route Library
            </button>
          </div>

          <div className="absolute bottom-12 right-12">
            <div className="border-r border-(--line-light) pr-4 text-right">
              <span className="block text-[14px] uppercase [font-family:var(--font-setio)]">
                0.00%
              </span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.15em] text-(--text-muted) [font-family:var(--font-mono-setio)]">
                Simulation Ready
              </span>
            </div>
          </div>

          <div className="absolute right-12 top-32">
            <span className="block text-right text-[9px] uppercase tracking-[0.15em] text-(--text-muted) [font-family:var(--font-mono-setio)]">
              Status: Standby
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
