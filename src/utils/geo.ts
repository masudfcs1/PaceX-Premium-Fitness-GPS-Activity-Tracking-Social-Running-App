import { ActivitySplit, SportType, TrackPoint } from '@/types/models';

const EARTH_RADIUS_M = 6_371_000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

export function totalTrackDistance(points: TrackPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineMeters(
      points[i - 1].lat,
      points[i - 1].lng,
      points[i].lat,
      points[i].lng
    );
  }
  return total;
}

export function totalElevationGain(points: TrackPoint[]): number {
  let gain = 0;
  for (let i = 1; i < points.length; i++) {
    const delta = points[i].elevation - points[i - 1].elevation;
    if (delta > 0.6) gain += delta; // simple noise deadband
  }
  return Math.round(gain);
}

export function estimateCalories(
  sport: SportType,
  distanceMeters: number,
  durationSec: number,
  weightKg = 72
): number {
  const hours = durationSec / 3600;
  const km = distanceMeters / 1000;
  const metMap: Record<SportType, number> = {
    run: 9.8,
    trail_run: 10.6,
    indoor_run: 9.2,
    walk: 3.8,
    cycle: 7.5,
    mtb: 8.8,
    hike: 6.5,
    swim: 8.5,
    gym: 6.0,
    other: 5.5,
  };
  if (distanceMeters > 200 && ['run', 'trail_run', 'indoor_run', 'walk', 'hike'].includes(sport)) {
    const factor = sport === 'walk' ? 0.62 : 1.03;
    return Math.max(0, Math.round(weightKg * km * factor));
  }
  return Math.max(0, Math.round(metMap[sport] * weightKg * hours));
}

export function computeSplits(points: TrackPoint[], splitMeters = 1000): ActivitySplit[] {
  if (points.length < 2) return [];
  const splits: ActivitySplit[] = [];
  let accumDist = 0;
  let splitStartIdx = 0;
  let splitIndex = 1;

  for (let i = 1; i < points.length; i++) {
    const seg = haversineMeters(
      points[i - 1].lat,
      points[i - 1].lng,
      points[i].lat,
      points[i].lng
    );
    accumDist += seg;

    if (accumDist >= splitMeters || i === points.length - 1) {
      const startPt = points[splitStartIdx];
      const endPt = points[i];
      const dur = Math.max(1, (endPt.timestamp - startPt.timestamp) / 1000);
      const pace = accumDist > 20 ? (dur / accumDist) * 1000 : 0;
      const elevDiff = Math.round(endPt.elevation - startPt.elevation);
      const hrVals = points
        .slice(splitStartIdx, i + 1)
        .map((p) => p.heartRate)
        .filter((v): v is number => typeof v === 'number');
      const avgHr = hrVals.length
        ? Math.round(hrVals.reduce((a, b) => a + b, 0) / hrVals.length)
        : undefined;

      splits.push({
        index: splitIndex++,
        distanceMeters: Math.round(accumDist),
        durationSec: Math.round(dur),
        paceSecPerKm: pace,
        elevationDiff: elevDiff,
        avgHeartRate: avgHr,
      });

      accumDist = 0;
      splitStartIdx = i;
    }
  }
  return splits;
}

export interface AntiCheatResult {
  isSuspicious: boolean;
  reason?: string;
}

export function validateActivityAntiCheat(
  sport: SportType,
  distanceMeters: number,
  movingTimeSec: number,
  maxSpeedMps: number
): AntiCheatResult {
  if (distanceMeters < 200 || movingTimeSec < 30) {
    return { isSuspicious: false };
  }
  const avgSpeedKph = (distanceMeters / movingTimeSec) * 3.6;
  const maxSpeedKph = maxSpeedMps * 3.6;

  if (['run', 'trail_run', 'indoor_run'].includes(sport)) {
    if (avgSpeedKph > 24.5) {
      return {
        isSuspicious: true,
        reason: `Average running speed (${avgSpeedKph.toFixed(1)} km/h) exceeds human threshold.`,
      };
    }
    if (maxSpeedKph > 46) {
      return {
        isSuspicious: true,
        reason: `Peak GPS speed spike (${maxSpeedKph.toFixed(1)} km/h) detected.`,
      };
    }
  }
  if (['walk', 'hike'].includes(sport) && avgSpeedKph > 12) {
    return {
      isSuspicious: true,
      reason: `Average walking speed (${avgSpeedKph.toFixed(1)} km/h) exceeds expected range.`,
    };
  }
  if (['cycle', 'mtb'].includes(sport) && avgSpeedKph > 65) {
    return {
      isSuspicious: true,
      reason: `Average cycling speed (${avgSpeedKph.toFixed(1)} km/h) flagged for review.`,
    };
  }
  return { isSuspicious: false };
}

export interface ProjectedBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
  width: number;
  height: number;
  padding: number;
}

