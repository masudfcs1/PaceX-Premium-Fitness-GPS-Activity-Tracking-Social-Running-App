import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeContext';
import { shadowCard } from '@/theme/tokens';
import { triggerHaptic } from '@/services/audio';
import { useAppStore } from '@/store/useAppStore';

interface MinimalTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  emitter: {
    emit: (options: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
}

const TAB_CONFIG: Record<
  string,
  { label: string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }
> = {
  index: { label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  maps: { label: 'Maps', icon: 'map-outline', activeIcon: 'map' },
  record: { label: 'Record', icon: 'radio-button-on', activeIcon: 'radio-button-on' },
  groups: { label: 'Groups', icon: 'people-outline', activeIcon: 'people' },
  profile: { label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
};

export function CustomTabBar({ state, emitter, navigateToTab }: MinimalTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const recordingDraft = useAppStore((s) => s.recordingDraft);
  const isRecording = Boolean(recordingDraft && !recordingDraft.paused);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 12 : 10),
        paddingHorizontal: 14,
      }}
    >
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-around',
            height: 68,
            borderRadius: 34,
            backgroundColor: colors.tabBarBg,
            borderWidth: 1,
            borderColor: colors.tabBarBorder,
            paddingHorizontal: 8,
          },
          shadowCard(isDark),
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const cfg = TAB_CONFIG[route.name] ?? {
            label: route.name,
            icon: 'ellipse-outline' as const,
            activeIcon: 'ellipse' as const,
          };

          const onPress = () => {
            triggerHaptic(route.name === 'record' ? 'medium' : 'light');
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          if (route.name === 'record') {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={({ pressed }) => ({
                  marginTop: -24,
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ scale: pressed ? 0.92 : 1 }],
                })}
              >
                <LinearGradient
                  colors={isRecording ? ['#B6F500', '#7FC900'] : ['#FF7A3D', '#FF4500']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    {
                      width: 60,
                      height: 60,
                      borderRadius: 30,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 4,
                      borderColor: colors.bg,
                    },
                    shadowCard(true),
                  ]}
                >
                  <Ionicons
                    name={isRecording ? 'pause' : 'disc-outline'}
                    size={28}
                    color={isRecording ? '#090A0D' : '#FFFFFF'}
                  />
                </LinearGradient>
                <Text
                  style={{
                    color: isFocused ? colors.primary : colors.textMuted,
                    fontSize: 10,
                    fontWeight: '700',
                    marginTop: 2,
                  }}
                >
                  {isRecording ? 'Live' : 'Record'}
                </Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                gap: 3,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: isFocused ? colors.primarySoft : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons
                  name={isFocused ? cfg.activeIcon : cfg.icon}
                  size={20}
                  color={isFocused ? colors.primary : colors.textMuted}
                />
              </View>
              <Text
                style={{
                  color: isFocused ? colors.primary : colors.textMuted,
                  fontSize: 10,
                  fontWeight: isFocused ? '700' : '600',
                }}
              >
                {cfg.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
