import React from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Activity } from '@/types/models';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Badge, Card } from '@/components/ui/Primitives';
import { InteractiveRouteMap } from '@/components/maps/InteractiveRouteMap';
import { LikeHeartButton } from '@/components/animations/Motion';
import { SPORT_MAP, isSpeedSport } from '@/constants/sports';
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  formatRelativeTime,
  formatSpeed,
  paceUnitLabel,
} from '@/utils/format';
import { spacing, typography } from '@/theme/tokens';

export const ActivityFeedCard = React.memo(function ActivityFeedCard({ activity }: { activity: Activity }) {
  const { colors } = useTheme();
  const user = useAppStore((s) => s.user);
  const units = useAppStore((s) => s.settings.units);
  const savedIds = useAppStore((s) => s.savedActivityIds);
  const toggleLike = useAppStore((s) => s.toggleLikeActivity);
  const toggleSave = useAppStore((s) => s.toggleSaveActivity);
  const showToast = useAppStore((s) => s.showToast);

  const sport = SPORT_MAP[activity.sport];
  const isLiked = activity.likes.includes(user.id);
  const isSaved = savedIds.includes(activity.id);
  const isMine = activity.userId === user.id;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${activity.title} · ${formatDistance(activity.distanceMeters, units)} in ${formatDuration(activity.movingTimeSec, true)} on PaceX!`,
      });
    } catch {
      showToast('Share preview opened', 'info');
    }
  };

  return (
    <Card style={{ padding: spacing.lg, gap: 14 }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          onPress={() =>
            isMine ? router.push('/(tabs)/profile') : router.push(`/athlete/${activity.userId}`)
          }
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
        >
          <Avatar
            name={activity.userName}
            color={activity.userAvatarColor}
            size={42}
            verified={activity.userVerified}
          />
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodySemibold, { color: colors.text }]} numberOfLines={1}>
              {activity.userName}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 }}>
              <Ionicons name={sport.icon} size={13} color={sport.color} />
              <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                {sport.shortLabel} · {formatRelativeTime(activity.startedAt)} · {activity.locationLabel}
              </Text>
            </View>
          </View>
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {activity.syncStatus === 'pending' ? (
            <Badge label="Offline" color={colors.warning} icon="cloud-offline-outline" />
          ) : null}
          {activity.flaggedSuspicious ? (
            <Badge label="Review" color={colors.danger} icon="alert-circle-outline" />
          ) : null}
          <Pressable
            onPress={() => router.push(`/activity/${activity.id}`)}
            hitSlop={8}
            style={{ padding: 4 }}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.textMuted} />
          </Pressable>
        </View>
      </View>

      {/* Title & description */}
      <Pressable onPress={() => router.push(`/activity/${activity.id}`)} style={{ gap: 6 }}>
        <Text style={[typography.h3, { color: colors.text }]}>{activity.title}</Text>
        {activity.description ? (
          <Text
            style={[typography.subhead, { color: colors.textSecondary, lineHeight: 19 }]}
            numberOfLines={2}
          >
            {activity.description}
          </Text>
        ) : null}
      </Pressable>

      {/* Stats Grid */}
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: colors.surfaceMuted,
          borderRadius: 12,
          paddingVertical: 10,
          paddingHorizontal: 12,
          justifyContent: 'space-between',
        }}
      >
        <StatCol
          label="Distance"
          value={activity.distanceMeters > 0 ? formatDistance(activity.distanceMeters, units) : '—'}
        />
        <StatCol label="Moving" value={formatDuration(activity.movingTimeSec, true)} />
        <StatCol
          label={isSpeedSport(activity.sport) ? 'Avg Speed' : 'Avg Pace'}
          value={
            activity.distanceMeters === 0
              ? `${activity.calories} kcal`
              : isSpeedSport(activity.sport)
                ? formatSpeed(activity.avgSpeedMps, units)
                : `${formatPace(activity.avgPaceSecPerKm, units)}${paceUnitLabel(units)}`
          }
        />
        <StatCol
          label="Elev"
          value={activity.elevationGainMeters > 0 ? formatElevation(activity.elevationGainMeters, units) : `${activity.calories} cal`}
        />
      </View>

      {/* Route Map Preview */}
      {activity.gpsRecorded && activity.track.length > 1 ? (
        <Pressable onPress={() => router.push(`/activity/${activity.id}`)}>
          <InteractiveRouteMap
            track={activity.track}
            height={176}
            routeColor={sport.color}
            label={activity.heartRateSource ? `HR · ${activity.avgHeartRate} bpm` : sport.label}
          />
        </Pressable>
      ) : null}

      {/* Actions */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 2,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
          <LikeHeartButton
            liked={isLiked}
            count={activity.likes.length}
            onPress={() => toggleLike(activity.id)}
            activeColor={colors.primary}
            textColor={colors.textSecondary}
          />
          <Pressable
            onPress={() => router.push(`/activity/${activity.id}`)}
            hitSlop={8}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Ionicons name="chatbubble-outline" size={18} color={colors.textSecondary} />
            <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '700' }}>
              {activity.comments.length}
            </Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Pressable onPress={() => toggleSave(activity.id)} hitSlop={8}>
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={19}
              color={isSaved ? colors.primary : colors.textSecondary}
            />
          </Pressable>
          <Pressable onPress={handleShare} hitSlop={8}>
            <Ionicons name="share-outline" size={19} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>
    </Card>
  );
});

function StatCol({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}
