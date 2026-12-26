import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';

export function PaceXMark({ size = 36, showBg = true }: { size?: number; showBg?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="pxGrad1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FF7A3D" />
          <Stop offset="1" stopColor="#FF4500" />
        </LinearGradient>
        <LinearGradient id="pxGrad2" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor="#E63900" />
          <Stop offset="1" stopColor="#FF965A" />
        </LinearGradient>
      </Defs>
      {showBg ? <Rect x="0" y="0" width="64" height="64" rx="16" fill="#0B0D12" /> : null}
      {/* Kinetic X route ribbons */}
      <Path
        d="M15 47 L28 19 C29.4 16 32.8 15 35.6 16.5 L49 47 L39.5 47 L32 29.2 L24.2 47 Z"
        fill="url(#pxGrad1)"
        opacity={0.95}
      />
      <Path
        d="M15 17 L24.8 17 L49 47 L38.2 47 Z"
        fill="url(#pxGrad2)"
        opacity={0.85}
      />
      {/* Precision GPS apex dot */}
      <Circle cx="49" cy="17" r="4.8" fill="#B6F500" />
      <Circle cx="49" cy="17" r="8" fill="#B6F500" opacity={0.22} />
    </Svg>
  );
}

export function PaceXWordmark({
  size = 22,
  showIcon = true,
  color,
}: {
  size?: number;
  showIcon?: boolean;
  color?: string;
}) {
  const { colors } = useTheme();
  const textColor = color ?? colors.text;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Math.round(size * 0.36) }}>
      {showIcon ? <PaceXMark size={Math.round(size * 1.45)} /> : null}
      <Text
        style={{
          color: textColor,
          fontSize: size,
          fontWeight: '900',
          letterSpacing: -0.9,
        }}
      >
        Pace<Text style={{ color: '#FF5A1F' }}>X</Text>
      </Text>
    </View>
  );
}

export function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const scale = useRef(new Animated.Value(0.72)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const fadeOut = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 6, tension: 75, useNativeDriver: true }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(520),
      Animated.timing(fadeOut, {
        toValue: 0,
        duration: 320,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => onFinish());
  }, [fadeOut, onFinish, opacity, scale]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#090A0D',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        opacity: fadeOut,
      }}
    >
      <Animated.View
        style={{
          alignItems: 'center',
          gap: 16,
          opacity,
          transform: [{ scale }],
        }}
      >
        <PaceXMark size={84} />
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={{ color: '#F5F7FA', fontSize: 32, fontWeight: '900', letterSpacing: -1.2 }}>
            Pace<Text style={{ color: '#FF5A1F' }}>X</Text>
          </Text>
          <Text style={{ color: '#7D879A', fontSize: 12, fontWeight: '600', letterSpacing: 2.2 }}>
            EVERY EFFORT MEASURED
          </Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
