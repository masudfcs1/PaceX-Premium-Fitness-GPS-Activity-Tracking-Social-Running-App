import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, TextStyle, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { triggerHaptic } from '@/services/audio';

export function RecordingPulse({
  active,
  color = '#FF5A1F',
  size = 14,
}: {
  active: boolean;
  color?: string;
  size?: number;
}) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      pulse.stopAnimation();
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 950, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 950, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size * 1.9,
          height: size * 1.9,
          borderRadius: size,
          backgroundColor: color,
          opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.42, 0.05] }),
          transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1.25] }) }],
        }}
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
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    triggerHaptic(liked ? 'light' : 'medium');
    Animated.sequence([
      Animated.spring(scale, { toValue: 1.32, friction: 4, tension: 200, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={8}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={liked ? 'flame' : 'flame-outline'}
          size={20}
          color={liked ? activeColor : textColor}
        />
      </Animated.View>
      <Text style={{ color: liked ? activeColor : textColor, fontSize: 13, fontWeight: '700' }}>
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
  const anim = useRef(new Animated.Value(0)).current;
  const particles = React.useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        angle: (i / 18) * Math.PI * 2,
        dist: 60 + (i % 4) * 28,
        color: ['#FF5A1F', '#B6F500', '#38BDF8', '#F59E0B', '#A855F7'][i % 5],
        size: 6 + (i % 3) * 2,
      })),
    []
  );

  useEffect(() => {
    if (!active) return;
    anim.setValue(0);
    Animated.timing(anim, {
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
        <Animated.View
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
              { scale: anim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.4, 1.2, 0.7] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
