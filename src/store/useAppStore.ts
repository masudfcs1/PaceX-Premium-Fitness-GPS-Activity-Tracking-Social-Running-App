import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { asyncStateStorage } from '@/services/storage';
import {
  DEFAULT_USER_ID,
  SEED_ACTIVITIES,
  SEED_ATHLETES,
  SEED_CHALLENGES,
  SEED_CLUBS,
  SEED_CONVERSATIONS,
  SEED_DEVICES,
  SEED_NOTIFICATIONS,
  SEED_ROUTES,
  SEED_SEGMENTS,
  SEED_TRAINING,
  SEED_USER,
} from '@/constants/mockSeed';
import {
  Activity,
  ActivityComment,
  AppSettings,
  AthleteSummary,
  Challenge,
  Club,
  Conversation,
  NotificationItem,
  RecordingDraft,
  RouteItem,
  Segment,
  SportType,
  SubscriptionState,
  SyncQueueItem,
  TrainingSession,
  UserProfile,
  WearableDevice,
} from '@/types/models';
import { validateActivityAntiCheat } from '@/utils/geo';

interface AppState {
  hasHydrated: boolean;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: UserProfile;
  activities: Activity[];
  savedActivityIds: string[];
  athletes: AthleteSummary[];
  routes: RouteItem[];
  clubs: Club[];
  challenges: Challenge[];
  segments: Segment[];
  trainingSessions: TrainingSession[];
  notifications: NotificationItem[];
  conversations: Conversation[];
  devices: WearableDevice[];
  settings: AppSettings;
  subscription: SubscriptionState;
  syncQueue: SyncQueueItem[];
  recordingDraft: RecordingDraft | null;
  activeFollowRouteId: string | null;
  toastMessage: { id: string; text: string; tone?: 'info' | 'success' | 'warning' | 'danger' } | null;

  // Actions
  setHydrated: (val: boolean) => void;
  showToast: (text: string, tone?: 'info' | 'success' | 'warning' | 'danger') => void;
  clearToast: () => void;

  // Auth & Onboarding
  loginLocal: (email: string) => void;
  registerLocal: (payload: { name: string; handle: string; email: string }) => void;
  completeOnboarding: (updates: Partial<UserProfile>) => void;
  logout: () => void;
  deleteAccountReset: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;

  // Activities
  addActivity: (activity: Omit<Activity, 'syncStatus' | 'createdAt' | 'updatedAt' | 'flaggedSuspicious' | 'suspiciousReason'>) => Activity;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  toggleLikeActivity: (id: string) => void;
  toggleSaveActivity: (id: string) => void;
  addComment: (activityId: string, text: string, parentId?: string) => void;

  // Recording
  setRecordingDraft: (draft: RecordingDraft | null) => void;
  setActiveFollowRouteId: (routeId: string | null) => void;

  // Social
  toggleFollowAthlete: (athleteId: string) => void;
  toggleBlockAthlete: (athleteId: string) => void;
  sendMessage: (conversationId: string, text: string) => void;
  startConversation: (athlete: AthleteSummary) => string;

  // Routes
  toggleSaveRoute: (routeId: string) => void;

  // Clubs
  toggleJoinClub: (clubId: string) => void;
  toggleRsvpEvent: (clubId: string, eventId: string) => void;
  addClubPost: (clubId: string, text: string, isAnnouncement?: boolean) => void;
  createClub: (payload: { name: string; location: string; sport: SportType; description: string; isPrivate: boolean }) => string;

  // Challenges
  toggleJoinChallenge: (challengeId: string) => void;

  // Training
  toggleTrainingSessionComplete: (sessionId: string) => void;
  addTrainingSession: (session: Omit<TrainingSession, 'id'>) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Devices
  toggleDeviceConnection: (deviceId: string) => void;

  // Settings & Subscription
  updateSettings: (updates: Partial<AppSettings>) => void;
  updateNotificationPrefs: (updates: Partial<AppSettings['notifications']>) => void;
  updatePermissions: (updates: Partial<AppSettings['permissions']>) => void;
  addPrivacyZone: (label: string, radiusMeters: number) => void;
  togglePrivacyZone: (id: string) => void;
  upgradeSubscription: (planId: 'pro_monthly' | 'pro_annual', isTrial?: boolean) => void;
  cancelSubscription: () => void;

