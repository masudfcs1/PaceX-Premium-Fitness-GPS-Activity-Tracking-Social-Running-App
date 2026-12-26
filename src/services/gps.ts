import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { TrackPoint } from '@/types/models';
import { haversineMeters } from '@/utils/geo';

export interface GpsPermissionResult {
  foreground: boolean;
  background: boolean;
  canAskAgain: boolean;
  message?: string;
}

export interface GpsSubscription {
  remove: () => void;
}

function toTrackPoint(coords: {
  latitude: number;
  longitude: number;
  altitude?: number | null;
  speed?: number | null;
  accuracy?: number | null;
}, timestamp?: number): TrackPoint {
  const accuracy =
    coords.accuracy != null && Number.isFinite(coords.accuracy)
      ? Math.max(1, coords.accuracy)
      : 20;
  return {
    lat: coords.latitude,
    lng: coords.longitude,
    elevation: coords.altitude != null && Number.isFinite(coords.altitude) ? coords.altitude : 0,
    timestamp: timestamp || Date.now(),
    speed: coords.speed != null && Number.isFinite(coords.speed) && coords.speed >= 0 ? coords.speed : 0,
    accuracy,
  };
}

export async function checkLocationPermissions(): Promise<GpsPermissionResult> {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return {
        foreground: false,
        background: false,
        canAskAgain: false,
        message: 'Geolocation is not supported in this browser.',
      };
    }
    try {
      if ('permissions' in navigator && typeof navigator.permissions.query === 'function') {
        const status = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        return {
          foreground: status.state === 'granted',
          background: false,
          canAskAgain: status.state !== 'denied',
          message:
            status.state === 'denied'
              ? 'Location is blocked in your browser site settings.'
              : undefined,
        };
      }
    } catch {
      // Fallback below
    }
    return { foreground: false, background: false, canAskAgain: true };
  }

  try {
    const fg = await Location.getForegroundPermissionsAsync();
    let bgGranted = false;
    if (fg.granted) {
      try {
        const bg = await Location.getBackgroundPermissionsAsync();
        bgGranted = bg.granted;
      } catch {
        bgGranted = false;
      }
    }
    return {
      foreground: fg.granted,
      background: bgGranted,
      canAskAgain: fg.canAskAgain,
    };
  } catch (err) {
    return {
      foreground: false,
      background: false,
      canAskAgain: false,
      message: err instanceof Error ? err.message : 'Location unavailable on this device.',
    };
  }
}

export async function requestLocationPermissions(): Promise<GpsPermissionResult> {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return {
        foreground: false,
        background: false,
        canAskAgain: false,
        message: 'Geolocation is not supported in this browser.',
      };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        () => resolve({ foreground: true, background: false, canAskAgain: true }),
        (err) => {
          const denied = err.code === 1;
          resolve({
            foreground: false,
            background: false,
            canAskAgain: !denied,
            message: denied
              ? 'Location permission denied. Enable location in browser settings to track live GPS.'
              : err.message || 'Unable to acquire GPS signal.',
          });
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
      );
    });
  }

  try {
    const fg = await Location.requestForegroundPermissionsAsync();
    let bgGranted = false;
    if (fg.granted) {
      try {
        const bg = await Location.requestBackgroundPermissionsAsync();
        bgGranted = bg.granted;
      } catch {
        bgGranted = false;
      }
    }
    return {
      foreground: fg.granted,
      background: bgGranted,
      canAskAgain: fg.canAskAgain,
      message: fg.granted
        ? undefined
        : 'Location permission is required for live GPS route tracking.',
    };
  } catch (err) {
    return {
      foreground: false,
      background: false,
      canAskAgain: false,
      message: err instanceof Error ? err.message : 'Unable to request location permission.',
    };
  }
}

export async function getCurrentGpsPosition(): Promise<{
  point?: TrackPoint;
  error?: string;
}> {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return { error: 'Geolocation is unavailable in this browser.' };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ point: toTrackPoint(pos.coords, pos.timestamp) }),
        (err) => resolve({ error: err.message || 'Unable to determine your location.' }),
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 }
      );
    });
  }

  try {
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return { point: toTrackPoint(loc.coords, loc.timestamp) };
  } catch {
    try {
      const balanced = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return { point: toTrackPoint(balanced.coords, balanced.timestamp) };
    } catch {
      try {
        const last = await Location.getLastKnownPositionAsync();
        if (last) return { point: toTrackPoint(last.coords, last.timestamp) };
      } catch {
        // ignore
      }
      return { error: 'Unable to determine your current GPS position.' };
    }
  }
}

export function classifyGpsAccuracy(accuracyMeters?: number): {
  level: 'strong' | 'moderate' | 'weak' | 'none';
  label: string;
} {
  if (accuracyMeters == null || !Number.isFinite(accuracyMeters)) {
    return { level: 'none', label: 'Locating...' };
  }
  if (accuracyMeters <= 12) return { level: 'strong', label: 'GPS Strong' };
  if (accuracyMeters <= 35) return { level: 'moderate', label: 'GPS Fair' };
  return { level: 'weak', label: 'Approx. Signal' };
}

/**
 * Decides whether a new GPS reading should extend the recorded workout polyline.
 * Accepts the first fix unconditionally; filters only obvious sub-meter jitter or severe noise spikes.
 */
export function shouldAppendTrackPoint(
  prev: TrackPoint | undefined,
  next: TrackPoint
): { accept: boolean; segmentMeters: number } {
  if (!prev) return { accept: true, segmentMeters: 0 };
  const seg = haversineMeters(prev.lat, prev.lng, next.lat, next.lng);
  const acc = next.accuracy ?? 25;
  // Ignore wildly inaccurate jumps (> 180m error radius) when already tracking
  if (acc > 180 && seg > 150) {
    return { accept: false, segmentMeters: 0 };
  }
  // Ignore stationary sub-2m noise drift
  if (seg < 2) {
    return { accept: false, segmentMeters: 0 };
  }
  return { accept: true, segmentMeters: seg };
}

export async function startGpsWatcher(
  onPoint: (point: TrackPoint, accuracy: number) => void,
  onError: (message: string) => void
): Promise<GpsSubscription | null> {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      onError('Geolocation is not supported in this browser.');
      return null;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const pt = toTrackPoint(pos.coords, pos.timestamp);
        onPoint(pt, pt.accuracy ?? 20);
      },
      (err) => {
        onError(err.message || 'Unable to watch live GPS location.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
    return {
      remove: () => {
        navigator.geolocation.clearWatch(watchId);
      },
    };
  }

  try {
    const sub = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 1000,
        distanceInterval: 1,
      },
      (loc) => {
        const pt = toTrackPoint(loc.coords, loc.timestamp);
        onPoint(pt, pt.accuracy ?? 20);
      }
    );
    return sub;
  } catch {
    try {
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 1500,
          distanceInterval: 2,
        },
        (loc) => {
          const pt = toTrackPoint(loc.coords, loc.timestamp);
          onPoint(pt, pt.accuracy ?? 25);
        }
      );
      return sub;
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not start GPS tracking.');
      return null;
    }
  }
}
