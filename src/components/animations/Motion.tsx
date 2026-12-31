import React, { useEffect, useRef } from 'react';
import {
  Animated as RNAnimated,
  Pressable,
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic } from '@/services/audio';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ScalePressable({
  children,
  onPress,
  onLongPress,
  disabled,
  scaleTo = 0.965,
  haptic,
  style,
  hitSlop,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  scaleTo?: number;
  haptic?: 'light' | 'medium' | 'heavy' | 'success';
  style?: StyleProp<ViewStyle>;
  hitSlop?: number;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      disabled={disabled}
      hitSlop={hitSlop}
      onPressIn={() => {
        scale.value = withSpring(scaleTo, { damping: 18, stiffness: 380, mass: 0.6 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 280, mass: 0.7 });
      }}
      onPress={() => {
        if (disabled) return;
        if (haptic) triggerHaptic(haptic);
        onPress?.();
      }}
      onLongPress={onLongPress}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}

export function FadeInSlide({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(380).springify().damping(20).stiffness(180)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function RecordingPulse({
  active,
  color = '#FF5A1F',
  size = 14,
}: {
  active: boolean;
  color?: string;
  size?: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      progress.value = withTiming(0, { duration: 200 });
      return;
    }
    progress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 920, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 920, easing: Easing.in(Easing.cubic) })
      ),
      -1,
      false
    );
  }, [active, progress]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.48 - progress.value * 0.42,
    transform: [{ scale: 0.72 + progress.value * 0.78 }],
  }));

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size * 1.9,
            height: size * 1.9,
            borderRadius: size,
            backgroundColor: color,
          },
          haloStyle,
        ]}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function LikeHeartButton({
  liked,
  count,
  onPress,
  activeColor = '#FF5A1F',
  textColor,
}: {
  liked: boolean;
  count: number;
  onPress: () => void;
  activeColor?: string;
  textColor: string;
}) {
  const scale = useSharedValue(1);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    triggerHaptic(liked ? 'light' : 'medium');
    scale.value = withSequence(
      withSpring(1.36, { damping: 10, stiffness: 360 }),
      withSpring(1, { damping: 12, stiffness: 220 })
    );
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={8}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
    >
      <Animated.View style={iconStyle}>
        <Ionicons
          name={liked ? 'flame' : 'flame-outline'}
          size={20}
          color={liked ? activeColor : textColor}
        />
      </Animated.View>
      <Text
        style={{
          color: liked ? activeColor : textColor,
          fontSize: 13,
          fontWeight: '700',
          fontVariant: ['tabular-nums'],
        }}
      >
        {count}
      </Text>
    </Pressable>
  );
}

export function AnimatedCounter({
  value,
  decimals = 0,
  suffix = '',
  style,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  style?: TextStyle;
}) {
  const [display, setDisplay] = React.useState(value);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const start = display;
    const end = value;
    const startTs = Date.now();
    const duration = 520;

    const tick = () => {
      const p = Math.min(1, (Date.now() - startTs) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + (end - start) * eased);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      }
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current != null) cancelAnimationFrame(animRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <Text style={style}>
      {display.toFixed(decimals)}
      {suffix}
    </Text>
  );
}

export function ConfettiBurst({ active }: { active: boolean }) {
  const anim = useRef(new RNAnimated.Value(0)).current;
  const particles = React.useMemo(
    () =>
      Array.from({ length: 20 }).map((_, i) => ({
        angle: (i / 20) * Math.PI * 2,
        dist: 64 + (i % 4) * 28,
        color: ['#FF5A1F', '#B6F500', '#38BDF8', '#F59E0B', '#A855F7'][i % 5],
        size: 6 + (i % 3) * 2,
      })),
    []
  );

  useEffect(() => {
    if (!active) return;
    anim.setValue(0);
    RNAnimated.timing(anim, {
      toValue: 1,
      duration: 950,
      useNativeDriver: true,
    }).start();
  }, [active, anim]);

  if (!active) return null;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: '50%',
        top: 120,
        width: 1,
        height: 1,
        zIndex: 99,
      }}
    >
      {particles.map((p, idx) => (
        <RNAnimated.View
          key={idx}
          style={{
            position: 'absolute',
            width: p.size,
            height: p.size,
            borderRadius: p.size / 2,
            backgroundColor: p.color,
            opacity: anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
            transform: [
              {
                translateX: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, Math.cos(p.angle) * p.dist],
                }),
              },
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, Math.sin(p.angle) * p.dist + 40],
                }),
              },
              { scale: anim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1.25, 0.7] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
