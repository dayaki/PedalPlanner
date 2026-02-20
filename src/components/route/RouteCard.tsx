"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Ruler, Clock, Globe, Lock, Bike } from "lucide-react";
import type { CycleRoute } from "@/types/route";

interface RouteCardProps {
  route: CycleRoute;
  href: string;
  showVisibility?: boolean;
}

export default function RouteCard({
  route,
  href,
  showVisibility = false,
}: RouteCardProps) {
  const location = [route.city, route.state].filter(Boolean).join(", ");

  return (
    <Link href={href}>
      <Card className="hover:shadow-lg transition-all duration-200 hover:border-green-200 cursor-pointer h-full overflow-hidden">
        {route.photo_url ? (
          <div className="relative w-full h-40">
            <Image
              src={route.photo_url}
              alt={route.name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-40 bg-linear-to-br from-green-50 to-emerald-100 flex items-center justify-center">
            <Bike className="h-10 w-10 text-green-300" />
          </div>
        )}
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <h3 className="font-semibold text-gray-900 text-lg leading-tight line-clamp-1">
              {route.name}
            </h3>
            {showVisibility && (
              <Badge
                variant={route.is_public ? "default" : "secondary"}
                className="ml-2 shrink-0"
              >
                {route.is_public ? (
                  <Globe className="h-3 w-3 mr-1" />
                ) : (
                  <Lock className="h-3 w-3 mr-1" />
                )}
                {route.is_public ? "Public" : "Private"}
              </Badge>
            )}
          </div>

          {route.description && (
            <p className="text-sm text-gray-500 mb-3 line-clamp-2">
              {route.description}
            </p>
          )}

          <div className="flex flex-wrap gap-3 text-sm text-gray-600">
            {location && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-green-600" />
                <span>{location}</span>
              </div>
            )}
            {route.distance_km && (
              <div className="flex items-center gap-1">
                <Ruler className="h-3.5 w-3.5 text-green-600" />
                <span>{route.distance_km} km</span>
              </div>
            )}
            {route.estimated_time && (
              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-green-600" />
                <span>{route.estimated_time}</span>
              </div>
            )}
          </div>

          {route.elevation_gain != null && route.elevation_gain > 0 && (
            <div className="mt-2 text-xs text-gray-400">
              +{route.elevation_gain}m / -{route.elevation_loss ?? 0}m elevation
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
