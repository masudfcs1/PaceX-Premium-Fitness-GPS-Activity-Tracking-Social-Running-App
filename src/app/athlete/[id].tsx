import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Badge, Button, Card, ScreenHeader } from '@/components/ui/Primitives';
import { ActivityFeedCard } from '@/components/feed/ActivityFeedCard';
import { formatDuration } from '@/utils/format';

export default function AthleteProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const athlete = useAppStore((s) => s.athletes.find((a) => a.id === id));
  const activities = useAppStore((s) => s.activities.filter((act) => act.userId === id));
  const blockedIds = useAppStore((s) => s.user.blockedUserIds);
  const toggleFollow = useAppStore((s) => s.toggleFollowAthlete);
  const toggleBlock = useAppStore((s) => s.toggleBlockAthlete);
  const startConversation = useAppStore((s) => s.startConversation);
  const showToast = useAppStore((s) => s.showToast);

  if (!athlete) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Athlete" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.text }}>Athlete not found</Text>
        </View>
      </View>
    );
  }

  const isBlocked = blockedIds.includes(athlete.id);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title={athlete.name} subtitle={`@${athlete.handle}`} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 16 }}>
        <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 22 }}>
          <Avatar name={athlete.name} color={athlete.avatarColor} size={76} verified={athlete.verified} />
          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>{athlete.name}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{athlete.location}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 4, maxWidth: 280 }}>
              {athlete.bio}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
            <Button
              title={athlete.isFollowing ? 'Following' : 'Follow'}
              variant={athlete.isFollowing ? 'secondary' : 'primary'}
              style={{ flex: 1 }}
              onPress={() => toggleFollow(athlete.id)}
            />
            <Button
              title="Message"
              variant="secondary"
              icon="chatbubble-outline"
              style={{ flex: 1 }}
              onPress={() => {
                const convId = startConversation(athlete);
                router.push(`/messages/${convId}`);
              }}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title={isBlocked ? 'Unblock' : 'Block'}
              variant="ghost"
              size="sm"
              onPress={() => toggleBlock(athlete.id)}
            />
            <Button
              title="Report"
              variant="ghost"
              size="sm"
              onPress={() => showToast('Report submitted locally for review', 'warning')}
            />
          </View>
        </Card>

        <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <MiniStat label="Followers" value={String(athlete.followersCount)} />
          <MiniStat label="Activities" value={String(athlete.totalActivities)} />
          <MiniStat label="Total km" value={athlete.totalDistanceKm.toLocaleString()} />
          <MiniStat label="Streak" value={`${athlete.streakDays}d`} />
        </Card>

        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Personal Bests</Text>
            <Badge label="VERIFIED" color={colors.accent} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            <MiniStat label="5K" value={formatDuration(athlete.best5kSec)} />
            <MiniStat label="10K" value={formatDuration(athlete.best10kSec)} />
            <MiniStat label="Half" value={formatDuration(athlete.bestHalfSec)} />
          </View>
        </Card>

        {activities.map((a) => (
          <ActivityFeedCard key={a.id} activity={a} />
        ))}
      </ScrollView>
    </View>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: colors.textMuted, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
