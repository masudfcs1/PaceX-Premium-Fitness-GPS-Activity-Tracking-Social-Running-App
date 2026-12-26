import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Badge, Button, Card, ScreenHeader } from '@/components/ui/Primitives';
import { formatRelativeTime } from '@/utils/format';

export default function ClubDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const club = useAppStore((s) => s.clubs.find((c) => c.id === id));
  const user = useAppStore((s) => s.user);
  const toggleJoin = useAppStore((s) => s.toggleJoinClub);
  const toggleRsvp = useAppStore((s) => s.toggleRsvpEvent);
  const addPost = useAppStore((s) => s.addClubPost);
  const [postText, setPostText] = useState('');

  if (!club) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Club" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.text }}>Club not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader
        title={club.name}
        subtitle={`${club.location} · ${club.membersCount.toLocaleString()} members`}
        right={
          <Button
            title={club.isJoined ? 'Joined' : 'Join'}
            size="sm"
            variant={club.isJoined ? 'secondary' : 'primary'}
            onPress={() => toggleJoin(club.id)}
          />
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 16 }}>
        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Badge label={club.isPrivate ? 'PRIVATE' : 'PUBLIC'} color={club.accentColor} />
            {club.isAdmin ? <Badge label="ADMIN" color={colors.accent} /> : null}
          </View>
          <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>
            {club.description}
          </Text>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
            Club Weekly Volume: {club.weeklyDistanceKm.toLocaleString()} km
          </Text>
        </Card>

        {/* Events */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Upcoming Events ({club.events.length})
          </Text>
          {club.events.length === 0 ? (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>No upcoming group events scheduled.</Text>
          ) : (
            club.events.map((ev) => {
              const going = ev.rsvpUserIds.includes(user.id);
              return (
                <View
                  key={ev.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: 12,
                    padding: 12,
                    gap: 10,
                  }}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>{ev.title}</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                      {ev.dateLabel} · {ev.location}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                      {ev.distanceKm} km · {ev.rsvpUserIds.length} going
                    </Text>
                  </View>
                  <Button
                    title={going ? 'Going' : 'RSVP'}
                    size="sm"
                    variant={going ? 'accent' : 'secondary'}
                    onPress={() => toggleRsvp(club.id, ev.id)}
                  />
                </View>
              );
            })
          )}
        </Card>

        {/* Club Leaderboard */}
        <Card style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Weekly Leaderboard</Text>
          {club.leaderboard.map((row, idx) => (
            <View
              key={row.handle}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}
            >
              <Text style={{ width: 22, color: idx === 0 ? colors.accent : colors.textMuted, fontWeight: '800' }}>
                {idx + 1}
              </Text>
              <Avatar name={row.name} color={row.color} size={32} />
              <Text style={{ flex: 1, color: colors.text, fontWeight: '600' }}>{row.name}</Text>
              <Text style={{ color: colors.text, fontWeight: '800' }}>{row.distanceKm.toFixed(1)} km</Text>
            </View>
          ))}
        </Card>

        {/* Discussions & Announcements */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Announcements & Discussion
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={postText}
              onChangeText={setPostText}
              placeholder="Share an update with the club..."
              placeholderTextColor={colors.textMuted}
              style={{
                flex: 1,
                backgroundColor: colors.surfaceMuted,
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 10,
                color: colors.text,
              }}
            />
            <Button
              title="Post"
              size="sm"
              disabled={!postText.trim()}
              onPress={() => {
                addPost(club.id, postText, false);
                setPostText('');
              }}
            />
          </View>
          {club.posts.map((post) => (
            <View key={post.id} style={{ gap: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Avatar name={post.authorName} color={post.authorColor} size={30} />
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{post.authorName}</Text>
                {post.isAnnouncement ? <Badge label="PINNED" color={colors.primary} /> : null}
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>{formatRelativeTime(post.createdAt)}</Text>
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 20 }}>{post.text}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}
