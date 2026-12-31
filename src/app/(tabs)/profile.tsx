import React, { useMemo } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { ScalePressable } from '@/components/animations/Motion';
import {
  Avatar,
  Badge,
  Button,
  Card,
  SectionHeader,
} from '@/components/ui/Primitives';
import { RouteMiniMap } from '@/components/maps/InteractiveRouteMap';
import { computeAchievements, computePersonalRecords } from '@/constants/achievements';
import { SPORT_MAP } from '@/constants/sports';
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
} from '@/utils/format';
import { spacing, typography } from '@/theme/tokens';

const COVER_IMG = require('../../../assets/images/route-coastal.jpg') as ImageSourcePropType;

export default function ProfileScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const activities = useAppStore((s) => s.activities);
  const routes = useAppStore((s) => s.routes);
  const units = useAppStore((s) => s.settings.units);
  const subscription = useAppStore((s) => s.subscription);

  const myActivities = useMemo(
    () => activities.filter((a) => a.userId === user.id),
    [activities, user.id]
  );
  const totalDistMeters = myActivities.reduce((s, a) => s + a.distanceMeters, 0);
  const savedRoutes = useMemo(() => routes.filter((r) => r.isSaved), [routes]);
  const prs = useMemo(() => computePersonalRecords(activities, user.id), [activities, user.id]);
  const badges = useMemo(() => computeAchievements(activities, user.id), [activities, user.id]);
  const unlockedBadges = badges.filter((b) => Boolean(b.unlockedAt));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
    >
      {/* Cover Banner */}
      <View style={{ height: 168 + insets.top * 0.4, position: 'relative' }}>
        <Image source={COVER_IMG} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(7,8,11,0.38)', 'rgba(7,8,11,0.18)', colors.bg]}
          locations={[0, 0.55, 1]}
          style={{ position: 'absolute', inset: 0 }}
        />
        <View
          style={{
            position: 'absolute',
            top: Math.max(insets.top + 6, 14),
            right: 16,
            flexDirection: 'row',
            gap: 8,
          }}
        >
          <ScalePressable
            onPress={() => router.push('/settings')}
            haptic="light"
            scaleTo={0.9}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(9,10,13,0.68)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.16)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
          </ScalePressable>
        </View>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: -38, gap: 18 }}>
        {/* Identity Header */}
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <Avatar
              name={user.name}
              color={user.avatarColor}
              size={78}
              verified={user.verified}
              ringColor={colors.bg}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button
                title="Edit"
                size="sm"
                variant="secondary"
                onPress={() => router.push('/settings')}
              />
              <Button
                title={subscription.tier === 'pro' ? 'Pro Active' : 'Go Pro'}
                size="sm"
                variant={subscription.tier === 'pro' ? 'accent' : 'primary'}
                icon="sparkles-outline"
                onPress={() => router.push('/subscription')}
              />
            </View>
          </View>
          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[typography.h1, { color: colors.text }]}>{user.name}</Text>
              {subscription.tier === 'pro' ? <Badge label="PRO" color={colors.accent} /> : null}
            </View>
            <Text style={[typography.subhead, { color: colors.textSecondary }]}>
              @{user.handle} · {user.location}
            </Text>
            {user.bio ? (
              <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>
                {user.bio}
              </Text>
            ) : null}
          </View>

          {/* Sports chips */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {user.preferredSports.map((sp) => (
              <Badge
                key={sp}
                label={SPORT_MAP[sp].shortLabel}
                color={SPORT_MAP[sp].color}
                icon={SPORT_MAP[sp].icon}
              />
            ))}
          </View>
        </View>

        {/* Core Stats Row */}
        <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <ProfileStat label="Followers" value={String(user.followers.length)} />
          <ProfileStat label="Following" value={String(user.following.length)} />
          <ProfileStat label="Activities" value={String(myActivities.length)} />
          <ProfileStat label="Distance" value={formatDistance(totalDistMeters, units, 0)} />
        </Card>

        {/* Quick Links Grid */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <ShortcutCard
            icon="analytics-outline"
            title="Analytics"
            sub="Trends & charts"
            color="#FF5A1F"
            onPress={() => router.push('/analytics')}
          />
          <ShortcutCard
            icon="calendar-outline"
            title="Training"
            sub="Plans & goals"
            color="#38BDF8"
            onPress={() => router.push('/training')}
          />
          <ShortcutCard
            icon="ribbon-outline"
            title="Badges"
            sub={`${unlockedBadges.length} unlocked`}
            color="#B6F500"
            onPress={() => router.push('/achievements')}
          />
          <ShortcutCard
            icon="watch-outline"
            title="Wearables"
            sub="HR & devices"
            color="#A855F7"
            onPress={() => router.push('/devices')}
          />
        </View>

        {/* Personal Records */}
        <Card style={{ gap: 12 }}>
          <SectionHeader
            title="Personal Records"
            actionLabel="All Stats"
            onAction={() => router.push('/analytics')}
            style={{ marginBottom: 0 }}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <ProfileStat label="Longest" value={formatDistance(prs.longestDistanceMeters, units, 1)} />
            <ProfileStat label="Best 5K" value={prs.best5kSec > 0 ? formatDuration(prs.best5kSec) : '—'} />
            <ProfileStat label="Fastest 1K" value={prs.fastest1kSec > 0 ? `${formatPace(prs.fastest1kSec, units)}/km` : '—'} />
            <ProfileStat label="Max Climb" value={formatElevation(prs.highestElevationMeters, units)} />
          </View>
        </Card>

        {/* Unlocked Achievements */}
        <View>
          <SectionHeader
            title={`Achievements (${unlockedBadges.length}/${badges.length})`}
            actionLabel="View All"
            onAction={() => router.push('/achievements')}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {badges.slice(0, 6).map((b) => (
              <Card
                key={b.id}
                style={{
                  width: 112,
                  alignItems: 'center',
                  gap: 6,
                  padding: 12,
                  opacity: b.unlockedAt ? 1 : 0.45,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: `${b.color}28`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons
                    name={b.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={b.color}
                  />
                </View>
                <Text
                  style={{ color: colors.text, fontSize: 12, fontWeight: '700', textAlign: 'center' }}
                  numberOfLines={2}
                >
                  {b.title}
                </Text>
              </Card>
            ))}
          </ScrollView>
        </View>

        {/* Favorite Routes */}
        {savedRoutes.length > 0 ? (
          <View>
            <SectionHeader
              title="Favorite Routes"
              actionLabel="Maps"
              onAction={() => router.push('/(tabs)/maps')}
            />
            <View style={{ gap: 10 }}>
              {savedRoutes.map((rt) => (
                <Pressable key={rt.id} onPress={() => router.push(`/route/${rt.id}`)}>
                  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                    <RouteMiniMap track={rt.track} width={66} height={52} color={SPORT_MAP[rt.sport].color} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontWeight: '700' }} numberOfLines={1}>
                        {rt.name}
                      </Text>
                      <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                        {formatDistance(rt.distanceMeters, units, 1)} · +{formatElevation(rt.elevationGainMeters, units)}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                  </Card>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* Recent Activities */}
        <View>
          <SectionHeader title="Recent Activities" />
          <View style={{ gap: 10 }}>
            {myActivities.slice(0, 4).map((act) => (
              <Pressable key={act.id} onPress={() => router.push(`/activity/${act.id}`)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: `${SPORT_MAP[act.sport].color}22`,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name={SPORT_MAP[act.sport].icon} size={20} color={SPORT_MAP[act.sport].color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontWeight: '700' }} numberOfLines={1}>
                      {act.title}
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                      {act.distanceMeters > 0 ? `${formatDistance(act.distanceMeters, units, 1)} · ` : ''}
                      {formatDuration(act.movingTimeSec, true)}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Card>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function ShortcutCard({
  icon,
  title,
  sub,
  color,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  sub: string;
  color: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <ScalePressable onPress={onPress} haptic="light" scaleTo={0.96} style={{ width: '48.4%' }}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 13,
            backgroundColor: `${color}22`,
            borderWidth: 1,
            borderColor: `${color}33`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>{title}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 11 }}>{sub}</Text>
        </View>
      </Card>
    </ScalePressable>
  );
}