  // Sync queue
  processSyncQueue: () => void;
  clearDemoToFresh: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  units: 'metric',
  language: 'English',
  defaultVisibility: 'public',
  hideStartEndLocation: true,
  autoPause: true,
  voiceAnnouncements: false,
  audioPaceIntervalKm: 1,
  keepScreenAwake: true,
  mapStyle: 'standard',
  offlineModeSimulated: false,
  notifications: {
    likes: true,
    comments: true,
    followers: true,
    challenges: true,
    clubs: true,
    weeklySummary: true,
  },
  privacyZones: [
    { id: 'pz_home', label: 'Home Zone', radiusMeters: 250, enabled: true },
  ],
  permissions: {
    locationGranted: false,
    backgroundLocationGranted: false,
    notificationsGranted: false,
  },
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      isAuthenticated: true, // Ready to explore immediately with Sign Out / Auth flows fully accessible!
      hasCompletedOnboarding: true,
      user: SEED_USER,
      activities: SEED_ACTIVITIES,
      savedActivityIds: ['act_2'],
      athletes: SEED_ATHLETES,
      routes: SEED_ROUTES,
      clubs: SEED_CLUBS,
      challenges: SEED_CHALLENGES,
      segments: SEED_SEGMENTS,
      trainingSessions: SEED_TRAINING,
      notifications: SEED_NOTIFICATIONS,
      conversations: SEED_CONVERSATIONS,
      devices: SEED_DEVICES,
      settings: DEFAULT_SETTINGS,
      subscription: {
        tier: 'free',
        planId: 'free',
        isTrial: false,
      },
      syncQueue: [],
      recordingDraft: null,
      activeFollowRouteId: null,
      toastMessage: null,

      setHydrated: (val) => set({ hasHydrated: val }),
      showToast: (text, tone = 'info') =>
        set({ toastMessage: { id: `${Date.now()}-${Math.random()}`, text, tone } }),
      clearToast: () => set({ toastMessage: null }),

      loginLocal: (email) =>
        set((state) => ({
          isAuthenticated: true,
          user: { ...state.user, email: email.trim() || state.user.email },
          toastMessage: { id: String(Date.now()), text: 'Signed in locally', tone: 'success' },
        })),

      registerLocal: ({ name, handle, email }) =>
        set({
          isAuthenticated: true,
          hasCompletedOnboarding: false,
          user: {
            ...SEED_USER,
            id: DEFAULT_USER_ID,
            name,
            handle: handle.toLowerCase(),
            email,
            createdAt: Date.now(),
            emailVerified: false,
          },
        }),

      completeOnboarding: (updates) =>
        set((state) => ({
          hasCompletedOnboarding: true,
          isAuthenticated: true,
          user: { ...state.user, ...updates },
          toastMessage: { id: String(Date.now()), text: 'Welcome to PaceX!', tone: 'success' },
        })),

      logout: () => set({ isAuthenticated: false }),

      deleteAccountReset: () =>
        set({
          isAuthenticated: false,
          hasCompletedOnboarding: false,
          user: SEED_USER,
          activities: SEED_ACTIVITIES,
          savedActivityIds: [],
          athletes: SEED_ATHLETES,
          routes: SEED_ROUTES,
          clubs: SEED_CLUBS,
          challenges: SEED_CHALLENGES,
          trainingSessions: SEED_TRAINING,
          notifications: SEED_NOTIFICATIONS,
          conversations: SEED_CONVERSATIONS,
          devices: SEED_DEVICES,
          settings: DEFAULT_SETTINGS,
          subscription: { tier: 'free', planId: 'free', isTrial: false },
          syncQueue: [],
          recordingDraft: null,
        }),

      updateProfile: (updates) =>
        set((state) => ({
          user: { ...state.user, ...updates },
          syncQueue: state.settings.offlineModeSimulated
            ? [
                ...state.syncQueue,
                {
                  id: `sq_${Date.now()}`,
                  entityType: 'profile',
                  entityId: state.user.id,
                  action: 'update',
                  attempts: 0,
                  createdAt: Date.now(),
                },
              ]
            : state.syncQueue,
        })),

