import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/theme/ThemeContext';
import { radius, shadowCard, shadowGlow, spacing, typography } from '@/theme/tokens';
import { getInitials } from '@/utils/format';
import { triggerHaptic } from '@/services/audio';
import { ScalePressable } from '@/components/animations/Motion';

export function Card({
  children,
  style,
  padded = true,
  elevated = false,
  glowColor,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  elevated?: boolean;
  glowColor?: string;
}) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: elevated ? colors.surfaceHighlight : colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: glowColor ? `${glowColor}44` : colors.border,
          padding: padded ? spacing.lg : 0,
        },
        glowColor ? shadowGlow(glowColor, 14) : shadowCard(isDark),
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  disabled,
  fullWidth,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const isGradient = variant === 'primary' || variant === 'accent';
  const gradientColors: [string, string] =
    variant === 'accent' ? ['#C4FF14', '#9AE000'] : ['#FF7133', '#FF4500'];

  const bg =
    variant === 'danger'
      ? colors.danger
      : variant === 'secondary'
        ? colors.surfaceMuted
        : 'transparent';
  const fg =
    variant === 'accent'
      ? '#07080B'
      : variant === 'primary' || variant === 'danger'
        ? '#FFFFFF'
        : colors.text;
  const padV = size === 'sm' ? 9 : size === 'lg' ? 16 : 12;
  const padH = size === 'sm' ? 13 : size === 'lg' ? 24 : 18;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;

  const innerContent = loading ? (
    <ActivityIndicator size="small" color={fg} />
  ) : (
    <>
      {icon ? <Ionicons name={icon} size={fontSize + 2} color={fg} /> : null}
      <Text style={{ color: fg, fontSize, fontWeight: '700', letterSpacing: -0.2 }}>
        {title}
      </Text>
    </>
  );

  return (
    <ScalePressable
      onPress={() => {
        if (disabled || loading) return;
        onPress();
      }}
      haptic="light"
      disabled={disabled || loading}
      scaleTo={0.96}
      style={[
        {
          borderRadius: radius.pill,
          opacity: disabled ? 0.45 : 1,
          width: fullWidth ? '100%' : undefined,
        },
        !disabled && variant === 'primary' ? shadowGlow(colors.primary, 12) : undefined,
        !disabled && variant === 'accent' ? shadowGlow(colors.accent, 12) : undefined,
        style,
      ]}
    >
      {isGradient ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingVertical: padV,
            paddingHorizontal: padH,
            borderRadius: radius.pill,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: fullWidth ? '100%' : undefined,
          }}
        >
          {innerContent}
        </LinearGradient>
      ) : (
        <View
          style={{
            backgroundColor: bg,
            paddingVertical: padV,
            paddingHorizontal: padH,
            borderRadius: radius.pill,
            borderWidth: variant === 'ghost' || variant === 'secondary' ? 1 : 0,
            borderColor: variant === 'ghost' ? colors.borderStrong : colors.border,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: fullWidth ? '100%' : undefined,
          }}
        >
          {innerContent}
        </View>
      )}
    </ScalePressable>
  );
}

export function Badge({
  label,
  color,
  soft = true,
  icon,
}: {
  label: string;
  color?: string;
  soft?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useTheme();
  const c = color ?? colors.primary;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: radius.pill,
        backgroundColor: soft ? `${c}20` : c,
        borderWidth: soft ? 1 : 0,
        borderColor: soft ? `${c}36` : 'transparent',
      }}
    >
      {icon ? <Ionicons name={icon} size={12} color={soft ? c : '#07080B'} /> : null}
      <Text
        style={{
          color: soft ? c : '#07080B',
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.35,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  color,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  color?: string;
}) {
  const { colors } = useTheme();
  const activeColor = color ?? colors.primary;
  return (
    <ScalePressable
      onPress={onPress}
      haptic="light"
      scaleTo={0.95}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: radius.pill,
          backgroundColor: selected ? activeColor : colors.surfaceMuted,
          borderWidth: 1,
          borderColor: selected ? activeColor : colors.border,
        },
        selected ? shadowGlow(activeColor, 8) : undefined,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={14} color={selected ? '#FFFFFF' : colors.textSecondary} />
      ) : null}
      <Text
        style={{
          color: selected ? '#FFFFFF' : colors.text,
          fontSize: 13,
          fontWeight: selected ? '700' : '600',
        }}
      >
        {label}
      </Text>
    </ScalePressable>
  );
}

