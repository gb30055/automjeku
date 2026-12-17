import { Redirect, router } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Row, Section } from '../components/List';
import { StatusLamp } from '../components/StatusCard';
import { FUEL_LABELS, useCar } from '../lib/car';
import { useScan } from '../lib/scan';
import { overallStatus, STATUS_TEXT } from '../lib/status';
import { colors, radius, spacing, type } from '../theme';

export default function HomeScreen() {
  const { car, loading } = useCar();
  const { lastScan } = useScan();
  const insets = useSafeAreaInsets();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.textMuted} />
      </View>
    );
  }

  if (!car) return <Redirect href="/setup" />;

  const codeCount = lastScan?.codes.length ?? 0;
  const scannedOn = lastScan && new Date(lastScan.scannedAt).toLocaleDateString('sq-AL');

  return (
    <View style={styles.screen}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.container}>
        <View style={styles.car}>
          <View style={styles.carTexts}>
            <Text style={styles.carName}>
              {car.make} {car.model}
            </Text>
            <Text style={styles.carDetails}>
              {car.year} · {FUEL_LABELS[car.fuel]}
            </Text>
          </View>
          <Button label="Ndrysho" variant="plain" onPress={() => router.push('/setup')} />
        </View>

        {lastScan ? (
          <Section title="Skanimi i fundit">
            <Row
              title={STATUS_TEXT[overallStatus(lastScan)]}
              subtitle={`${codeCount === 0 ? 'Asnjë kod gabimi' : `${codeCount} ${codeCount === 1 ? 'kod gabimi' : 'kode gabimi'}`} · ${scannedOn}`}
              leading={<StatusLamp status={overallStatus(lastScan)} />}
              onPress={() => router.push('/scan-results')}
              hint="Hap rezultatin e skanimit të fundit"
            />
          </Section>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Ende pa diagnostikim</Text>
            <Text style={styles.emptyText}>
              Fute pajisjen AutoMjeku në prizën OBD nën timon, ndize makinën dhe skano. Zgjat rreth
              një minutë.
            </Text>
          </View>
        )}

        <Text style={styles.footnote}>
          AutoMjeku të ndihmon të kuptosh problemin para se të shkosh te mekaniku. Nuk e zëvendëson
          kontrollin profesional.
        </Text>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        <Button
          label={lastScan ? 'Skano përsëri' : 'Skano makinën'}
          hint="Lidhu me pajisjen AutoMjeku përmes Bluetooth"
          onPress={() => router.push('/scan')}
        />
        <Button
          label="Kam një kod nga mekaniku"
          variant="plain"
          hint="Shkruaj një kod gabimi që ta ka dhënë dikush tjetër"
          onPress={() => router.push('/check')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  container: { padding: spacing.md, gap: spacing.lg },
  car: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
  },
  carTexts: { flex: 1, gap: 2 },
  carName: { ...type.title2, color: colors.text },
  carDetails: { ...type.subhead, color: colors.textMuted },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl, paddingHorizontal: spacing.lg },
  emptyTitle: { ...type.headline, color: colors.text },
  emptyText: { ...type.subhead, color: colors.textMuted, textAlign: 'center' },
  footnote: { ...type.footnote, color: colors.textFaint, textAlign: 'center', paddingHorizontal: spacing.md },
  bottomBar: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.xs,
    backgroundColor: colors.background,
  },
});