      addActivity: (payload) => {
        const now = Date.now();
        const state = get();
        const check = validateActivityAntiCheat(
          payload.sport,
          payload.distanceMeters,
          payload.movingTimeSec,
          payload.maxSpeedMps
        );
        const isOffline = state.settings.offlineModeSimulated;
        const created: Activity = {
          ...payload,
          flaggedSuspicious: check.isSuspicious,
          suspiciousReason: check.reason,
          syncStatus: isOffline ? 'pending' : 'synced',
          createdAt: now,
          updatedAt: now,
        };

        // Update matching challenge progress automatically
        const kmAdded = payload.distanceMeters / 1000;
        const updatedChallenges = state.challenges.map((ch) => {
          if (!ch.isJoined) return ch;
          const sportMatch =
            ch.sport === 'all' ||
            ch.sport === payload.sport ||
            (ch.sport === 'run' && ['trail_run', 'indoor_run'].includes(payload.sport)) ||
            (ch.sport === 'cycle' && payload.sport === 'mtb');
          if (!sportMatch) return ch;
          let delta = 0;
          if (ch.unit === 'km') delta = kmAdded;
          else if (ch.unit === 'm') delta = payload.elevationGainMeters;
          else if (ch.unit === 'activities' || ch.unit === 'days') delta = 1;
          else if (ch.unit === 'hours') delta = payload.movingTimeSec / 3600;
          const next = Number((ch.progressValue + delta).toFixed(1));
          return {
            ...ch,
            progressValue: Math.min(ch.targetValue, next),
            isCompleted: next >= ch.targetValue,
          };
        });

        set({
          activities: [created, ...state.activities],
          challenges: updatedChallenges,
          recordingDraft: null,
          activeFollowRouteId: null,
          syncQueue: isOffline
            ? [
                ...state.syncQueue,
                {
                  id: `sq_${now}`,
                  entityType: 'activity',
                  entityId: created.id,
                  action: 'create',
                  attempts: 0,
                  createdAt: now,
                },
              ]
            : state.syncQueue,
          toastMessage: {
            id: String(now),
            text: isOffline
              ? 'Saved offline — queued to sync'
              : check.isSuspicious
                ? 'Saved (flagged for pace verification)'
                : 'Activity saved locally!',
            tone: isOffline ? 'warning' : 'success',
          },
        });
        return created;
      },

      updateActivity: (id, updates) =>
        set((state) => ({
          activities: state.activities.map((a) =>
            a.id === id ? { ...a, ...updates, updatedAt: Date.now() } : a
          ),
        })),

      deleteActivity: (id) =>
        set((state) => ({
          activities: state.activities.filter((a) => a.id !== id),
          savedActivityIds: state.savedActivityIds.filter((sid) => sid !== id),
          toastMessage: { id: String(Date.now()), text: 'Activity deleted', tone: 'info' },
        })),

      toggleLikeActivity: (id) =>
        set((state) => {
          const uid = state.user.id;
          return {
            activities: state.activities.map((a) => {
              if (a.id !== id) return a;
              const liked = a.likes.includes(uid);
              return {
                ...a,
                likes: liked ? a.likes.filter((u) => u !== uid) : [...a.likes, uid],
              };
            }),
          };
        }),

      toggleSaveActivity: (id) =>
        set((state) => {
          const exists = state.savedActivityIds.includes(id);
          return {
            savedActivityIds: exists
              ? state.savedActivityIds.filter((sid) => sid !== id)
              : [...state.savedActivityIds, id],
            toastMessage: {
              id: String(Date.now()),
              text: exists ? 'Removed from saved' : 'Saved activity',
              tone: 'success',
            },
          };
        }),

      addComment: (activityId, text, parentId) =>
        set((state) => {
          const clean = text.trim();
          if (!clean) return state;
          const comment: ActivityComment = {
            id: `cm_${Date.now()}`,
            userId: state.user.id,
            userName: state.user.name,
            userHandle: state.user.handle,
            userAvatarColor: state.user.avatarColor,
            text: clean,
            createdAt: Date.now(),
            parentId,
            likes: [],
          };
          return {
            activities: state.activities.map((a) =>
              a.id === activityId ? { ...a, comments: [...a.comments, comment] } : a
            ),
          };
        }),

      setRecordingDraft: (draft) => set({ recordingDraft: draft }),
      setActiveFollowRouteId: (routeId) => set({ activeFollowRouteId: routeId }),

      toggleFollowAthlete: (athleteId) =>
        set((state) => {
          const target = state.athletes.find((a) => a.id === athleteId);
          if (!target) return state;
          const nextFollowing = !target.isFollowing;
          return {
            athletes: state.athletes.map((a) =>
              a.id === athleteId
                ? {
                    ...a,
                    isFollowing: nextFollowing,
                    followersCount: a.followersCount + (nextFollowing ? 1 : -1),
                  }
                : a
            ),
            user: {
              ...state.user,
              following: nextFollowing
                ? [...new Set([...state.user.following, athleteId])]
                : state.user.following.filter((id) => id !== athleteId),
            },
            toastMessage: {
              id: String(Date.now()),
              text: nextFollowing ? `Following ${target.name}` : `Unfollowed ${target.name}`,
              tone: 'info',
            },
          };
        }),

