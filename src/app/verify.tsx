import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { ScanFailed } from '../components/ScanFailed';
import { createSimulatedAdapter, CLEAR_STEPS, scenarioById } from '../lib/obd/simulator';
import { ScanError, type ScanFailure } from '../lib/obd/types';
import { useScan } from '../lib/scan';
import { colors, radius, spacing, type } from '../theme';

/** Clear the codes after a repair, then read them again: if they come back, the fault is still there. */
export default function VerifyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { scanById, saveScan } = useScan();
  const scan = scanById(id ?? '');
  const [step, setStep] = useState<string | null>(null);

  const [failure, setFailure] = useState<ScanFailure | null>(null);
  const running = useRef<AbortController | null>(null);
  const scenario = scenarioById(scan?.scenarioId);

  useEffect(() => () => running.current?.abort(), []);

  const run = async () => {
    if (!scenario) return;
    const controller = new AbortController();
    running.current = controller;
    setFailure(null);
    setStep(CLEAR_STEPS[0]);
    try {
      const check = await createSimulatedAdapter(scenario).clearAndRescan(setStep, controller.signal);
      await saveScan(check);
      if (controller.signal.aborted) return;
      router.replace({ pathname: '/scan-results', params: { id: check.id, fresh: '1' } });
    } catch (error) {
      if (controller.signal.aborted) return;
      setFailure(error instanceof ScanError ? error.reason : 'interrupted');
      setStep(null);
    }
  };

  if (failure) {
    return (
      <ScanFailed
        reason={failure}
        note="Kodet mund të jenë fshirë tashmë, prandaj lexoji përsëri para se t’i besosh rezultatit."
        onRetry={run}
        onClose={() => router.back()}
      />
    );
  }

  if (step) {
    const current = Math.max(0, CLEAR_STEPS.indexOf(step));
    return (
      <View style={styles.progress}>
        <ActivityIndicator size="large" color={colors.text} />
        <Text style={styles.progressTitle} accessibilityLiveRegion="polite">
          {step.replace('…', '')}
        </Text>
        <Text style={styles.muted}>
          Hapi {current + 1} nga {CLEAR_STEPS.length}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Text style={styles.title}>A u rregullua vërtet?</Text>
      <Text style={styles.body}>
        Pasi mekaniku e kreu riparimin, fshiji kodet dhe lëre AutoMjeku t’i lexojë përsëri. Nëse
        kodi kthehet, problemi nuk është rregulluar. Nëse nuk kthehet, rikontrollo pas disa ditësh ngasje
        para se ta quash riparimin të suksesshëm.
      </Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Para se të fillosh</Text>
        <Text style={styles.body}>• Makina ndezur dhe pajisja e lidhur</Text>
        <Text style={styles.body}>• Riparimi i përfunduar</Text>
        <Text style={styles.note}>
          Disa probleme shfaqen vetëm pas disa ditësh ngasje. Skano përsëri pas një jave për siguri.
        </Text>
      </View>
      <Button label="Fshi kodet dhe rikontrollo" onPress={run} disabled={!scenario} />
      <Button label="Anulo" variant="plain" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  title: { ...type.title1, color: colors.text },
  body: { ...type.body, color: colors.text },
  muted: { ...type.subhead, color: colors.textMuted },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm, marginVertical: spacing.sm },
  cardTitle: { ...type.headline, color: colors.text },
  note: { ...type.footnote, color: colors.textMuted, marginTop: spacing.xs },
  progress: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg, backgroundColor: colors.background },
  progressTitle: { ...type.title2, color: colors.text, textAlign: 'center' },
});
