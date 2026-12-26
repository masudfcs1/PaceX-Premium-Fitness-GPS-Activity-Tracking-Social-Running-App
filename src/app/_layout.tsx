import React, { useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { ToastHost } from '@/components/ui/ToastHost';
import { AnimatedSplash } from '@/components/animations/PaceXLogo';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
});

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="activity/[id]" />
        <Stack.Screen name="activity/create-summary" options={{ presentation: 'modal' }} />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="training" />
        <Stack.Screen name="achievements" />
        <Stack.Screen name="leaderboard" />
        <Stack.Screen name="clubs/[id]" />
        <Stack.Screen name="clubs/create" options={{ presentation: 'modal' }} />
        <Stack.Screen name="challenges/[id]" />
        <Stack.Screen name="route/[id]" />
        <Stack.Screen name="athlete/[id]" />
        <Stack.Screen name="messages/index" />
        <Stack.Screen name="messages/[id]" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="devices" />
        <Stack.Screen name="subscription" options={{ presentation: 'modal' }} />
        <Stack.Screen name="settings" />
      </Stack>
      <ToastHost />
      {showSplash ? <AnimatedSplash onFinish={() => setShowSplash(false)} /> : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <RootNavigator />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
