import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Badge, Button, Card, ScreenHeader } from '@/components/ui/Primitives';
import { ProgressRing } from '@/components/ui/ProgressRing';

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const ch = useAppStore((s) => s.challenges.find((c) => c.id === id));
  const toggleJoin = useAppStore((s) => s.toggleJoinChallenge);

  if (!ch) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Challenge" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.text }}>Challenge not found</Text>
        </View>
      </View>
    );
  }

  const pct = Math.min(1, ch.progressValue / ch.targetValue);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Challenge" subtitle={`${ch.daysRemaining} days remaining`} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 16 }}>
        <Card style={{ alignItems: 'center', gap: 14, paddingVertical: 24 }}>
          <Badge label={ch.category.toUpperCase()} color={ch.badgeColor} />
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>
            {ch.title}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center', maxWidth: 300 }}>
            {ch.subtitle}
          </Text>
          <ProgressRing progress={pct} size={136} strokeWidth={12} color={ch.badgeColor}>
            <Text style={{ color: colors.text, fontSize: 26, fontWeight: '900' }}>
              {Math.round(pct * 100)}%
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
              {ch.progressValue}/{ch.targetValue} {ch.unit}
            </Text>
          </ProgressRing>
          <Badge label={`Reward: ${ch.rewardLabel}`} color={colors.accent} icon="ribbon" />
          <Button
            title={ch.isJoined ? 'Joined — Leave Challenge' : 'Join Challenge'}
            variant={ch.isJoined ? 'secondary' : 'primary'}
            size="lg"
            fullWidth
            onPress={() => toggleJoin(ch.id)}
          />
        </Card>

        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Leaderboard ({ch.participantsCount.toLocaleString()} participants)
          </Text>
          {ch.leaderboard.map((row, i) => (
            <View key={row.handle} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ width: 22, color: i === 0 ? colors.accent : colors.textMuted, fontWeight: '800' }}>
                {i + 1}
              </Text>
              <Avatar name={row.name} color={row.color} size={34} />
              <Text style={{ flex: 1, color: colors.text, fontWeight: '700' }}>{row.name}</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>
                {row.value} {ch.unit}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}
