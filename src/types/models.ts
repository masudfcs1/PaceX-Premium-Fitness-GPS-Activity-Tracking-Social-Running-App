export type SportType =
  | 'run'
  | 'trail_run'
  | 'indoor_run'
  | 'walk'
  | 'cycle'
  | 'mtb'
  | 'hike'
  | 'swim'
  | 'gym'
  | 'other';

export type UnitSystem = 'metric' | 'imperial';
export type Visibility = 'public' | 'followers' | 'private';
export type MapStyleType = 'standard' | 'terrain' | 'satellite';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'elite';
export type FitnessGoalType = 'endurance' | 'weight_loss' | 'speed' | 'strength' | 'consistency';

export interface TrackPoint {
  lat: number;
  lng: number;
  elevation: number; // meters
  timestamp: number; // epoch ms
  speed?: number; // m/s
  accuracy?: number; // meters
  heartRate?: number; // bpm
}

export interface ActivitySplit {
  index: number; // 1-based km or mi
  distanceMeters: number;
  durationSec: number;
  paceSecPerKm: number;
  elevationDiff: number;
  avgHeartRate?: number;
}

export interface ActivityComment {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatarColor: string;
  text: string;
  createdAt: number;
  parentId?: string;
  likes: string[];
}

export interface ActivityPhoto {
  id: string;
  uri: string;
  caption?: string;
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatarColor: string;
  userAvatarUri?: string;
  userVerified?: boolean;
  sport: SportType;
  title: string;
  description: string;
  startedAt: number;
  endedAt: number;
  durationSec: number; // elapsed
  movingTimeSec: number;
  distanceMeters: number;
  elevationGainMeters: number;
  calories: number;
  avgPaceSecPerKm: number;
  bestPaceSecPerKm: number;
  avgSpeedMps: number;
  maxSpeedMps: number;
  avgHeartRate?: number;
  maxHeartRate?: number;
  heartRateSource?: string;
  track: TrackPoint[];
  splits: ActivitySplit[];
  photos: ActivityPhoto[];
  taggedUserIds: string[];
  likes: string[]; // user IDs
  comments: ActivityComment[];
  visibility: Visibility;
  locationLabel: string;
  gpsRecorded: boolean;
  flaggedSuspicious?: boolean;
  suspiciousReason?: string;
  syncStatus: 'synced' | 'pending' | 'draft' | 'failed';
  createdAt: number;
  updatedAt: number;
  sourceRouteId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  email: string;
  bio: string;
  location: string;
  avatarColor: string;
  avatarUri?: string;
  coverUri?: string;
  dob: string;
  heightCm: number;
  weightKg: number;
  gender?: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  fitnessGoal: FitnessGoalType;
  preferredSports: SportType[];
  experienceLevel: ExperienceLevel;
  weeklyTargetKm: number;
  weeklyTargetHours: number;
  monthlyTargetKm: number;
  verified?: boolean;
  isPrivateAccount: boolean;
  followers: string[];
  following: string[];
  blockedUserIds: string[];
  emailVerified: boolean;
  createdAt: number;
  isPro: boolean;
}

export interface AthleteSummary {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  location: string;
  bio: string;
  sports: SportType[];
  verified?: boolean;
  isFollowing: boolean;
  followersCount: number;
  followingCount: number;
  totalActivities: number;
  totalDistanceKm: number;
  weeklyDistanceKm: number;
  best5kSec: number;
  best10kSec: number;
  bestHalfSec: number;
  streakDays: number;
  clubIds: string[];
  city: string;
  country: string;
  isPrivate?: boolean;
}

export interface RouteItem {
  id: string;
  name: string;
  location: string;
  sport: SportType;
  distanceMeters: number;
  elevationGainMeters: number;
  estimatedTimeSec: number;
  difficulty: 'easy' | 'moderate' | 'hard' | 'expert';
  surface: 'paved' | 'trail' | 'gravel' | 'mixed';
  rating: number;
  reviewCount: number;
  popularity: number;
  creatorName: string;
  creatorHandle: string;
  description: string;
  track: TrackPoint[];
  imageKey: 'mountain' | 'coastal' | 'city';
  isSaved: boolean;
  isFeatured?: boolean;
  tags: string[];
}

export interface ClubEvent {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  distanceKm: number;
  sport: SportType;
  rsvpUserIds: string[];
}

export interface ClubPost {
  id: string;
  authorName: string;
  authorHandle: string;
  authorColor: string;
  role: 'admin' | 'member';
  text: string;
  isAnnouncement?: boolean;
  createdAt: number;
  likes: number;
}

