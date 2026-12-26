import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { Button, InputField, ScreenHeader } from '@/components/ui/Primitives';
import { RegisterFormValues, registerSchema } from '@/utils/validation';
import { useAppStore } from '@/store/useAppStore';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const registerLocal = useAppStore((s) => s.registerLocal);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', handle: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerLocal({ name: data.name, handle: data.handle, email: data.email });
    router.replace('/(auth)/onboarding');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Create Account" subtitle="Step 1 · Athlete identity" />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <InputField
              label="Full Name"
              placeholder="Alex Morgan"
              icon="person-outline"
              value={value}
              onChangeText={onChange}
              error={errors.name?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="handle"
          render={({ field: { onChange, value } }) => (
            <InputField
              label="Username"
              placeholder="alexmorgan"
              icon="at-outline"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
              error={errors.handle?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <InputField
              label="Email"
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
              placeholder="Min 6 characters"
              icon="lock-closed-outline"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <InputField
              label="Confirm Password"
              placeholder="Re-enter password"
              icon="shield-checkmark-outline"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <Button
          title="Continue to Profile Setup"
          size="lg"
          fullWidth
          icon="arrow-forward"
          onPress={handleSubmit(onSubmit)}
          style={{ marginTop: 8 }}
        />
        <Pressable onPress={() => router.back()} style={{ alignItems: 'center', marginTop: 6 }}>
          <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
            Already registered? <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
