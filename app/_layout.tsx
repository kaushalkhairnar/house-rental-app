import React, { useEffect, useRef } from 'react';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Sora_400Regular,
  Sora_500Medium,
  Sora_600SemiBold,
  Sora_700Bold,
  Sora_800ExtraBold,
} from '@expo-google-fonts/sora';
import * as SplashScreen from 'expo-splash-screen';
import { Text, TextInput } from 'react-native';
import { AppProvider, useApp } from '../context/AppContext';
import { AppLoader } from '../components/AppLoader';

// Prevent splash auto-hide while fonts are loading
SplashScreen.preventAutoHideAsync().catch(() => {});

// Set default font for React Native Text components globally
if ((Text as any).defaultProps == null) {
  (Text as any).defaultProps = {};
}
(Text as any).defaultProps.style = { fontFamily: 'Sora_400Regular' };

if ((TextInput as any).defaultProps == null) {
  (TextInput as any).defaultProps = {};
}
(TextInput as any).defaultProps.style = { fontFamily: 'Sora_400Regular' };

function GlobalLoaderBridge() {
  const pathname = usePathname();
  const { isLoading, loadingMessage, showLoader, hideLoader } = useApp();
  const prevPathRef = useRef<string | null>(null);
  const isLoadingRef = useRef(isLoading);

  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;

    if (prev === null || prev === pathname) return;
    if (pathname === '/' || pathname === '/onboarding') return;
    if (isLoadingRef.current) return;

    showLoader('Loading...');
    const timer = setTimeout(() => {
      hideLoader();
    }, 280);

    return () => {
      clearTimeout(timer);
    };
  }, [pathname, showLoader, hideLoader]);

  return <AppLoader visible={isLoading} message={loadingMessage} />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Sora_400Regular,
    Sora_500Medium,
    Sora_600SemiBold,
    Sora_700Bold,
    Sora_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="select-location" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="map-location" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="popular" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="search" options={{ animation: 'fade' }} />
          <Stack.Screen name="notifications" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="messages" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="edit-profile" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="property/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="booking/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="booking/add-card" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="review/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="chat/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="owner/login" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="owner/signup" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="owner/dashboard" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="owner/post-property" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="owner/property/[id]" options={{ animation: 'slide_from_right' }} />
        </Stack>
        <GlobalLoaderBridge />
      </AppProvider>
    </SafeAreaProvider>
  );
}
