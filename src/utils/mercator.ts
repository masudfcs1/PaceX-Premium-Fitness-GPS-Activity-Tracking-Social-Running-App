import { MapStyleType, TrackPoint } from '@/types/models';

export const TILE_SIZE = 256;
export const DEFAULT_CENTER = { lat: 37.8012, lng: -122.418 };

export function worldSize(zoom: number): number {
  return TILE_SIZE * Math.pow(2, zoom);
}

export function latLngToWorldPx(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
  const size = worldSize(zoom);
  const x = ((lng + 180) / 360) * size;
  const sinLat = Math.sin((clampedLat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * size;
  return { x, y };
}

export function getTrackCenter(points: TrackPoint[]): { lat: number; lng: number } {
  if (points.length === 0) return DEFAULT_CENTER;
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
  return {
    lat: (minLat + maxLat) / 2,
    lng: (minLng + maxLng) / 2,
  };
}

export function computeFitZoom(
  points: TrackPoint[],
  viewW: number,
  viewH: number,
  padding = 36,
  minZoom = 10,
  maxZoom = 16
): number {
  if (points.length < 2 || viewW <= 0 || viewH <= 0) return 13;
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

  const availW = Math.max(40, viewW - padding * 2);
  const availH = Math.max(40, viewH - padding * 2);

  for (let z = maxZoom; z >= minZoom; z--) {
    const nw = latLngToWorldPx(maxLat, minLng, z);
    const se = latLngToWorldPx(minLat, maxLng, z);
    const spanW = Math.abs(se.x - nw.x);
    const spanH = Math.abs(se.y - nw.y);
    if (spanW <= availW && spanH <= availH) {
      return z;
    }
  }
  return minZoom;
}

const SUBDOMAINS = ['a', 'b', 'c'];

export function getTileUrl(
  mapStyle: MapStyleType,
  isDark: boolean,
  z: number,
  x: number,
  y: number
): string {
  const s = SUBDOMAINS[Math.abs(x + y) % SUBDOMAINS.length];
  if (mapStyle === 'satellite') {
    // Esri World Imagery (free, no API key, real aerial satellite imagery)
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }
  if (mapStyle === 'terrain') {
    // OpenTopoMap (real open-source topographic relief hillshading, contours & trails)
    return `https://${s}.tile.opentopomap.org/${z}/${x}/${y}.png`;
  }
  // Standard: Esri Dark Gray Canvas (dark mode) / Esri World Topo Map (light mode)
  // Zero API key, zero watermarks, ultra-clean Strava-grade street clarity
  if (isDark) {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${z}/${y}/${x}`;
  }
  return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${z}/${y}/${x}`;
}

export function getOverlayTileUrl(
  mapStyle: MapStyleType,
  isDark: boolean,
  z: number,
  x: number,
  y: number
): string | null {
  if (mapStyle === 'standard' && isDark) {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/${z}/${y}/${x}`;
  }
  return null;
}

export function getAttribution(mapStyle: MapStyleType): string {
  if (mapStyle === 'satellite') return '© Esri World Imagery';
  if (mapStyle === 'terrain') return '© OpenTopoMap · OSM';
  return '© Esri · OpenStreetMap';
}

export interface TileDescriptor {
  key: string;
  url: string;
  overlayUrl?: string | null;
  left: number;
  top: number;
}

export function buildVisibleTiles(
  centerLat: number,
  centerLng: number,
  zoom: number,
  viewW: number,
  viewH: number,
  panX: number,
  panY: number,
  mapStyle: MapStyleType,
  isDark: boolean
): {
  tiles: TileDescriptor[];
  originX: number;
  originY: number;
} {
  const centerWorld = latLngToWorldPx(centerLat, centerLng, zoom);
  const effectiveCenterX = centerWorld.x - panX;
  const effectiveCenterY = centerWorld.y - panY;
  const originX = effectiveCenterX - viewW / 2;
  const originY = effectiveCenterY - viewH / 2;

  const maxIdx = Math.pow(2, zoom);
  const minTX = Math.floor(originX / TILE_SIZE);
  const maxTX = Math.floor((originX + viewW) / TILE_SIZE);
  const minTY = Math.max(0, Math.floor(originY / TILE_SIZE));
  const maxTY = Math.min(maxIdx - 1, Math.floor((originY + viewH) / TILE_SIZE));

  const tiles: TileDescriptor[] = [];
  for (let ty = minTY; ty <= maxTY; ty++) {
    for (let tx = minTX; tx <= maxTX; tx++) {
      const wrappedX = ((tx % maxIdx) + maxIdx) % maxIdx;
      tiles.push({
        key: `${mapStyle}-${isDark ? 'd' : 'l'}-${zoom}-${tx}-${ty}`,
        url: getTileUrl(mapStyle, isDark, zoom, wrappedX, ty),
        overlayUrl: getOverlayTileUrl(mapStyle, isDark, zoom, wrappedX, ty),
        left: tx * TILE_SIZE - originX,
        top: ty * TILE_SIZE - originY,
      });
    }
  }
  return { tiles, originX, originY };
}