export interface Club {
  id: string;
  name: string;
  location: string;
  sport: SportType;
  description: string;
  isPrivate: boolean;
  accentColor: string;
  membersCount: number;
  weeklyDistanceKm: number;
  isJoined: boolean;
  isAdmin?: boolean;
  events: ClubEvent[];
  posts: ClubPost[];
  leaderboard: Array<{ name: string; handle: string; distanceKm: number; color: string }>;
}

export interface Challenge {
  id: string;
  title: string;
  subtitle: string;
  category: 'daily' | 'weekly' | 'monthly' | 'distance' | 'running' | 'cycling' | 'elevation' | 'consistency';
  sport: SportType | 'all';
  targetValue: number;
  unit: 'km' | 'm' | 'activities' | 'days' | 'hours';
  progressValue: number;
  participantsCount: number;
  daysRemaining: number;
  rewardLabel: string;
  badgeColor: string;
  isJoined: boolean;
  isCompleted: boolean;
  leaderboard: Array<{ name: string; handle: string; value: number; color: string }>;
}

export interface Segment {
  id: string;
  name: string;
  location: string;
  sport: 'run' | 'cycle';
  distanceMeters: number;
  avgGradePercent: number;
  elevationGainMeters: number;
  komName: string;
  komTimeSec: number;
  myBestSec?: number;
  attempts: number;
  track: TrackPoint[];
  efforts: Array<{
    rank: number;
    name: string;
    handle: string;
    timeSec: number;
    dateLabel: string;
    avgSpeedKph: number;
    verified: boolean;
  }>;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'distance' | 'milestone' | 'streak' | 'speed' | 'elevation';
  target: number;
  current: number;
  unit: string;
  color: string;
  icon: string;
  unlockedAt?: number;
}

export interface TrainingSession {
  id: string;
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dateIso: string;
  title: string;
  sport: SportType | 'rest';
  plannedDistanceKm?: number;
  plannedDurationMin?: number;
  intensity: 'rest' | 'easy' | 'tempo' | 'interval' | 'long';
  completed: boolean;
  notes: string;
}

export interface NotificationItem {
  id: string;
  type:
    | 'follow'
    | 'like'
    | 'comment'
    | 'mention'
    | 'challenge'
    | 'club'
    | 'event'
    | 'pr'
    | 'weekly_summary';
  title: string;
  body: string;
  actorName: string;
  actorColor: string;
  createdAt: number;
  read: boolean;
  targetRoute?: string;
}

export interface MessageItem {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  isGroup: boolean;
  avatarColor: string;
  participantHandle?: string;
  memberCount?: number;
  unreadCount: number;
  messages: MessageItem[];
}

export interface WearableDevice {
  id: string;
  name: string;
  brand: 'apple_health' | 'health_connect' | 'apple_watch' | 'garmin' | 'ble_hr';
  description: string;
  connected: boolean;
  lastSyncedAt?: number;
  batteryPercent?: number;
  capabilities: string[];
}

export interface SyncQueueItem {
  id: string;
  entityType: 'activity' | 'profile' | 'comment' | 'route_save';
  entityId: string;
  action: 'create' | 'update' | 'delete';
  attempts: number;
  lastError?: string;
  createdAt: number;
}

export interface PrivacyZone {
  id: string;
  label: string;
  radiusMeters: number;
  enabled: boolean;
}

export interface AppSettings {
  theme: 'system' | 'dark' | 'light';
  units: UnitSystem;
  language: 'English' | 'Español' | 'Français' | 'Deutsch' | '日本語';
  defaultVisibility: Visibility;
  hideStartEndLocation: boolean;
  autoPause: boolean;
  voiceAnnouncements: boolean;
  audioPaceIntervalKm: number;
  keepScreenAwake: boolean;
  mapStyle: MapStyleType;
  offlineModeSimulated: boolean;
  notifications: {
    likes: boolean;
    comments: boolean;
    followers: boolean;
    challenges: boolean;
    clubs: boolean;
    weeklySummary: boolean;
  };
  privacyZones: PrivacyZone[];
  permissions: {
    locationGranted: boolean;
    backgroundLocationGranted: boolean;
    notificationsGranted: boolean;
  };
}

export interface SubscriptionState {
  tier: 'free' | 'pro';
  planId: 'free' | 'pro_monthly' | 'pro_annual';
  isTrial: boolean;
  renewsAt?: number;
  purchasedAt?: number;
}

export interface RecordingDraft {
  sport: SportType;
  startedAt: number;
  elapsedSec: number;
  movingTimeSec: number;
  distanceMeters: number;
  elevationGainMeters: number;
  calories: number;
  maxSpeedMps: number;
  track: TrackPoint[];
  paused: boolean;
  sourceRouteId?: string;
}