export function Avatar({
  name,
  color,
  size = 42,
  verified,
  ringColor,
}: {
  name: string;
  color: string;
  size?: number;
  verified?: boolean;
  ringColor?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, position: 'relative' }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${color}28`,
          borderWidth: ringColor ? 2.5 : 1.5,
          borderColor: ringColor ?? `${color}88`,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          style={{
            color,
            fontSize: Math.max(11, Math.round(size * 0.36)),
            fontWeight: '800',
            letterSpacing: -0.3,
          }}
        >
          {getInitials(name)}
        </Text>
      </View>
      {verified ? (
        <View
          style={{
            position: 'absolute',
            right: -1,
            bottom: -1,
            width: Math.max(14, Math.round(size * 0.34)),
            height: Math.max(14, Math.round(size * 0.34)),
            borderRadius: 99,
            backgroundColor: colors.accent,
            borderWidth: 2,
            borderColor: colors.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={Math.max(8, size * 0.2)} color="#07080B" />
        </View>
      ) : null}
    </View>
  );
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: spacing.md,
        },
        style,
      ]}
    >
      <Text style={[typography.h3, { color: colors.text }]}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            onAction();
          }}
          hitSlop={8}
        >
          <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  right,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.md,
        gap: spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
        {showBack ? (
          <ScalePressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            hitSlop={10}
            haptic="light"
            scaleTo={0.9}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: colors.surfaceMuted,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </ScalePressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={[typography.h2, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 1 }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {right}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }, style]} />;
}

export function ToggleRow({
  title,
  subtitle,
  value,
  onValueChange,
  icon,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
        {icon ? (
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              backgroundColor: value ? colors.primarySoft : colors.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name={icon}
              size={18}
              color={value ? colors.primary : colors.textSecondary}
            />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={[typography.bodySemibold, { color: colors.text }]}>{title}</Text>
          {subtitle ? (
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={(next) => {
          triggerHaptic('light');
          onValueChange(next);
        }}
        trackColor={{ false: colors.surfaceHighlight, true: colors.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

export function InputField({
  label,
  error,
  icon,
  containerStyle,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[{ gap: 6 }, containerStyle]}>
      {label ? (
        <Text
          style={[
            typography.caption,
            { color: focused ? colors.primary : colors.textSecondary, fontWeight: '600' },
          ]}
        >
          {label}
        </Text>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: focused ? colors.surface : colors.surfaceMuted,
          borderRadius: radius.md,
          borderWidth: 1.5,
          borderColor: error ? colors.danger : focused ? colors.primary : colors.border,
          paddingHorizontal: 14,
          minHeight: 48,
        }}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={focused ? colors.primary : colors.textMuted}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.textMuted}
          style={{
            flex: 1,
            color: colors.text,
            fontSize: 15,
            paddingVertical: 12,
          }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
      </View>
      {error ? (
        <Text style={{ color: colors.danger, fontSize: 12, fontWeight: '500' }}>{error}</Text>
      ) : null}
    </View>
  );
}

export function SkeletonBlock({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.85, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.38, { duration: 750, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surfaceHighlight,
        },
        animStyle,
        style,
      ]}
    />
  );
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl, gap: 12 }}>
      <View
        style={{
          width: 68,
          height: 68,
          borderRadius: 34,
          backgroundColor: colors.surfaceMuted,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={28} color={colors.textMuted} />
      </View>
      <Text style={[typography.h3, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
      <Text
        style={[
          typography.subhead,
          { color: colors.textSecondary, textAlign: 'center', maxWidth: 280 },
        ]}
      >
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} size="sm" style={{ marginTop: 4 }} />
      ) : null}
    </View>
  );
}
