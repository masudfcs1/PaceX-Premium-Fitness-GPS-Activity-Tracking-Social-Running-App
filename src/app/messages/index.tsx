import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Avatar, Badge, Card, ScreenHeader } from '@/components/ui/Primitives';
import { formatRelativeTime } from '@/utils/format';

export default function MessagesListScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const conversations = useAppStore((s) => s.conversations);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Messages" subtitle="Direct & group threads" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        {conversations.map((conv) => {
          const last = conv.messages[conv.messages.length - 1];
          return (
            <Pressable key={conv.id} onPress={() => router.push(`/messages/${conv.id}`)}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={conv.title} color={conv.avatarColor} size={48} />
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
                      {conv.title}
                    </Text>
                    {last ? (
                      <Text style={{ color: colors.textMuted, fontSize: 11 }}>
                        {formatRelativeTime(last.createdAt)}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={{ color: colors.textSecondary, fontSize: 13 }} numberOfLines={1}>
                    {last ? last.text : 'Start a conversation'}
                  </Text>
                </View>
                {conv.unreadCount > 0 ? <Badge label={String(conv.unreadCount)} color={colors.primary} soft={false} /> : null}
              </Card>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