export function getTrackBounds(points: TrackPoint[]) {
  if (points.length === 0) {
    return { minLat: 0, maxLat: 1, minLng: 0, maxLng: 1 };
  }
  let minLat = points[0].lat;
  let maxLat = points[0].lat;
  let minLng = points[0].lng;
  let maxLng = points[0].lng;
  for (const p of points) {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lng < minLng) minLng = p.lng;
    if (p.lng > maxLng) maxLng = p.lng;
  }
  const latSpan = Math.max(maxLat - minLat, 0.002);
  const lngSpan = Math.max(maxLng - minLng, 0.002);
  return {
    minLat: minLat - latSpan * 0.06,
    maxLat: maxLat + latSpan * 0.06,
    minLng: minLng - lngSpan * 0.06,
    maxLng: maxLng + lngSpan * 0.06,
  };
}

export function projectTrackToSvg(
  points: TrackPoint[],
  width: number,
  height: number,
  padding = 18
): Array<{ x: number; y: number }> {
  if (points.length === 0) return [];
  const bounds = getTrackBounds(points);
  const latRange = Math.max(bounds.maxLat - bounds.minLat, 0.0001);
  const lngRange = Math.max(bounds.maxLng - bounds.minLng, 0.0001);
  const drawW = Math.max(10, width - padding * 2);
  const drawH = Math.max(10, height - padding * 2);

  const scale = Math.min(drawW / lngRange, drawH / latRange);
  const offsetX = padding + (drawW - lngRange * scale) / 2;
  const offsetY = padding + (drawH - latRange * scale) / 2;

  return points.map((p) => ({
    x: offsetX + (p.lng - bounds.minLng) * scale,
    y: height - (offsetY + (p.lat - bounds.minLat) * scale),
  }));
}

export function pointsToSvgPath(xy: Array<{ x: number; y: number }>): string {
  if (xy.length === 0) return '';
  if (xy.length === 1) return `M ${xy[0].x.toFixed(1)} ${xy[0].y.toFixed(1)}`;
  return xy
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
}

export function hydrateRealTrack(
  coords: Array<[number, number]>,
  baseElevation = 20,
  elevAmp = 35,
  startTime = Date.now() - 3600_000,
  durationSec = 2400,
  includeHr = false,
  baseHr = 148
): TrackPoint[] {
  if (coords.length === 0) return [];
  const cumDist: number[] = [0];
  for (let i = 1; i < coords.length; i++) {
    cumDist.push(
      cumDist[i - 1] + haversineMeters(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1])
    );
  }
  const totalDist = Math.max(1, cumDist[cumDist.length - 1]);

  return coords.map(([lat, lng], i) => {
    const t = cumDist[i] / totalDist;
    // Gentle realistic pacing wobble (±4%) so splits & best pace look natural
    const paceCurve = Math.sin(t * Math.PI * 2) * 0.012;
    const elev =
      baseElevation +
      Math.sin(t * Math.PI * 2 - 0.5) * elevAmp +
      Math.cos(t * Math.PI * 5) * (elevAmp * 0.16);
    const timestamp = startTime + Math.round(Math.max(0, Math.min(1, t + paceCurve)) * durationSec * 1000);
    return {
      lat,
      lng,
      elevation: Math.max(0, Math.round(elev * 10) / 10),
      timestamp,
      accuracy: 3.8,
      ...(includeHr
        ? { heartRate: Math.round(baseHr + Math.sin(t * Math.PI * 1.4) * 16 + Math.cos(t * 11) * 4) }
        : {}),
    };
  });
}

export function generateSyntheticLoopTrack(
  centerLat: number,
  centerLng: number,
  radiusKm: number,
  numPoints = 64,
  baseElevation = 80,
  elevAmp = 45,
  startTime = Date.now() - 3600_000,
  durationSec = 2400,
  includeHr = false,
  baseHr = 148
): TrackPoint[] {
  const latDegPerKm = 1 / 111;
  const lngDegPerKm = 1 / (111 * Math.cos((centerLat * Math.PI) / 180));
  const pts: TrackPoint[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const angle = t * Math.PI * 2;
    const wobble1 = Math.sin(angle * 3) * 0.22;
    const wobble2 = Math.cos(angle * 5) * 0.11;
    const r = radiusKm * (0.85 + wobble1 + wobble2);

    const lat = centerLat + Math.sin(angle) * r * latDegPerKm;
    const lng = centerLng + Math.cos(angle) * r * lngDegPerKm;
    const elevation =
      baseElevation +
      Math.sin(t * Math.PI * 2 - 0.6) * elevAmp +
      Math.cos(t * Math.PI * 6) * (elevAmp * 0.18);
    const timestamp = startTime + Math.round(t * durationSec * 1000);
    const speed = (2 * Math.PI * radiusKm * 1000) / Math.max(durationSec, 1);

    pts.push({
      lat,
      lng,
      elevation: Math.max(0, Math.round(elevation * 10) / 10),
      timestamp,
      speed: Number((speed * (0.92 + 0.16 * Math.sin(t * 11))).toFixed(2)),
      accuracy: 4.2,
      ...(includeHr
        ? { heartRate: Math.round(baseHr + Math.sin(t * Math.PI * 1.3) * 18 + Math.cos(t * 13) * 5) }
        : {}),
    });
  }
  return pts;
}
