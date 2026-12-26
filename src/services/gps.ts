import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { TrackPoint } from '@/types/models';

export interface GpsPermissionResult {
  foreground: boolean;
  background: boolean;
  canAskAgain: boolean;
  message?: string;
}

export async function checkLocationPermissions(): Promise<GpsPermissionResult> {
  try {
    const fg = await Location.getForegroundPermissionsAsync();
    let bgGranted = false;
    if (Platform.OS !== 'web' && fg.granted) {
      const bg = await Location.getBackgroundPermissionsAsync();
      bgGranted = bg.granted;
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
  try {
    const fg = await Location.requestForegroundPermissionsAsync();
    let bgGranted = false;
    if (Platform.OS !== 'web' && fg.granted) {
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

export function classifyGpsAccuracy(accuracyMeters?: number): {
  level: 'strong' | 'moderate' | 'weak' | 'none';
  label: string;
} {
  if (accuracyMeters == null || !Number.isFinite(accuracyMeters)) {
    return { level: 'none', label: 'No Signal' };
  }
  if (accuracyMeters <= 10) return { level: 'strong', label: 'GPS Strong' };
  if (accuracyMeters <= 25) return { level: 'moderate', label: 'GPS Fair' };
  return { level: 'weak', label: 'Low Accuracy' };
}

export async function startGpsWatcher(
  onPoint: (point: TrackPoint, accuracy: number) => void,
  onError: (message: string) => void
): Promise<Location.LocationSubscription | null> {
  try {
    const sub = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 1500,
        distanceInterval: 3,
      },
      (loc) => {
        const acc = loc.coords.accuracy ?? 99;
        onPoint(
          {
            lat: loc.coords.latitude,
            lng: loc.coords.longitude,
            elevation: loc.coords.altitude ?? 0,
            timestamp: loc.timestamp || Date.now(),
            speed: loc.coords.speed != null && loc.coords.speed >= 0 ? loc.coords.speed : 0,
            accuracy: acc,
          },
          acc
        );
      }
    );
    return sub;
  } catch (err) {
    onError(err instanceof Error ? err.message : 'Could not start GPS tracking.');
    return null;
  }
}
