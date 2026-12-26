import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { Button, Card, InputField, ScreenHeader } from '@/components/ui/Primitives';
import { ForgotPasswordValues, forgotPasswordSchema } from '@/utils/validation';
import { useAppStore } from '@/store/useAppStore';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const showToast = useAppStore((s) => s.showToast);
  const [stage, setStage] = useState<'email' | 'otp' | 'done'>('email');
  const [otp, setOtp] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Reset Password" subtitle="Local OTP verification preview" />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        {stage === 'email' ? (
          <>
            <Text style={{ color: colors.textSecondary, fontSize: 15 }}>
              Enter your registered email address and we will issue a 6-digit verification code.
            </Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <InputField
                  label="Email Address"
                  placeholder="you@example.com"
                  icon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  error={errors.email?.message}
                />
              )}
            />
            <Button
              title="Send Verification Code"
              size="lg"
              fullWidth
              onPress={handleSubmit(() => {
                showToast('Demo OTP code: 123456', 'info');
                setStage('otp');
              })}
            />
          </>
        ) : stage === 'otp' ? (
          <Card style={{ gap: 14 }}>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>
              Enter 6-Digit OTP
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
              For this backend-free preview, use code <Text style={{ color: colors.accent, fontWeight: '700' }}>123456</Text>.
            </Text>
            <InputField
              label="Verification Code"
              placeholder="123456"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
            />
            <Button
              title="Verify Code"
              size="lg"
              fullWidth
              disabled={otp.length < 4}
              onPress={() => {
                showToast('Code verified locally!', 'success');
                setStage('done');
              }}
            />
          </Card>
        ) : (
          <Card style={{ gap: 14, alignItems: 'center', paddingVertical: 28 }}>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>
              Identity Verified
            </Text>
            <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
              Your local account access has been restored. Sign in to continue tracking.
            </Text>
            <Button title="Return to Sign In" onPress={() => router.replace('/(auth)/login')} />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}
