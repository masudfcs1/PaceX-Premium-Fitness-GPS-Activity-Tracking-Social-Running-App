import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeContext';
import { radius, shadowCard } from '@/theme/tokens';

export function ToastHost() {
  const toast = useAppStore((s) => s.toastMessage);
  const clearToast = useAppStore((s) => s.clearToast);
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => clearToast(), 2800);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  const toneColor =
    toast.tone === 'success'
      ? colors.success
      : toast.tone === 'warning'
        ? colors.warning
        : toast.tone === 'danger'
          ? colors.danger
          : colors.primary;

  const icon: keyof typeof Ionicons.glyphMap =
    toast.tone === 'success'
      ? 'checkmark-circle'
      : toast.tone === 'warning'
        ? 'warning'
        : toast.tone === 'danger'
          ? 'alert-circle'
          : 'information-circle';

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: Math.max(insets.top + 10, 18),
        left: 16,
        right: 16,
        alignItems: 'center',
        zIndex: 999,
      }}
    >
      <Animated.View
        key={toast.text}
        entering={FadeInUp.springify().damping(18).stiffness(260)}
        exiting={FadeOutUp.duration(180)}
      >
        <Pressable
          onPress={clearToast}
          style={[
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: 14,
              paddingVertical: 11,
              borderRadius: radius.pill,
              backgroundColor: isDark ? 'rgba(20, 24, 34, 0.96)' : 'rgba(13, 17, 25, 0.95)',
              borderWidth: 1,
              borderColor: `${toneColor}66`,
              maxWidth: 420,
            },
            shadowCard(true),
          ]}
        >
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: `${toneColor}24`,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={icon} size={16} color={toneColor} />
          </View>
          <Text style={{ color: '#F7F8FA', fontSize: 13, fontWeight: '600', paddingRight: 4 }} numberOfLines={2}>
            {toast.text}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
