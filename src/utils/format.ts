import { UnitSystem } from '@/types/models';

const KM_TO_MI = 0.621371;
const M_TO_FT = 3.28084;

export function formatDistance(meters: number, units: UnitSystem = 'metric', decimals = 2): string {
  if (units === 'imperial') {
    const miles = (meters / 1000) * KM_TO_MI;
    return `${miles.toFixed(decimals)} mi`;
  }
  return `${(meters / 1000).toFixed(decimals)} km`;
}

export function formatDistanceValue(meters: number, units: UnitSystem = 'metric', decimals = 2): string {
  if (units === 'imperial') {
    return ((meters / 1000) * KM_TO_MI).toFixed(decimals);
  }
  return (meters / 1000).toFixed(decimals);
}

export function distanceUnitLabel(units: UnitSystem = 'metric'): string {
  return units === 'imperial' ? 'mi' : 'km';
}

export function formatElevation(meters: number, units: UnitSystem = 'metric'): string {
  if (units === 'imperial') {
    return `${Math.round(meters * M_TO_FT)} ft`;
  }
  return `${Math.round(meters)} m`;
}

export function formatDuration(totalSeconds: number, compact = false): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;

  if (compact) {
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  if (h > 0) {
    return `${h}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function formatPace(secPerKm: number, units: UnitSystem = 'metric'): string {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) {
    return `--:--`;
  }
  const adjusted = units === 'imperial' ? secPerKm / KM_TO_MI : secPerKm;
  const mins = Math.floor(adjusted / 60);
  const secs = Math.round(adjusted % 60);
  const safeMins = secs === 60 ? mins + 1 : mins;
  const safeSecs = secs === 60 ? 0 : secs;
  return `${safeMins}:${String(safeSecs).padStart(2, '0')}`;
}

export function paceUnitLabel(units: UnitSystem = 'metric'): string {
  return units === 'imperial' ? '/mi' : '/km';
}

export function formatSpeed(metersPerSecond: number, units: UnitSystem = 'metric'): string {
  if (!Number.isFinite(metersPerSecond) || metersPerSecond <= 0) {
    return units === 'imperial' ? '0.0 mph' : '0.0 km/h';
  }
  const kph = metersPerSecond * 3.6;
  if (units === 'imperial') {
    return `${(kph * KM_TO_MI).toFixed(1)} mph`;
  }
  return `${kph.toFixed(1)} km/h`;
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatActivityDate(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatNumberCompact(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return String(num);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
