import { Redirect, router } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { StatusCard } from '../components/StatusCard';
import { FUEL_LABELS, useCar } from '../lib/car';
import { useScan } from '../lib/scan';
import { overallStatus } from '../lib/status';
import { colors, radius, spacing } from '../theme';

export default function HomeScreen() {
  const { car, loading } = useCar();
  const { lastScan } = useScan();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!car) return <Redirect href="/setup" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Makina ime</Text>
        <Text style={styles.carName}>
          {car.make} {car.model}
        </Text>
        <Text style={styles.carDetails}>
          {car.year} · {FUEL_LABELS[car.fuel]}
        </Text>
        {!lastScan && <Text style={styles.status}>Ende pa diagnostikim</Text>}
        <Text style={styles.link} accessibilityRole="link" onPress={() => router.push('/setup')}>
          Ndrysho makinën
        </Text>
      </View>

      {lastScan && (
        <View style={styles.lastScan}>
          <StatusCard
            status={overallStatus(lastScan)}
            detail={`Skanimi i fundit: ${new Date(lastScan.scannedAt).toLocaleDateString('sq-AL')}`}
          />
          <Text
            style={styles.link}
            accessibilityRole="link"
            onPress={() => router.push('/scan-results')}>
            Shiko rezultatin e fundit
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <Button
          label="Skano me pajisjen"
          hint="Lidhu me pajisjen AutoMjeku përmes Bluetooth"
          onPress={() => router.push('/scan')}
        />
        <Button
          label="Kontrollo pa pajisje"
          variant="secondary"
          hint="Shkruaj një kod gabimi që ta ka dhënë mekaniku"
          onPress={() => router.push('/check')}
        />
      </View>

      <Text style={styles.footnote}>
        AutoMjeku të ndihmon të kuptosh problemin para se të shkosh te mekaniku. Nuk e zëvendëson
        kontrollin profesional.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: spacing.md, gap: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardLabel: { fontSize: 13, color: colors.textMuted, textTransform: 'uppercase' },
  carName: { fontSize: 24, fontWeight: '700', color: colors.text },
  carDetails: { fontSize: 16, color: colors.textMuted },
  status: { marginTop: spacing.sm, fontSize: 15, color: colors.text },
  link: { marginTop: spacing.sm, fontSize: 15, color: colors.primary, fontWeight: '600' },
  lastScan: { gap: spacing.xs },
  actions: { gap: spacing.sm + 4 },
  footnote: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
});
