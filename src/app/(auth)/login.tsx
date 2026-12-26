import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { Button, InputField, ScreenHeader } from '@/components/ui/Primitives';
import { PaceXWordmark } from '@/components/animations/PaceXLogo';
import { LoginFormValues, loginSchema } from '@/utils/validation';
import { useAppStore } from '@/store/useAppStore';

export default function LoginScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const loginLocal = useAppStore((s) => s.loginLocal);
  const showToast = useAppStore((s) => s.showToast);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'alex@pacex.app', password: 'password123' },
  });

  const onSubmit = (data: LoginFormValues) => {
    setSubmitting(true);
    setTimeout(() => {
      loginLocal(data.email);
      setSubmitting(false);
      router.replace('/(tabs)');
    }, 320);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Sign In" />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 22 }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 10, marginTop: 8 }}>
          <PaceXWordmark size={26} />
          <Text style={{ color: colors.textSecondary, fontSize: 15 }}>
            Welcome back. All your activities stay securely cached offline on this device.
          </Text>
        </View>

        <View style={{ gap: 14 }}>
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
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <InputField
                label="Password"
                placeholder="Enter password"
                icon="lock-closed-outline"
                secureTextEntry
                value={value}
                onChangeText={onChange}
                error={errors.password?.message}
              />
            )}
          />
          <Pressable
            onPress={() => router.push('/(auth)/forgot-password')}
            style={{ alignSelf: 'flex-end' }}
          >
            <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>
              Forgot password?
            </Text>
          </Pressable>
        </View>

        <Button
          title="Sign In to PaceX"
          size="lg"
          fullWidth
          loading={submitting}
          onPress={handleSubmit(onSubmit)}
        />

        <View style={{ gap: 10, marginTop: 4 }}>
          <Text style={{ color: colors.textMuted, fontSize: 12, textAlign: 'center', fontWeight: '600' }}>
            OR CONTINUE WITH (LOCAL PREVIEW)
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Google"
              variant="secondary"
              icon="logo-google"
              style={{ flex: 1 }}
              onPress={() => {
                showToast('Signed in with Google preview', 'success');
                loginLocal('alex@gmail.com');
                router.replace('/(tabs)');
              }}
            />
            <Button
              title="Apple"
              variant="secondary"
              icon="logo-apple"
              style={{ flex: 1 }}
              onPress={() => {
                showToast('Signed in with Apple preview', 'success');
                loginLocal('alex@icloud.com');
                router.replace('/(tabs)');
              }}
            />
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/register')}
          style={{ marginTop: 12, alignItems: 'center' }}
        >
          <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
            New to PaceX?{' '}
            <Text style={{ color: colors.primary, fontWeight: '700' }}>Create an account</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
