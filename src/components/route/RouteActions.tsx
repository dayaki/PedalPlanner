"use client";

import { useState } from "react";
import { downloadGPX } from "@/lib/gpx";
import { exportMapImage } from "@/lib/export-image";
import { generateGoogleMapsLink, generateShareLink } from "@/lib/share";
import type { RouteWaypoint } from "@/types/route";

interface RouteActionsProps {
  routeName: string;
  waypoints: RouteWaypoint[];
  routeGeometry: [number, number][] | null;
  routeId?: string;
  mapElementId?: string;
  requireAuth?: boolean;
  isAuthenticated?: boolean;
  onAuthRequired?: () => void;
}

export default function RouteActions({
  routeName,
  waypoints,
  routeGeometry,
  routeId,
  mapElementId = "route-map",
  requireAuth = false,
  isAuthenticated = false,
  onAuthRequired,
}: RouteActionsProps) {
  const [exportingImage, setExportingImage] = useState(false);
  const [copied, setCopied] = useState(false);

  const checkAuth = () => {
    if (requireAuth && !isAuthenticated) {
      onAuthRequired?.();
      return false;
    }
    return true;
  };

  const handleDownloadGPX = () => {
    if (!checkAuth()) return;
    if (!routeGeometry) return;
    downloadGPX(routeName, routeGeometry, waypoints);
  };

  const handleExportImage = async () => {
    if (!checkAuth()) return;
    setExportingImage(true);
    try {
      await exportMapImage(mapElementId, routeName);
    } catch (err) {
      console.error("Failed to export image:", err);
    } finally {
      setExportingImage(false);
    }
  };

  const handleGoogleMaps = () => {
    if (!checkAuth()) return;
    const link = generateGoogleMapsLink(waypoints);
    if (link) window.open(link, "_blank");
  };

  const handleCopyLink = async () => {
    if (!routeId) return;
    const link = generateShareLink(routeId);
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasRoute = routeGeometry && routeGeometry.length > 0;

  const tagStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "4px 8px",
    border: "1px solid var(--line-light)",
    fontSize: "9px",
    marginRight: "4px",
    marginBottom: "4px",
    fontFamily: "var(--font-mono-setio)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    cursor: "pointer",
    background: "transparent",
    color: "var(--text-main)",
    transition: "background 0.2s ease, color 0.2s ease",
  };

  const tagDisabledStyle: React.CSSProperties = {
    ...tagStyle,
    opacity: 0.35,
    cursor: "not-allowed",
  };

  return (
    <div style={{ display: "flex", flexWrap: "wrap" }}>
      <button
        style={hasRoute ? tagStyle : tagDisabledStyle}
        onClick={handleDownloadGPX}
        disabled={!hasRoute}
        onMouseEnter={(e) => {
          if (hasRoute) {
            (e.currentTarget as HTMLButtonElement).style.background =
              "var(--text-main)";
            (e.currentTarget as HTMLButtonElement).style.color =
              "var(--bg-color)";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background =
            "transparent";
          (e.currentTarget as HTMLButtonElement).style.color =
            "var(--text-main)";
        }}
      >
        Download GPX
      </button>
      <button
        style={hasRoute && !exportingImage ? tagStyle : tagDisabledStyle}
        onClick={handleExportImage}
        disabled={!hasRoute || exportingImage}
        onMouseEnter={(e) => {
          if (hasRoute && !exportingImage) {
            (e.currentTarget as HTMLButtonElement).style.background =
              "var(--text-main)";
            (e.currentTarget as HTMLButtonElement).style.color =
              "var(--bg-color)";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background =
            "transparent";
          (e.currentTarget as HTMLButtonElement).style.color =
            "var(--text-main)";
        }}
      >
        {exportingImage ? "Exporting..." : "Export Image"}
      </button>
      <button
        style={waypoints.length >= 2 ? tagStyle : tagDisabledStyle}
        onClick={handleGoogleMaps}
        disabled={waypoints.length < 2}
        onMouseEnter={(e) => {
          if (waypoints.length >= 2) {
            (e.currentTarget as HTMLButtonElement).style.background =
              "var(--text-main)";
            (e.currentTarget as HTMLButtonElement).style.color =
              "var(--bg-color)";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background =
            "transparent";
          (e.currentTarget as HTMLButtonElement).style.color =
            "var(--text-main)";
        }}
      >
        Google Maps
      </button>
      {routeId && (
        <button
          style={tagStyle}
          onClick={handleCopyLink}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "var(--text-main)";
            (e.currentTarget as HTMLButtonElement).style.color =
              "var(--bg-color)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              "transparent";
            (e.currentTarget as HTMLButtonElement).style.color =
              "var(--text-main)";
          }}
        >
          {copied ? "Copied!" : "Share Link"}
        </button>
      )}
    </div>
  );
}
