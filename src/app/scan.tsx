import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { Row, Section } from '../components/List';
import { SystemIcon } from '../components/SystemIcon';
import { ScanFailed } from '../components/ScanFailed';
import { createSimulatedAdapter, FAILURE_SCENARIOS, SCAN_STEPS, SCENARIOS, type SimulatedScenario } from '../lib/obd/simulator';
import { ScanError, type ScanFailure } from '../lib/obd/types';
import { useScan } from '../lib/scan';
import { systemForCode } from '../lib/systems';
import { colors, radius, spacing, type } from '../theme';

export default function ScanScreen() {
  const { saveScan } = useScan();
  const [step, setStep] = useState<string | null>(null);

  const [failure, setFailure] = useState<{ reason: ScanFailure; scenario: SimulatedScenario } | null>(null);
  const running = useRef<AbortController | null>(null);

  // Leaving the screen, by button, gesture or system back, stops the scan.
  useEffect(() => () => running.current?.abort(), []);

  const runScan = async (scenario: SimulatedScenario) => {
    const controller = new AbortController();
    running.current = controller;
    setFailure(null);
    setStep(SCAN_STEPS[0]);
    try {
      const result = await createSimulatedAdapter(scenario).scan(setStep, controller.signal);
      await saveScan(result);
      if (controller.signal.aborted) return;
      router.replace({ pathname: '/scan-results', params: { id: result.id, fresh: '1' } });
    } catch (error) {
      if (controller.signal.aborted) return;
      setFailure({ reason: error instanceof ScanError ? error.reason : 'interrupted', scenario });
      setStep(null);
    }
  };

  const cancel = () => {
    running.current?.abort();
    setStep(null);
  };

  if (failure) {
    return <ScanFailed reason={failure.reason} onRetry={() => runScan(failure.scenario)} onClose={() => setFailure(null)} />;
  }
  if (step) return <ScanProgress step={step} onCancel={cancel} />;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Section
        title="Zgjidh një makinë provë"
        footer="Lidhja me pajisjen vjen së shpejti. Deri atëherë, këto makina provë tregojnë si funksionon skanimi.">
        {SCENARIOS.map((scenario) => (
          <Row
            key={scenario.id}
            title={scenario.name}
            subtitle={scenario.description}
            leading={
              <View style={styles.iconSlot}>
                {scenario.codes[0] ? (
                  <SystemIcon system={systemForCode(scenario.codes[0])} size={40} />
                ) : (
                  <Text style={styles.okMark}>✓</Text>
                )}
              </View>
            }
            onPress={() => runScan(scenario)}
          />
        ))}
      </Section>
      <Section title="Kur skanimi dështon">
        {FAILURE_SCENARIOS.map((scenario) => (
          <Row key={scenario.id} title={scenario.name} subtitle={scenario.description} onPress={() => runScan(scenario)} />
        ))}
      </Section>
    </ScrollView>
  );
}

/** The scan as a short checklist, so the driver sees how close it is to done. */
function ScanProgress({ step, onCancel }: { step: string; onCancel: () => void }) {
  const current = Math.max(0, SCAN_STEPS.indexOf(step));
  return (
    <View style={styles.progress}>
      <Text style={styles.progressTitle}>Duke skanuar makinën</Text>
      <Text style={styles.progressCount} accessibilityLiveRegion="polite">
        Hapi {current + 1} nga {SCAN_STEPS.length}
      </Text>
      <View style={styles.steps}>
        {SCAN_STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <View key={label} style={styles.stepRow}>
              <View style={styles.stepMarker}>
                {done && <Text style={styles.stepDone}>✓</Text>}
                {active && <ActivityIndicator color={colors.text} />}
                {!done && !active && <View style={styles.stepPending} />}
              </View>
              <Text style={[styles.stepText, !done && !active && styles.stepTextPending]}>
                {label.replace('…', '')}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.progressHint}>Mbaje makinën ndezur dhe telefonin afër.</Text>
      <Button label="Anulo skanimin" variant="secondary" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, paddingBottom: spacing.xl, gap: spacing.lg },
  iconSlot: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  okMark: { fontSize: 24, fontWeight: '800', color: colors.ok },
  progress: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  progressTitle: { ...type.title1, color: colors.text },
  progressCount: { ...type.subhead, color: colors.textMuted },
  steps: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepMarker: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  stepDone: { fontSize: 20, fontWeight: '800', color: colors.ok },
  stepPending: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.decorative },
  stepText: { ...type.body, color: colors.text, flex: 1 },
  stepTextPending: { color: colors.textMuted },
  progressHint: { ...type.footnote, color: colors.textMuted, marginVertical: spacing.md },
});
