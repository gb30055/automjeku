import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { CarProvider } from '../lib/car';
import { ScanProvider } from '../lib/scan';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <CarProvider>
      <ScanProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
          headerBackTitle: 'Kthehu',
        }}>
        <Stack.Screen name="index" options={{ title: 'AutoMjeku' }} />
        <Stack.Screen name="setup" options={{ title: 'Makina ime' }} />
        <Stack.Screen name="check" options={{ title: 'Kontrollo një kod' }} />
        <Stack.Screen name="code/[code]" options={{ title: 'Kodi i gabimit' }} />
        <Stack.Screen name="scan" options={{ title: 'Skanimi' }} />
        <Stack.Screen name="scan-results" options={{ title: 'Rezultati' }} />
      </Stack>
      </ScanProvider>
    </CarProvider>
  );
}
