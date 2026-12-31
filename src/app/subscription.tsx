import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Badge, Button, Card, Chip, ScreenHeader } from '@/components/ui/Primitives';
import { FadeInSlide } from '@/components/animations/Motion';

const PRO_FEATURES = [
  'Advanced pace, load & VO₂ trend analytics',
  'Personalized marathon & cycling training plans',
  'Full segment comparison & ranking history',
  'Offline topographic & terrain map caching',
  'Custom weekly, monthly & annual targets',
  'Priority anti-cheat verified leaderboard status',
];

export default function SubscriptionScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const sub = useAppStore((s) => s.subscription);
  const upgrade = useAppStore((s) => s.upgradeSubscription);
  const cancel = useAppStore((s) => s.cancelSubscription);
  const showToast = useAppStore((s) => s.showToast);
  const [plan, setPlan] = useState<'pro_annual' | 'pro_monthly'>('pro_annual');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="PaceX Pro" subtitle="Local subscription entitlement preview" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 44, gap: 16 }}>
        <FadeInSlide>
          <LinearGradient
            colors={['#FF6E30', '#CC3300', '#1A0D0A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 24,
              padding: 24,
              gap: 12,
              borderWidth: 1,
              borderColor: 'rgba(255, 110, 48, 0.45)',
            }}
          >
            <View style={{ alignSelf: 'flex-start' }}>
              <Badge label="14-DAY FREE TRIAL" color="#B6F500" soft={false} />
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 30, lineHeight: 35, fontWeight: '900', letterSpacing: -0.9 }}>
              Train like an elite athlete.
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 14, lineHeight: 20 }}>
              Unlock deep performance analytics, structured training plans, and pro segment breakdowns.
            </Text>
          </LinearGradient>
        </FadeInSlide>

        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Everything in PaceX Pro
          </Text>
          {PRO_FEATURES.map((f) => (
            <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="checkmark-circle" size={18} color={colors.accent} />
              <Text style={{ color: colors.textSecondary, fontSize: 14, flex: 1 }}>{f}</Text>
            </View>
          ))}
        </Card>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
          <Chip
            label="Annual · $59.99/yr (Save 40%)"
            selected={plan === 'pro_annual'}
            onPress={() => setPlan('pro_annual')}
          />
          <Chip
            label="Monthly · $8.99/mo"
            selected={plan === 'pro_monthly'}
            onPress={() => setPlan('pro_monthly')}
          />
        </View>

        {sub.tier === 'pro' ? (
          <Card style={{ gap: 10, borderColor: colors.accent }}>
            <Badge label={sub.isTrial ? 'TRIAL ACTIVE' : 'PRO ACTIVE'} color={colors.accent} />
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
              Plan: {sub.planId === 'pro_annual' ? 'Annual Pro' : 'Monthly Pro'}
            </Text>
            <Button title="Switch Back to Free" variant="secondary" onPress={cancel} />
          </Card>
        ) : (
          <View style={{ gap: 10 }}>
            <Button
              title="Start 14-Day Free Trial"
              size="lg"
              fullWidth
              icon="sparkles"
              onPress={() => upgrade(plan, true)}
            />
            <Button
              title="Restore Purchases"
              variant="ghost"
              fullWidth
              onPress={() => showToast('No previous store receipts found (local mode)', 'info')}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
