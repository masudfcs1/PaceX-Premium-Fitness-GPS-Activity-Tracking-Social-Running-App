import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { PaceXWordmark } from '@/components/animations/PaceXLogo';
import { FadeInSlide } from '@/components/animations/Motion';
import { Button } from '@/components/ui/Primitives';
import { useAppStore } from '@/store/useAppStore';

const SLIDES = [
  {
    eyebrow: 'PRECISION GPS TRACKING',
    title: 'Every mile,\nbeautifully mapped.',
    body: 'Track runs, rides, hikes, swims, and gym sessions with live route drawing, splits, elevation curves, and offline reliability.',
    accent: '#FF5A1F',
  },
  {
    eyebrow: 'ANALYTICS & TRAINING',
    title: 'Train smarter.\nBreak your limits.',
    body: 'Visual pace progression, consistency heatmaps, adaptive weekly targets, and personal record celebrations built for progress.',
    accent: '#B6F500',
  },
  {
    eyebrow: 'GLOBAL COMMUNITY',
    title: 'Compete together.\nGo further.',
    body: 'Join local clubs, climb segment leaderboards, conquer monthly challenges, and share every milestone with fellow athletes.',
    accent: '#38BDF8',
  },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const [idx, setIdx] = useState(0);
  const loginLocal = useAppStore((s) => s.loginLocal);
  const slide = SLIDES[idx];

  return (
    <LinearGradient
      colors={['#090A0D', '#11141C', '#090A0D']}
      style={{ flex: 1, paddingTop: Math.max(insets.top, 20), paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', padding: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <PaceXWordmark size={22} color="#F5F7FA" />
          <Pressable
            onPress={() => {
              loginLocal('alex@pacex.app');
              router.replace('/(tabs)');
            }}
          >
            <Text style={{ color: '#9EA8B8', fontSize: 14, fontWeight: '600' }}>Skip</Text>
          </Pressable>
        </View>

        {/* Editorial vector route illustration */}
        <View
          style={{
            height: 270,
            marginVertical: 20,
            borderRadius: 28,
            backgroundColor: '#121620',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.08)',
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 360 270">
            {/* Subtle elevation contours */}
            <Path d="M 0 180 Q 120 120, 220 165 T 360 110" stroke="#242C3D" strokeWidth={1.5} fill="none" />
            <Path d="M 0 210 Q 130 155, 240 198 T 360 148" stroke="#1E2534" strokeWidth={1.5} fill="none" />
            <Path d="M 0 130 Q 100 85, 200 120 T 360 72" stroke="#1B212E" strokeWidth={1.2} fill="none" />
            {/* Hero kinetic route ribbon */}
            <Path
              d="M 42 208 C 92 180, 96 92, 168 112 C 232 130, 232 206, 286 130 C 304 102, 316 80, 326 68"
              stroke={slide.accent}
              strokeWidth={14}
              opacity={0.16}
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M 42 208 C 92 180, 96 92, 168 112 C 232 130, 232 206, 286 130 C 304 102, 316 80, 326 68"
              stroke={slide.accent}
              strokeWidth={4.5}
              fill="none"
              strokeLinecap="round"
            />
            <Circle cx="42" cy="208" r="7" fill="#B6F500" stroke="#090A0D" strokeWidth={2.5} />
            <Circle cx="326" cy="68" r="14" fill={slide.accent} opacity={0.25} />
            <Circle cx="326" cy="68" r="7" fill={slide.accent} stroke="#FFFFFF" strokeWidth={2.5} />
          </Svg>
          <View
            style={{
              position: 'absolute',
              left: 18,
              top: 18,
              backgroundColor: 'rgba(9,10,13,0.72)',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: `${slide.accent}55`,
            }}
          >
            <Text style={{ color: slide.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 }}>
              {slide.eyebrow}
            </Text>
          </View>
        </View>

        <FadeInSlide key={idx} style={{ gap: 20 }}>
          <View style={{ gap: 10 }}>
            <Text style={{ color: '#F7F8FA', fontSize: 34, lineHeight: 39, fontWeight: '800', letterSpacing: -1 }}>
              {slide.title}
            </Text>
            <Text style={{ color: '#A1ACBE', fontSize: 15, lineHeight: 22 }}>{slide.body}</Text>
          </View>

          {/* Animated dots */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {SLIDES.map((_, i) => (
              <Pressable
                key={i}
                onPress={() => setIdx(i)}
                style={{
                  height: 6,
                  width: i === idx ? 28 : 8,
                  borderRadius: 3,
                  backgroundColor: i === idx ? slide.accent : '#2A3040',
                }}
              />
            ))}
          </View>

          <View style={{ gap: 12, marginTop: 6 }}>
            {idx < SLIDES.length - 1 ? (
              <Button
                title="Next"
                size="lg"
                fullWidth
                icon="arrow-forward"
                onPress={() => setIdx((p) => p + 1)}
              />
            ) : (
              <Button
                title="Create Free Account"
                size="lg"
                fullWidth
                icon="sparkles-outline"
                onPress={() => router.push('/(auth)/register')}
              />
            )}
            <Button
              title="I Already Have an Account"
              variant="ghost"
              size="lg"
              fullWidth
              onPress={() => router.push('/(auth)/login')}
              style={{ borderColor: '#2E3446' }}
            />
          </View>
        </FadeInSlide>
      </ScrollView>
    </LinearGradient>
  );
}
