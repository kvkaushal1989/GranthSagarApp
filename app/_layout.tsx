import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  NotoSerifDevanagari_400Regular,
  NotoSerifDevanagari_600SemiBold,
} from '@expo-google-fonts/noto-serif-devanagari';
import { StyleSheet } from 'react-native';
import { ProgressProvider } from '../src/storage/ProgressContext';

export default function RootLayout(): React.JSX.Element {
  const [, fontError] = useFonts({
    NotoSerifDevanagari_400Regular,
    NotoSerifDevanagari_600SemiBold,
  });

  useEffect(() => {
    // Font fallback is handled automatically via theme tokens if custom font fails.
    void fontError;
  }, [fontError]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ProgressProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="book/[id]" />
            <Stack.Screen name="reader/[id]/[section]" />
            <Stack.Screen name="pdf/[bookId]" />
          </Stack>
        </ProgressProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