      toggleBlockAthlete: (athleteId) =>
        set((state) => {
          const blocked = state.user.blockedUserIds.includes(athleteId);
          return {
            user: {
              ...state.user,
              blockedUserIds: blocked
                ? state.user.blockedUserIds.filter((id) => id !== athleteId)
                : [...state.user.blockedUserIds, athleteId],
            },
            toastMessage: {
              id: String(Date.now()),
              text: blocked ? 'User unblocked' : 'User blocked',
              tone: 'warning',
            },
          };
        }),

      sendMessage: (conversationId, text) =>
        set((state) => {
          const clean = text.trim();
          if (!clean) return state;
          return {
            conversations: state.conversations.map((c) =>
              c.id === conversationId
                ? {
                    ...c,
                    unreadCount: 0,
                    messages: [
                      ...c.messages,
                      {
                        id: `msg_${Date.now()}`,
                        senderId: state.user.id,
                        senderName: state.user.name,
                        text: clean,
                        createdAt: Date.now(),
                      },
                    ],
                  }
                : c
            ),
          };
        }),

      startConversation: (athlete) => {
        const existing = get().conversations.find(
          (c) => !c.isGroup && c.participantHandle === athlete.handle
        );
        if (existing) return existing.id;
        const id = `conv_${Date.now()}`;
        set((state) => ({
          conversations: [
            {
              id,
              title: athlete.name,
              isGroup: false,
              avatarColor: athlete.avatarColor,
              participantHandle: athlete.handle,
              unreadCount: 0,
              messages: [],
            },
            ...state.conversations,
          ],
        }));
        return id;
      },

      toggleSaveRoute: (routeId) =>
        set((state) => {
          const rt = state.routes.find((r) => r.id === routeId);
          return {
            routes: state.routes.map((r) =>
              r.id === routeId ? { ...r, isSaved: !r.isSaved } : r
            ),
            toastMessage: rt
              ? {
                  id: String(Date.now()),
                  text: rt.isSaved ? 'Route removed from saved' : 'Route saved offline',
                  tone: 'success',
                }
              : state.toastMessage,
          };
        }),

      toggleJoinClub: (clubId) =>
        set((state) => ({
          clubs: state.clubs.map((cl) =>
            cl.id === clubId
              ? {
                  ...cl,
                  isJoined: !cl.isJoined,
                  membersCount: cl.membersCount + (cl.isJoined ? -1 : 1),
                }
              : cl
          ),
        })),

      toggleRsvpEvent: (clubId, eventId) =>
        set((state) => {
          const uid = state.user.id;
          return {
            clubs: state.clubs.map((cl) =>
              cl.id === clubId
                ? {
                    ...cl,
                    events: cl.events.map((ev) => {
                      if (ev.id !== eventId) return ev;
                      const going = ev.rsvpUserIds.includes(uid);
                      return {
                        ...ev,
                        rsvpUserIds: going
                          ? ev.rsvpUserIds.filter((x) => x !== uid)
                          : [...ev.rsvpUserIds, uid],
                      };
                    }),
                  }
                : cl
            ),
          };
        }),

      addClubPost: (clubId, text, isAnnouncement = false) =>
        set((state) => {
          const clean = text.trim();
          if (!clean) return state;
          return {
            clubs: state.clubs.map((cl) =>
              cl.id === clubId
                ? {
                    ...cl,
                    posts: [
                      {
                        id: `cp_${Date.now()}`,
                        authorName: state.user.name,
                        authorHandle: state.user.handle,
                        authorColor: state.user.avatarColor,
                        role: cl.isAdmin ? 'admin' : 'member',
                        text: clean,
                        isAnnouncement,
                        createdAt: Date.now(),
                        likes: 0,
                      },
                      ...cl.posts,
                    ],
                  }
                : cl
            ),
          };
        }),

      createClub: ({ name, location, sport, description, isPrivate }) => {
        const id = `club_${Date.now()}`;
        const state = get();
        const newClub: Club = {
          id,
          name,
          location,
          sport,
          description,
          isPrivate,
          accentColor: '#FF5A1F',
          membersCount: 1,
          weeklyDistanceKm: 0,
          isJoined: true,
          isAdmin: true,
          events: [],
          posts: [
            {
              id: `cp_${Date.now()}`,
              authorName: state.user.name,
              authorHandle: state.user.handle,
              authorColor: state.user.avatarColor,
              role: 'admin',
              isAnnouncement: true,
              text: `Welcome to ${name}! Share your first activity and invite your training partners.`,
              createdAt: Date.now(),
              likes: 1,
            },
          ],
          leaderboard: [
            {
              name: state.user.name,
              handle: state.user.handle,
              distanceKm: 0,
              color: state.user.avatarColor,
            },
          ],
        };
        set({
          clubs: [newClub, ...state.clubs],
          toastMessage: { id: String(Date.now()), text: `${name} created!`, tone: 'success' },
        });
        return id;
      },

