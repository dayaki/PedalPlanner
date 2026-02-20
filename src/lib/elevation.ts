interface ElevationResult {
  elevations: number[];
  gain: number;
  loss: number;
}

export async function getElevation(
  coords: [number, number][]
): Promise<ElevationResult> {
  // Sample points to avoid overwhelming the API (max ~100 points)
  const maxPoints = 100;
  const step = Math.max(1, Math.floor(coords.length / maxPoints));
  const sampled = coords.filter((_, i) => i % step === 0);

  const locations = sampled.map(([lat, lng]) => `${lat},${lng}`).join("|");
  const url = `https://api.open-elevation.com/api/v1/lookup?locations=${locations}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return { elevations: [], gain: 0, loss: 0 };

    const data = await res.json();
    const elevations: number[] = data.results.map(
      (r: { elevation: number }) => r.elevation
    );

    let gain = 0;
    let loss = 0;
    for (let i = 1; i < elevations.length; i++) {
      const diff = elevations[i] - elevations[i - 1];
      if (diff > 0) gain += diff;
      else loss += Math.abs(diff);
    }

    return {
      elevations,
      gain: Math.round(gain),
      loss: Math.round(loss),
    };
  } catch {
    return { elevations: [], gain: 0, loss: 0 };
  }
}
