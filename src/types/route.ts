export interface RouteWaypoint {
  lat: number;
  lng: number;
}

export interface CycleRoute {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  city: string | null;
  state: string | null;
  is_public: boolean;
  waypoints: RouteWaypoint[];
  route_geometry: [number, number][] | null;
  distance_km: number | null;
  elevation_gain: number | null;
  elevation_loss: number | null;
  estimated_time: string | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaveRoutePayload {
  name: string;
  description?: string;
  city?: string;
  state?: string;
  is_public: boolean;
  waypoints: RouteWaypoint[];
  route_geometry: [number, number][] | null;
  distance_km: number | null;
  elevation_gain: number | null;
  elevation_loss: number | null;
  estimated_time: string | null;
  photo_url?: string | null;
}
