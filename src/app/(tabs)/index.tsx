import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { PaceXWordmark } from '@/components/animations/PaceXLogo';
import { FadeInSlide, ScalePressable } from '@/components/animations/Motion';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  SectionHeader,
  SkeletonBlock,
} from '@/components/ui/Primitives';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { ActivityFeedCard } from '@/components/feed/ActivityFeedCard';
import { RouteMiniMap } from '@/components/maps/InteractiveRouteMap';
import {
  distanceUnitLabel,
  formatDistance,
  formatDistanceValue,
  formatDuration,
  formatElevation,
} from '@/utils/format';
import { radius, spacing, typography } from '@/theme/tokens';

type FeedFilter = 'all' | 'following' | 'run' | 'cycle' | 'saved';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const user = useAppStore((s) => s.user);
  const activities = useAppStore((s) => s.activities);
  const savedIds = useAppStore((s) => s.savedActivityIds);
  const athletes = useAppStore((s) => s.athletes);
  const challenges = useAppStore((s) => s.challenges);
  const routes = useAppStore((s) => s.routes);
  const notifications = useAppStore((s) => s.notifications);
  const conversations = useAppStore((s) => s.conversations);
  const settings = useAppStore((s) => s.settings);
  const syncQueue = useAppStore((s) => s.syncQueue);
  const toggleFollow = useAppStore((s) => s.toggleFollowAthlete);
  const processSyncQueue = useAppStore((s) => s.processSyncQueue);

  const [filter, setFilter] = useState<FeedFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const unreadMsgs = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  // Dynamically computed weekly user metrics from actual stored activities
  const weeklyStats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400_000;
    const mine = activities.filter((a) => a.userId === user.id && a.startedAt >= weekAgo);
    return {
      count: mine.length,
      distanceMeters: mine.reduce((s, a) => s + a.distanceMeters, 0),
      durationSec: mine.reduce((s, a) => s + a.movingTimeSec, 0),
      calories: mine.reduce((s, a) => s + a.calories, 0),
      elevationMeters: mine.reduce((s, a) => s + a.elevationGainMeters, 0),
    };
  }, [activities, user.id]);

  const weeklyProgress =
    user.weeklyTargetKm > 0
      ? weeklyStats.distanceMeters / 1000 / user.weeklyTargetKm
      : 0;

  const filteredActivities = useMemo(() => {
    return activities.filter((a) => {
      if (user.blockedUserIds.includes(a.userId)) return false;
      if (filter === 'following') {
        return a.userId === user.id || user.following.includes(a.userId);
      }
      if (filter === 'run') return ['run', 'trail_run', 'indoor_run'].includes(a.sport);
      if (filter === 'cycle') return ['cycle', 'mtb'].includes(a.sport);
      if (filter === 'saved') return savedIds.includes(a.id);
      return true;
    });
  }, [activities, filter, savedIds, user.blockedUserIds, user.following, user.id]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      processSyncQueue();
      setRefreshing(false);
    }, 650);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Header */}
      <View
        style={{
          paddingTop: Math.max(insets.top + 8, 16),
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: colors.bg,
        }}
      >
        <PaceXWordmark size={22} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {settings.offlineModeSimulated || syncQueue.length > 0 ? (
            <Pressable
              onPress={processSyncQueue}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: colors.warningSoft,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: radius.pill,
              }}
            >
              <Ionicons name="cloud-offline-outline" size={14} color={colors.warning} />
              <Text style={{ color: colors.warning, fontSize: 11, fontWeight: '700' }}>
                {syncQueue.length > 0 ? `${syncQueue.length} queued` : 'Offline'}
              </Text>
            </Pressable>
          ) : null}
          <IconBtn
            icon="chatbubble-ellipses-outline"
            badge={unreadMsgs}
            onPress={() => router.push('/messages')}
          />
          <IconBtn
            icon="notifications-outline"
            badge={unreadNotifs}
            onPress={() => router.push('/notifications')}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: 120,
          gap: spacing.lg,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Weekly Summary Hero Card */}
        <FadeInSlide delay={40}>
          <LinearGradient
            colors={isDark ? ['#191E2C', '#10131C'] : ['#FFFFFF', '#EEF2F8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: radius.xl,
              padding: spacing.xl,
              borderWidth: 1,
              borderColor: isDark ? 'rgba(255, 90, 31, 0.28)' : colors.border,
              gap: 16,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            {/* Subtle ambient glow orb */}
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: -42,
                right: -32,
                width: 140,
                height: 140,
                borderRadius: 70,
                backgroundColor: isDark ? 'rgba(255, 90, 31, 0.14)' : 'rgba(255, 90, 31, 0.08)',
              }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={[typography.label, { color: colors.primary }]}>THIS WEEK · {user.name.split(' ')[0]}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                  <Text style={{ color: colors.text, fontSize: 40, fontWeight: '900', letterSpacing: -1.5, fontVariant: ['tabular-nums'] }}>
                    {formatDistanceValue(weeklyStats.distanceMeters, settings.units, 1)}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 16, fontWeight: '700' }}>
                    {distanceUnitLabel(settings.units)}
                  </Text>
                </View>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Goal: {settings.units === 'imperial' ? `${(user.weeklyTargetKm * 0.621371).toFixed(0)} mi` : `${user.weeklyTargetKm} km`} · {weeklyStats.count} activities
                </Text>
              </View>
              <ProgressRing
                progress={weeklyProgress}
                size={86}
                strokeWidth={9}
                color={weeklyProgress >= 1 ? colors.accent : colors.primary}
              >
                <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                  {Math.min(999, Math.round(weeklyProgress * 100))}%
                </Text>
              </ProgressRing>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingTop: 12,
                borderTopWidth: 1,
                borderTopColor: colors.border,
              }}
            >
              <MiniHeroStat icon="time-outline" label="Time" value={formatDuration(weeklyStats.durationSec, true)} />
              <MiniHeroStat icon="flame-outline" label="Calories" value={`${weeklyStats.calories}`} />
              <MiniHeroStat icon="trending-up-outline" label="Elevation" value={formatElevation(weeklyStats.elevationMeters, settings.units)} />
            </View>
          </LinearGradient>
        </FadeInSlide>

        {/* Quick Modules */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          <QuickTile icon="analytics-outline" label="Analytics" color="#FF5A1F" onPress={() => router.push('/analytics')} />
          <QuickTile icon="calendar-outline" label="Training" color="#38BDF8" onPress={() => router.push('/training')} />
          <QuickTile icon="trophy-outline" label="Rankings" color="#B6F500" onPress={() => router.push('/leaderboard')} />
          <QuickTile icon="ribbon-outline" label="Badges" color="#A855F7" onPress={() => router.push('/achievements')} />
          <QuickTile icon="watch-outline" label="Devices" color="#22C55E" onPress={() => router.push('/devices')} />
        </ScrollView>

        {/* Upcoming Challenges Carousel */}
        <View>
          <SectionHeader
            title="Active Challenges"
            actionLabel="See All"
            onAction={() => router.push('/(tabs)/groups')}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {challenges.slice(0, 3).map((ch) => {
              const pct = Math.min(100, Math.round((ch.progressValue / ch.targetValue) * 100));
              return (
                <Pressable
                  key={ch.id}
                  onPress={() => router.push(`/challenges/${ch.id}`)}
                  style={{ width: 248 }}
                >
                  <Card style={{ gap: 10 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Badge label={ch.isJoined ? 'Joined' : `${ch.daysRemaining}d left`} color={ch.badgeColor} />
                      <Text style={{ color: colors.textMuted, fontSize: 12, fontWeight: '700' }}>
                        {pct}%
                      </Text>
                    </View>
                    <Text style={[typography.bodySemibold, { color: colors.text }]} numberOfLines={1}>
                      {ch.title}
                    </Text>
                    <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.surfaceHighlight, overflow: 'hidden' }}>
                      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: ch.badgeColor }} />
                    </View>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>
                      {ch.progressValue} / {ch.targetValue} {ch.unit} · {ch.participantsCount.toLocaleString()} joined
                    </Text>
                  </Card>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Trending Routes Strip */}
        <View>
          <SectionHeader
            title="Trending Routes"
            actionLabel="Explore Map"
            onAction={() => router.push('/(tabs)/maps')}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {routes.slice(0, 3).map((rt) => (
              <Pressable key={rt.id} onPress={() => router.push(`/route/${rt.id}`)} style={{ width: 230 }}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                  <RouteMiniMap track={rt.track} width={68} height={60} color={colors.primary} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={[typography.subhead, { color: colors.text, fontWeight: '700' }]} numberOfLines={1}>
                      {rt.name}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                      {formatDistance(rt.distanceMeters, settings.units, 1)} · {formatElevation(rt.elevationGainMeters, settings.units)}
                    </Text>
                    <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>
                      ★ {rt.rating.toFixed(1)}
                    </Text>
                  </View>
                </Card>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Feed Filter Bar */}
        <View>
          <SectionHeader title="Activity Feed" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {(
              [
                ['all', 'All'],
                ['following', 'Following'],
                ['run', 'Runs'],
                ['cycle', 'Rides'],
                ['saved', 'Saved'],
              ] as Array<[FeedFilter, string]>
            ).map(([key, label]) => (
              <Chip
                key={key}
                label={label}
                selected={filter === key}
                onPress={() => setFilter(key)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Feed Cards or Skeleton */}
        {refreshing ? (
          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <SkeletonBlock width={42} height={42} borderRadius={21} />
              <View style={{ flex: 1, gap: 6 }}>
                <SkeletonBlock width="45%" height={14} />
                <SkeletonBlock width="30%" height={10} />
              </View>
            </View>
            <SkeletonBlock width="75%" height={18} />
            <SkeletonBlock width="100%" height={150} borderRadius={12} />
          </Card>
        ) : filteredActivities.length === 0 ? (
          <EmptyState
            icon="pulse-outline"
            title="No activities here yet"
            message="Record your first workout or switch filters to explore your community."
            actionLabel="Start Recording"
            onAction={() => router.push('/(tabs)/record')}
          />
        ) : (
          <View style={{ gap: 14 }}>
            {filteredActivities.map((act) => (
              <ActivityFeedCard key={act.id} activity={act} />
            ))}
          </View>
        )}

        {/* Recommended Athletes */}
        <View>
          <SectionHeader title="Recommended Athletes" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
            {athletes.map((ath) => (
              <Pressable
                key={ath.id}
                onPress={() => router.push(`/athlete/${ath.id}`)}
                style={{ width: 156 }}
              >
                <Card style={{ alignItems: 'center', gap: 8, padding: 14 }}>
                  <Avatar name={ath.name} color={ath.avatarColor} size={48} verified={ath.verified} />
                  <Text style={[typography.subhead, { color: colors.text, fontWeight: '700' }]} numberOfLines={1}>
                    {ath.name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                    {ath.weeklyDistanceKm.toFixed(0)} km/wk
                  </Text>
                  <Button
                    title={ath.isFollowing ? 'Following' : 'Follow'}
                    size="sm"
                    variant={ath.isFollowing ? 'secondary' : 'primary'}
                    fullWidth
                    onPress={() => toggleFollow(ath.id)}
                  />
                </Card>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
}

function IconBtn({
  icon,
  badge,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  badge?: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <ScalePressable
      onPress={onPress}
      haptic="light"
      scaleTo={0.9}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={icon} size={20} color={colors.text} />
      {badge && badge > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            minWidth: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 3,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>{badge}</Text>
        </View>
      ) : null}
    </ScalePressable>
  );
}

function MiniHeroStat({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={15} color={colors.primary} />
      <View>
        <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '600' }}>{label}</Text>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{value}</Text>
      </View>
    </View>
  );
}

function QuickTile({
  icon,
  label,
  color,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <ScalePressable
      onPress={onPress}
      haptic="light"
      scaleTo={0.94}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        paddingLeft: 8,
        paddingRight: 14,
        paddingVertical: 7,
        borderRadius: radius.pill,
      }}
    >
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          backgroundColor: `${color}22`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={14} color={color} />
      </View>
      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>{label}</Text>
    </ScalePressable>
  );
}
