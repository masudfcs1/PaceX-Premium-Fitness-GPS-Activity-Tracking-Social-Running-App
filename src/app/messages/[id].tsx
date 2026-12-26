import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Button, ScreenHeader } from '@/components/ui/Primitives';
import { formatRelativeTime } from '@/utils/format';

export default function ChatThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const conv = useAppStore((s) => s.conversations.find((c) => c.id === id));
  const userId = useAppStore((s) => s.user.id);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const [draft, setDraft] = useState('');

  if (!conv) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Chat" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title={conv.title}
        subtitle={conv.isGroup ? `${conv.memberCount ?? 1} members` : `@${conv.participantHandle ?? ''}`}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {conv.messages.map((m) => {
          const isMe = m.senderId === userId;
          return (
            <View
              key={m.id}
              style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                backgroundColor: isMe ? colors.primary : colors.surface,
                borderRadius: 18,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderWidth: isMe ? 0 : 1,
                borderColor: colors.border,
                gap: 3,
              }}
            >
              {!isMe && conv.isGroup ? (
                <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '700' }}>
                  {m.senderName}
                </Text>
              ) : null}
              <Text style={{ color: isMe ? '#FFFFFF' : colors.text, fontSize: 14, lineHeight: 19 }}>
                {m.text}
              </Text>
              <Text
                style={{
                  color: isMe ? 'rgba(255,255,255,0.72)' : colors.textMuted,
                  fontSize: 10,
                  alignSelf: 'flex-end',
                }}
              >
                {formatRelativeTime(m.createdAt)}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 16,
          paddingVertical: 12,
          paddingBottom: Math.max(insets.bottom + 8, 14),
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.bgElevated,
        }}
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message..."
          placeholderTextColor={colors.textMuted}
          style={{
            flex: 1,
            backgroundColor: colors.surfaceMuted,
            borderRadius: 999,
            paddingHorizontal: 16,
            paddingVertical: 11,
            color: colors.text,
            fontSize: 15,
          }}
        />
        <Button
          title="Send"
          size="sm"
          disabled={!draft.trim()}
          onPress={() => {
            sendMessage(conv.id, draft);
            setDraft('');
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
