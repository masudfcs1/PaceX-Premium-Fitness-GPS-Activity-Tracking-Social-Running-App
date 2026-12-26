import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  InputField,
} from '@/components/ui/Primitives';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { RouteMiniMap } from '@/components/maps/InteractiveRouteMap';
import { SPORT_MAP } from '@/constants/sports';
import { formatDistance, formatDuration } from '@/utils/format';
import { spacing, typography } from '@/theme/tokens';

type GroupsTab = 'clubs' | 'challenges' | 'segments' | 'athletes';

export default function GroupsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const clubs = useAppStore((s) => s.clubs);
  const challenges = useAppStore((s) => s.challenges);
  const segments = useAppStore((s) => s.segments);
  const athletes = useAppStore((s) => s.athletes);
  const units = useAppStore((s) => s.settings.units);
  const toggleJoinClub = useAppStore((s) => s.toggleJoinClub);
  const toggleJoinChallenge = useAppStore((s) => s.toggleJoinChallenge);
  const toggleFollow = useAppStore((s) => s.toggleFollowAthlete);

  const [tab, setTab] = useState<GroupsTab>('clubs');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filteredAthletes = useMemo(
    () =>
      athletes.filter(
        (a) =>
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.handle.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q)
      ),
    [athletes, q]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          paddingTop: Math.max(insets.top + 8, 16),
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.sm,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={[typography.h1, { color: colors.text }]}>Community</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Clubs, challenges, segments & athletes
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button
              title="Ranks"
              size="sm"
              variant="secondary"
              icon="trophy-outline"
              onPress={() => router.push('/leaderboard')}
            />
            <Button
              title="Club"
              size="sm"
              icon="add"
              onPress={() => router.push('/clubs/create')}
            />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(
            [
              ['clubs', 'Clubs'],
              ['challenges', 'Challenges'],
              ['segments', 'Segments'],
              ['athletes', 'Athletes'],
            ] as Array<[GroupsTab, string]>
          ).map(([k, lbl]) => (
            <Chip key={k} label={lbl} selected={tab === k} onPress={() => setTab(k)} />
          ))}
        </ScrollView>

        {tab === 'athletes' ? (
          <InputField
            placeholder="Search athletes by name or city..."
            icon="search-outline"
            value={query}
            onChangeText={setQuery}
          />
        ) : null}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 120, gap: 14 }}>
        {tab === 'clubs'
          ? clubs.map((cl) => (
              <Pressable key={cl.id} onPress={() => router.push(`/clubs/${cl.id}`)}>
                <Card style={{ gap: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 16,
                        backgroundColor: `${cl.accentColor}26`,
                        borderWidth: 1,
                        borderColor: `${cl.accentColor}66`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name={SPORT_MAP[cl.sport].icon} size={24} color={cl.accentColor} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={[typography.h3, { color: colors.text }]} numberOfLines={1}>
                          {cl.name}
                        </Text>
                        {cl.isPrivate ? (
                          <Ionicons name="lock-closed" size={13} color={colors.textMuted} />
                        ) : null}
                      </View>
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>
                        {cl.location} · {cl.membersCount.toLocaleString()} members
                      </Text>
                    </View>
                    <Button
                      title={cl.isJoined ? 'Joined' : 'Join'}
                      size="sm"
                      variant={cl.isJoined ? 'secondary' : 'primary'}
                      onPress={() => toggleJoinClub(cl.id)}
                    />
                  </View>
                  <Text style={[typography.subhead, { color: colors.textSecondary }]} numberOfLines={2}>
                    {cl.description}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Badge label={`${cl.weeklyDistanceKm.toLocaleString()} km / wk`} color={cl.accentColor} />
                    <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
                      {cl.events.length} upcoming events →
                    </Text>
                  </View>
                </Card>
              </Pressable>
            ))
          : null}

        {tab === 'challenges'
          ? challenges.map((ch) => {
              const pct = Math.min(1, ch.progressValue / ch.targetValue);
              return (
                <Pressable key={ch.id} onPress={() => router.push(`/challenges/${ch.id}`)}>
                  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <ProgressRing progress={pct} size={64} strokeWidth={7} color={ch.badgeColor}>
                      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
                        {Math.round(pct * 100)}%
                      </Text>
                    </ProgressRing>
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Badge label={ch.category.toUpperCase()} color={ch.badgeColor} />
                        <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                          {ch.daysRemaining}d left
                        </Text>
                      </View>
                      <Text style={[typography.h3, { color: colors.text }]}>{ch.title}</Text>
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>
                        {ch.progressValue} / {ch.targetValue} {ch.unit} · {ch.participantsCount.toLocaleString()} athletes
                      </Text>
                    </View>
                    <Button
                      title={ch.isJoined ? 'Active' : 'Join'}
                      size="sm"
                      variant={ch.isJoined ? 'secondary' : 'primary'}
                      onPress={() => toggleJoinChallenge(ch.id)}
                    />
                  </Card>
                </Pressable>
              );
            })
          : null}

        {tab === 'segments'
          ? segments.map((seg) => (
              <Card key={seg.id} style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <RouteMiniMap track={seg.track} width={76} height={58} color={SPORT_MAP[seg.sport].color} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.h3, { color: colors.text }]}>{seg.name}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>
                      {seg.location} · {formatDistance(seg.distanceMeters, units, 2)} · {seg.avgGradePercent}% grade
                    </Text>
                    <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '700' }}>
                      CR/KOM: {seg.komName} · {formatDuration(seg.komTimeSec)}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                    {seg.attempts.toLocaleString()} verified efforts
                    {seg.myBestSec ? ` · Your PB: ${formatDuration(seg.myBestSec)}` : ''}
                  </Text>
                  <Pressable onPress={() => router.push('/leaderboard')}>
                    <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
                      Full Rankings →
                    </Text>
                  </Pressable>
                </View>
              </Card>
            ))
          : null}

        {tab === 'athletes'
          ? filteredAthletes.map((ath) => (
              <Pressable key={ath.id} onPress={() => router.push(`/athlete/${ath.id}`)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Avatar name={ath.name} color={ath.avatarColor} size={46} verified={ath.verified} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodySemibold, { color: colors.text }]}>{ath.name}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>
                      @{ath.handle} · {ath.location}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {ath.weeklyDistanceKm.toFixed(1)} km/wk · {ath.streakDays}d streak
                    </Text>
                  </View>
                  <Button
                    title={ath.isFollowing ? 'Following' : 'Follow'}
                    size="sm"
                    variant={ath.isFollowing ? 'secondary' : 'primary'}
                    onPress={() => toggleFollow(ath.id)}
                  />
                </Card>
              </Pressable>
            ))
          : null}
      </ScrollView>
    </View>
  );
}
