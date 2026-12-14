import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { CarProvider } from '../lib/car';
import { colors } from '../theme';

export default function RootLayout() {
  return (
    <CarProvider>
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
      </Stack>
    </CarProvider>
  );
}
