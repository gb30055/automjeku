import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { CarProvider } from '../lib/car';
import { ScanProvider } from '../lib/scan';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <CarProvider>
      <ScanProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerLargeTitleShadowVisible: false,
            headerTintColor: colors.accent,
            headerTitleStyle: { color: colors.text },
            headerLargeTitleStyle: { color: colors.text },
            contentStyle: { backgroundColor: colors.background },
            headerBackButtonDisplayMode: 'minimal',
          }}>
          <Stack.Screen name="index" options={{ title: 'AutoMjeku', headerLargeTitleEnabled: true }} />
          <Stack.Screen name="setup" options={{ title: 'Makina ime' }} />
          <Stack.Screen name="check" options={{ title: 'Kod nga mekaniku' }} />
          <Stack.Screen name="code/[code]" options={{ title: '' }} />
          <Stack.Screen name="scan" options={{ title: 'Skanimi' }} />
          <Stack.Screen
            name="scan-results"
            options={{ title: 'Rezultati', headerLargeTitleEnabled: true, headerBackVisible: false }}
          />
        </Stack>
      </ScanProvider>
    </CarProvider>
  );
}
