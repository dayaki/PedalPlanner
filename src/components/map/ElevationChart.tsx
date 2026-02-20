"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ElevationChartProps {
  elevations: number[];
  distanceKm: number;
}

export default function ElevationChart({
  elevations,
  distanceKm,
}: ElevationChartProps) {
  if (!elevations.length) return null;

  const data = elevations.map((elevation, i) => ({
    distance: ((i / (elevations.length - 1)) * distanceKm).toFixed(1),
    elevation: Math.round(elevation),
  }));

  return (
    <div className="w-full h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="distance"
            tick={{ fontSize: 12 }}
            label={{ value: "km", position: "insideBottomRight", offset: -5 }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            label={{
              value: "m",
              angle: -90,
              position: "insideLeft",
              offset: 10,
            }}
          />
          <Tooltip
            formatter={(value: number | undefined) => [
              `${value ?? 0}m`,
              "Elevation",
            ]}
            labelFormatter={(label) => `${label} km`}
          />
          <Area
            type="monotone"
            dataKey="elevation"
            stroke="#15803d"
            fill="#bbf7d0"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
