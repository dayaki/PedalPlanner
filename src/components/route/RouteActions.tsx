"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Download,
  ImageIcon,
  MapPin,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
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

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownloadGPX}
        disabled={!hasRoute}
      >
        <Download className="h-4 w-4 mr-1.5" />
        GPX
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleExportImage}
        disabled={!hasRoute || exportingImage}
      >
        {exportingImage ? (
          <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
        ) : (
          <ImageIcon className="h-4 w-4 mr-1.5" />
        )}
        Image
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleGoogleMaps}
        disabled={waypoints.length < 2}
      >
        <MapPin className="h-4 w-4 mr-1.5" />
        Google Maps
      </Button>
      {routeId && (
        <Button variant="outline" size="sm" onClick={handleCopyLink}>
          {copied ? (
            <Check className="h-4 w-4 mr-1.5 text-green-600" />
          ) : (
            <Copy className="h-4 w-4 mr-1.5" />
          )}
          {copied ? "Copied!" : "Share Link"}
        </Button>
      )}
    </div>
  );
}
