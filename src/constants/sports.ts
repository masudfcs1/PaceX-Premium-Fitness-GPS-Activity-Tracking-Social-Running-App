import { Ionicons } from '@expo/vector-icons';
import { SportType } from '@/types/models';

export interface SportMeta {
  id: SportType;
  label: string;
  shortLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  usesGps: boolean;
  defaultPaceLabel: string;
}

export const SPORTS: SportMeta[] = [
  { id: 'run', label: 'Outdoor Run', shortLabel: 'Run', icon: 'walk-outline', color: '#FF5A1F', usesGps: true, defaultPaceLabel: 'Pace' },
  { id: 'trail_run', label: 'Trail Run', shortLabel: 'Trail', icon: 'trail-sign-outline', color: '#F97316', usesGps: true, defaultPaceLabel: 'Pace' },
  { id: 'indoor_run', label: 'Indoor Run', shortLabel: 'Treadmill', icon: 'speedometer-outline', color: '#FB7185', usesGps: false, defaultPaceLabel: 'Pace' },
  { id: 'walk', label: 'Walk', shortLabel: 'Walk', icon: 'footsteps-outline', color: '#22C55E', usesGps: true, defaultPaceLabel: 'Pace' },
  { id: 'cycle', label: 'Road Cycle', shortLabel: 'Cycle', icon: 'bicycle-outline', color: '#38BDF8', usesGps: true, defaultPaceLabel: 'Speed' },
  { id: 'mtb', label: 'Mountain Bike', shortLabel: 'MTB', icon: 'bicycle', color: '#0EA5E9', usesGps: true, defaultPaceLabel: 'Speed' },
  { id: 'hike', label: 'Hike', shortLabel: 'Hike', icon: 'compass-outline', color: '#A3E635', usesGps: true, defaultPaceLabel: 'Pace' },
  { id: 'swim', label: 'Swim', shortLabel: 'Swim', icon: 'water-outline', color: '#06B6D4', usesGps: false, defaultPaceLabel: 'Pace' },
  { id: 'gym', label: 'Gym Training', shortLabel: 'Gym', icon: 'barbell-outline', color: '#A855F7', usesGps: false, defaultPaceLabel: 'Effort' },
  { id: 'other', label: 'Workout', shortLabel: 'Other', icon: 'flame-outline', color: '#94A3B8', usesGps: false, defaultPaceLabel: 'Time' },
];

export const SPORT_MAP: Record<SportType, SportMeta> = SPORTS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<SportType, SportMeta>
);

export function isSpeedSport(sport: SportType): boolean {
  return sport === 'cycle' || sport === 'mtb';
}
