import React, { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Badge, Card, ScreenHeader } from '@/components/ui/Primitives';
import { computeAchievements } from '@/constants/achievements';

export default function AchievementsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const activities = useAppStore((s) => s.activities);
  const user = useAppStore((s) => s.user);

  const achievements = useMemo(
    () => computeAchievements(activities, user.id),
    [activities, user.id]
  );
  const unlockedCount = achievements.filter((a) => Boolean(a.unlockedAt)).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader
        title="Achievements"
        subtitle={`${unlockedCount} of ${achievements.length} badges unlocked`}
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 14 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {achievements.map((ach) => {
            const unlocked = Boolean(ach.unlockedAt);
            const pct =
              ach.category === 'speed'
                ? unlocked
                  ? 100
                  : ach.current > 0
                    ? Math.min(95, Math.round((ach.target / ach.current) * 100))
                    : 0
                : Math.min(100, Math.round((ach.current / Math.max(1, ach.target)) * 100));

            return (
              <Card
                key={ach.id}
                style={{
                  width: '48%',
                  gap: 10,
                  opacity: unlocked ? 1 : 0.72,
                  borderColor: unlocked ? `${ach.color}66` : colors.border,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      backgroundColor: unlocked ? `${ach.color}28` : colors.surfaceMuted,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons
                      name={ach.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={unlocked ? ach.color : colors.textMuted}
                    />
                  </View>
                  {unlocked ? <Badge label="UNLOCKED" color={ach.color} /> : null}
                </View>
                <View style={{ gap: 2 }}>
                  <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{ach.title}</Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 16 }}>
                    {ach.description}
                  </Text>
                </View>
                <View style={{ gap: 4 }}>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.surfaceHighlight, overflow: 'hidden' }}>
                    <View style={{ width: `${pct}%`, height: '100%', backgroundColor: ach.color }} />
                  </View>
                  <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                    {ach.category === 'speed'
                      ? unlocked
                        ? 'Target achieved!'
                        : `Target: ≤${ach.target}s`
                      : `${ach.current} / ${ach.target} ${ach.unit}`}
                  </Text>
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