      toggleJoinChallenge: (challengeId) =>
        set((state) => ({
          challenges: state.challenges.map((ch) =>
            ch.id === challengeId
              ? {
                  ...ch,
                  isJoined: !ch.isJoined,
                  participantsCount: ch.participantsCount + (ch.isJoined ? -1 : 1),
                }
              : ch
          ),
        })),

      toggleTrainingSessionComplete: (sessionId) =>
        set((state) => ({
          trainingSessions: state.trainingSessions.map((t) =>
            t.id === sessionId ? { ...t, completed: !t.completed } : t
          ),
        })),

      addTrainingSession: (session) =>
        set((state) => ({
          trainingSessions: [
            ...state.trainingSessions,
            { ...session, id: `tr_${Date.now()}` },
          ],
          toastMessage: { id: String(Date.now()), text: 'Workout scheduled', tone: 'success' },
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      toggleDeviceConnection: (deviceId) =>
        set((state) => ({
          devices: state.devices.map((d) =>
            d.id === deviceId
              ? {
                  ...d,
                  connected: !d.connected,
                  lastSyncedAt: !d.connected ? Date.now() : d.lastSyncedAt,
                }
              : d
          ),
          toastMessage: {
            id: String(Date.now()),
            text: 'Wearable link status updated (local preview)',
            tone: 'info',
          },
        })),

      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),

      updateNotificationPrefs: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            notifications: { ...state.settings.notifications, ...updates },
          },
        })),

      updatePermissions: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            permissions: { ...state.settings.permissions, ...updates },
          },
        })),

      addPrivacyZone: (label, radiusMeters) =>
        set((state) => ({
          settings: {
            ...state.settings,
            privacyZones: [
              ...state.settings.privacyZones,
              { id: `pz_${Date.now()}`, label, radiusMeters, enabled: true },
            ],
          },
        })),

      togglePrivacyZone: (id) =>
        set((state) => ({
          settings: {
            ...state.settings,
            privacyZones: state.settings.privacyZones.map((pz) =>
              pz.id === id ? { ...pz, enabled: !pz.enabled } : pz
            ),
          },
        })),

      upgradeSubscription: (planId, isTrial = false) => {
        const now = Date.now();
        const durationDays = isTrial ? 14 : planId === 'pro_annual' ? 365 : 30;
        set((state) => ({
          subscription: {
            tier: 'pro',
            planId,
            isTrial,
            purchasedAt: now,
            renewsAt: now + durationDays * 86400_000,
          },
          user: { ...state.user, isPro: true },
          toastMessage: {
            id: String(now),
            text: isTrial ? '14-day PaceX Pro trial activated!' : 'PaceX Pro unlocked!',
            tone: 'success',
          },
        }));
      },

      cancelSubscription: () =>
        set((state) => ({
          subscription: { tier: 'free', planId: 'free', isTrial: false },
          user: { ...state.user, isPro: false },
          toastMessage: { id: String(Date.now()), text: 'Reverted to Free plan', tone: 'info' },
        })),

      processSyncQueue: () =>
        set((state) => {
          if (state.settings.offlineModeSimulated || state.syncQueue.length === 0) {
            return state;
          }
          const syncedActivityIds = new Set(
            state.syncQueue.filter((q) => q.entityType === 'activity').map((q) => q.entityId)
          );
          return {
            syncQueue: [],
            activities: state.activities.map((a) =>
              syncedActivityIds.has(a.id) ? { ...a, syncStatus: 'synced' } : a
            ),
            toastMessage: {
              id: String(Date.now()),
              text: 'All offline items synced!',
              tone: 'success',
            },
          };
        }),

      clearDemoToFresh: () =>
        set((state) => ({
          activities: state.activities.filter((a) => a.userId !== state.user.id),
          toastMessage: { id: String(Date.now()), text: 'Cleared your recorded history', tone: 'info' },
        })),
    }),
    {
      name: 'pacex-local-store-v1',
      storage: createJSONStorage(() => asyncStateStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        user: state.user,
        activities: state.activities,
        savedActivityIds: state.savedActivityIds,
        athletes: state.athletes,
        routes: state.routes,
        clubs: state.clubs,
        challenges: state.challenges,
        trainingSessions: state.trainingSessions,
        notifications: state.notifications,
        conversations: state.conversations,
        devices: state.devices,
        settings: state.settings,
        subscription: state.subscription,
        syncQueue: state.syncQueue,
        recordingDraft: state.recordingDraft,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
