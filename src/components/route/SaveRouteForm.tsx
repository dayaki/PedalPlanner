"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2, X } from "lucide-react";
import Image from "next/image";
import type { SaveRoutePayload, RouteWaypoint } from "@/types/route";
import { MediaImagePlus, Pocket } from "iconoir-react";
import { NIGERIAN_STATE_OPTIONS } from "@/lib/route-classification";

interface SaveRouteFormProps {
  waypoints: RouteWaypoint[];
  routeGeometry: [number, number][] | null;
  distanceKm: number | null;
  elevationGain: number | null;
  elevationLoss: number | null;
  estimatedTime: string | null;
  onSave: (payload: SaveRoutePayload, photo: File | null) => Promise<void>;
  disabled?: boolean;
}

export default function SaveRouteForm({
  waypoints,
  routeGeometry,
  distanceKm,
  elevationGain,
  elevationLoss,
  estimatedTime,
  onSave,
  disabled = false,
}: SaveRouteFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldClass =
    "flex h-9 w-full rounded-md border border-gray-200 bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-colors focus:border-gray-400";

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    setError(null);

    try {
      await onSave(
        {
          name: name.trim(),
          description: description.trim() || undefined,
          city: city.trim() || undefined,
          state: state.trim() || undefined,
          is_public: isPublic,
          waypoints,
          route_geometry: routeGeometry,
          distance_km: distanceKm,
          elevation_gain: elevationGain,
          elevation_loss: elevationLoss,
          estimated_time: estimatedTime,
        },
        photo,
      );
      setName("");
      setDescription("");
      setCity("");
      setState("");
      setIsPublic(false);
      setPhoto(null);
      setPhotoPreview(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save route");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="route-name">Route Name *</Label>
        <Input
          id="route-name"
          placeholder="Morning ride through the park"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="route-description">Description</Label>
        <Textarea
          id="route-description"
          placeholder="A scenic route along the waterfront..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="route-city">City</Label>
          <Input
            id="route-city"
            placeholder="Lagos"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="route-state">State</Label>
          <select
            id="route-state"
            value={state}
            onChange={(e) => setState(e.target.value)}
            className={fieldClass}
          >
            <option value="">Select Nigerian state</option>
            {NIGERIAN_STATE_OPTIONS.map((option) => (
              <option key={option.slug} value={option.label}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Route Photo</Label>
        {photoPreview ? (
          <div className="relative w-full h-32 rounded-lg overflow-hidden border">
            <Image
              src={photoPreview}
              alt="Route preview"
              fill
              className="object-cover"
            />
            <button
              type="button"
              onClick={removePhoto}
              className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-green-300 hover:bg-green-50/50 transition-colors">
            <MediaImagePlus width={24} height={24} className="mb-1" />
            <span className="text-xs text-gray-400">Click to add a photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label htmlFor="route-public" className="text-sm font-medium">
            Make Public
          </Label>
          <p className="text-xs text-gray-500">
            Public routes can be discovered by other cyclists
          </p>
        </div>
        <Switch
          id="route-public"
          checked={isPublic}
          onCheckedChange={setIsPublic}
        />
      </div>

      <Button
        type="submit"
        className="w-full h-13 bg-(--text-main) text-(--bg-color)"
        disabled={disabled || saving || !name.trim() || waypoints.length < 2}
      >
        {saving ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Pocket width={16} height={16} className="mr-2" />
        )}
        Save Route
      </Button>
    </form>
  );
}
