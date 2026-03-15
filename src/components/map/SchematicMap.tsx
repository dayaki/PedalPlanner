"use client";

import { useState, useCallback, useEffect } from "react";
import type { RouteWaypoint } from "@/types/route";

interface SchematicMapProps {
  waypoints: RouteWaypoint[];
  routeName: string;
  elevationGain: number | null;
}

const VIEW_W = 800;
const VIEW_H = 600;
const PADDING = 80;
const ANIM_DURATION_MS = 40000;

function projectPoints(waypoints: RouteWaypoint[]) {
  if (waypoints.length === 0) return [];
  const lats = waypoints.map((w) => w.lat);
  const lngs = waypoints.map((w) => w.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latRange = maxLat - minLat || 1;
  const lngRange = maxLng - minLng || 1;

  return waypoints.map((w) => ({
    x: PADDING + ((w.lng - minLng) / lngRange) * (VIEW_W - PADDING * 2),
    y: PADDING + ((maxLat - w.lat) / latRange) * (VIEW_H - PADDING * 2),
  }));
}

function pointsToPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
}

export default function SchematicMap({
  waypoints,
  routeName,
  elevationGain,
}: SchematicMapProps) {
  const pts = projectPoints(waypoints);
  const pathD = pointsToPath(pts);
  const start = pts[0];
  const end = pts[pts.length - 1];
  const [animKey, setAnimKey] = useState(0);
  const [done, setDone] = useState(false);

  const handleReplay = useCallback(() => {
    setDone(false);
    setAnimKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setDone(true), ANIM_DURATION_MS);
    return () => clearTimeout(id);
  }, [animKey, done]);

  const label =
    elevationGain != null
      ? `${routeName.toUpperCase().slice(0, 16)} ${elevationGain}m`
      : routeName.toUpperCase().slice(0, 20);

  const labelX = end ? Math.min(end.x + 15, VIEW_W - 130) : 0;
  const labelY = end ? Math.max(end.y - 15, 10) : 0;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#F0F0F0",
        overflow: "hidden",
      }}
    >
      <div className="setio-map-grid-bg" />
      {pts.length >= 2 ? (
        <svg
          style={{ position: "absolute", width: "100%", height: "100%" }}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Route path */}
          <path
            d={pathD}
            stroke="#1A1A1A"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Start pin */}
          <circle cx={start.x} cy={start.y} r="5" fill="#1A1A1A" />

          {/* End pin */}
          <circle cx={end.x} cy={end.y} r="7" fill="#1A1A1A" />
          <circle
            cx={end.x}
            cy={end.y}
            r="12"
            fill="none"
            stroke="#1A1A1A"
            strokeWidth="1"
            opacity="0.3"
          />

          {/* End label */}
          <rect
            x={labelX}
            y={labelY - 18}
            width={label.length * 7.2 + 16}
            height={28}
            fill="white"
            stroke="#1A1A1A"
            strokeWidth="1"
          />
          <text
            x={labelX + 8}
            y={labelY - 1}
            fontFamily="var(--font-mono-setio, 'Space Mono', monospace)"
            fontSize="10"
            fontWeight="bold"
            fill="#1A1A1A"
          >
            {label}
          </text>

          {/* Named path for animateMotion reference */}
          <path
            id={`schematic-route-path-${animKey}`}
            d={pathD}
            fill="none"
            stroke="none"
          />

          {/* Animated traveling dot — outer ring */}
          {!done && (
            <circle
              key={`ring-${animKey}`}
              r="13"
              fill="none"
              stroke="#1A1A1A"
              strokeWidth="1.5"
              opacity="0.35"
            >
              <animateMotion
                dur="40s"
                repeatCount="1"
                calcMode="linear"
                keyPoints="0;1"
                keyTimes="0;1"
              >
                <mpath href={`#schematic-route-path-${animKey}`} />
              </animateMotion>
            </circle>
          )}

          {/* Animated traveling dot — inner fill */}
          {!done && (
            <circle key={`dot-${animKey}`} r="6" fill="#1A1A1A" opacity="0.9">
              <animateMotion
                dur="40s"
                repeatCount="1"
                calcMode="linear"
                keyPoints="0;1"
                keyTimes="0;1"
              >
                <mpath href={`#schematic-route-path-${animKey}`} />
              </animateMotion>
            </circle>
          )}
        </svg>
      ) : null}

      {/* Replay button — shown after animation completes */}
      {pts.length >= 2 && done && (
        <button
          onClick={handleReplay}
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "6px 16px",
            border: "1px solid #1A1A1A",
            background: "white",
            fontFamily: "var(--font-mono-setio, 'Space Mono', monospace)",
            fontSize: "9px",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            cursor: "pointer",
            zIndex: 10,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#1A1A1A";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white";
            e.currentTarget.style.color = "#1A1A1A";
          }}
        >
          ↺ Replay
        </button>
      )}

      {pts.length < 2 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-mono-setio, 'Space Mono', monospace)",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.2em",
            color: "#999",
          }}
        >
          No route data
        </div>
      )}
    </div>
  );
}
