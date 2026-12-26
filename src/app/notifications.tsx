import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Button, Card, ScreenHeader } from '@/components/ui/Primitives';
import { formatRelativeTime } from '@/utils/format';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const notifications = useAppStore((s) => s.notifications);
  const markRead = useAppStore((s) => s.markNotificationRead);
  const markAllRead = useAppStore((s) => s.markAllNotificationsRead);

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : 'All caught up'}
        right={
          unread > 0 ? (
            <Button title="Mark All" size="sm" variant="secondary" onPress={markAllRead} />
          ) : null
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {notifications.map((n) => (
          <Pressable
            key={n.id}
            onPress={() => {
              markRead(n.id);
              if (n.targetRoute) router.push(n.targetRoute as never);
            }}
          >
            <Card
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 12,
                borderColor: n.read ? colors.border : `${colors.primary}55`,
                backgroundColor: n.read ? colors.surface : colors.primarySoft,
              }}
            >
              <Avatar name={n.actorName} color={n.actorColor} size={40} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>{n.title}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{n.body}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>{formatRelativeTime(n.createdAt)}</Text>
              </View>
              {!n.read ? (
                <View style={{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: colors.primary, marginTop: 6 }} />
              ) : null}
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
