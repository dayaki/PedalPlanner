"use client";

import { MapPin, Clock, Mountain, TrendingDown, Ruler } from "lucide-react";
import ElevationChart from "@/components/map/ElevationChart";

interface RouteDetailsProps {
  distanceKm: number | null;
  estimatedTime: string | null;
  elevationGain: number | null;
  elevationLoss: number | null;
  elevations?: number[];
  city?: string | null;
  state?: string | null;
}

export default function RouteDetails({
  distanceKm,
  estimatedTime,
  elevationGain,
  elevationLoss,
  elevations,
  city,
  state,
}: RouteDetailsProps) {
  const stats = [
    {
      icon: Ruler,
      label: "Distance",
      value: distanceKm ? `${distanceKm} km` : "—",
    },
    {
      icon: Clock,
      label: "Est. Time",
      value: estimatedTime || "—",
    },
    {
      icon: Mountain,
      label: "Elevation Gain",
      value: elevationGain ? `${elevationGain}m` : "—",
    },
    {
      icon: TrendingDown,
      label: "Elevation Loss",
      value: elevationLoss ? `${elevationLoss}m` : "—",
    },
  ];

  const location = [city, state].filter(Boolean).join(", ");

  return (
    <div className="space-y-4">
      {location && (
        <div className="flex items-center gap-2 text-gray-600">
          <MapPin className="h-4 w-4" />
          <span className="text-sm">{location}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-gray-50 rounded-lg p-3 text-center"
          >
            <stat.icon className="h-5 w-5 text-green-700 mx-auto mb-1" />
            <p className="text-xs text-gray-500">{stat.label}</p>
            <p className="text-sm font-semibold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {elevations && elevations.length > 0 && distanceKm && (
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            Elevation Profile
          </h4>
          <ElevationChart elevations={elevations} distanceKm={distanceKm} />
        </div>
      )}
    </div>
  );
}
