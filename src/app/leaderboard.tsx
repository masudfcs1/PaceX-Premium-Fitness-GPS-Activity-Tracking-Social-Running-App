import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Badge, Card, Chip, ScreenHeader } from '@/components/ui/Primitives';
import { formatDuration } from '@/utils/format';

type ScopeKey = 'global' | 'city' | 'friends' | 'segments';

export default function LeaderboardScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const athletes = useAppStore((s) => s.athletes);
  const activities = useAppStore((s) => s.activities);
  const segments = useAppStore((s) => s.segments);
  const [scope, setScope] = useState<ScopeKey>('global');

  const myWeeklyKm = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400_000;
    return activities
      .filter((a) => a.userId === user.id && a.startedAt >= weekAgo)
      .reduce((s, a) => s + a.distanceMeters / 1000, 0);
  }, [activities, user.id]);

  const ranked = useMemo(() => {
    const base = [
      ...athletes.map((a) => ({
        id: a.id,
        name: a.name,
        handle: a.handle,
        color: a.avatarColor,
        city: a.city,
        weeklyKm: a.weeklyDistanceKm,
        isFriend: a.isFollowing,
        isMe: false,
      })),
      {
        id: user.id,
        name: `${user.name} (You)`,
        handle: user.handle,
        color: user.avatarColor,
        city: 'San Francisco',
        weeklyKm: myWeeklyKm,
        isFriend: true,
        isMe: true,
      },
    ];
    const filtered =
      scope === 'city'
        ? base.filter((b) => b.city === 'San Francisco')
        : scope === 'friends'
          ? base.filter((b) => b.isFriend)
          : base;
    return filtered.sort((a, b) => b.weeklyKm - a.weeklyKm);
  }, [athletes, myWeeklyKm, scope, user.avatarColor, user.handle, user.id, user.name]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Leaderboards" subtitle="Weekly rankings & verified segments" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 16 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(
            [
              ['global', 'Global'],
              ['city', 'San Francisco'],
              ['friends', 'Friends'],
              ['segments', 'Segments'],
            ] as Array<[ScopeKey, string]>
          ).map(([k, lbl]) => (
            <Chip key={k} label={lbl} selected={scope === k} onPress={() => setScope(k)} />
          ))}
        </ScrollView>

        {scope !== 'segments' ? (
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
                Weekly Distance Rankings
              </Text>
              <Badge label="ANTI-CHEAT ON" color={colors.success} icon="shield-checkmark" />
            </View>
            {ranked.map((row, idx) => (
              <View
                key={row.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 10,
                  borderRadius: 12,
                  backgroundColor: row.isMe ? colors.primarySoft : colors.surfaceMuted,
                }}
              >
                <Text
                  style={{
                    width: 24,
                    textAlign: 'center',
                    fontSize: 15,
                    fontWeight: '900',
                    color: idx === 0 ? '#F59E0B' : idx === 1 ? '#CBD5E1' : idx === 2 ? '#CD7F32' : colors.textMuted,
                  }}
                >
                  {idx + 1}
                </Text>
                <Avatar name={row.name} color={row.color} size={38} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{row.name}</Text>
                  <Text style={{ color: colors.textMuted, fontSize: 11 }}>{row.city}</Text>
                </View>
                <Text style={{ color: colors.text, fontWeight: '900', fontSize: 15 }}>
                  {row.weeklyKm.toFixed(1)} km
                </Text>
              </View>
            ))}
          </Card>
        ) : (
          segments.map((seg) => (
            <Card key={seg.id} style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{seg.name}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                    {seg.location} · {seg.avgGradePercent}% avg grade
                  </Text>
                </View>
                <Badge label={seg.sport.toUpperCase()} color={colors.accent} />
              </View>
              {seg.efforts.map((eff) => (
                <View
                  key={eff.handle}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 6,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ width: 20, color: eff.rank === 1 ? colors.accent : colors.textMuted, fontWeight: '800' }}>
                      {eff.rank}
                    </Text>
                    <Text style={{ color: colors.text, fontWeight: '600' }}>{eff.name}</Text>
                    {eff.verified ? (
                      <Ionicons name="shield-checkmark" size={14} color={colors.success} />
                    ) : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ color: colors.text, fontWeight: '800' }}>{formatDuration(eff.timeSec)}</Text>
                    <Text style={{ color: colors.textMuted, fontSize: 10 }}>{eff.avgSpeedKph.toFixed(1)} km/h</Text>
                  </View>
                </View>
              ))}
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}
