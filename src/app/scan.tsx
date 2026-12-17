import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Row, Section } from '../components/List';
import { SystemIcon } from '../components/SystemIcon';
import { createSimulatedAdapter, SCAN_STEPS, SCENARIOS, type SimulatedScenario } from '../lib/obd/simulator';
import { useScan } from '../lib/scan';
import { systemForCode } from '../lib/systems';
import { colors, radius, spacing, type } from '../theme';

export default function ScanScreen() {
  const { saveScan } = useScan();
  const [step, setStep] = useState<string | null>(null);

  const runScan = async (scenario: SimulatedScenario) => {
    setStep(SCAN_STEPS[0]);
    try {
      const result = await createSimulatedAdapter(scenario).scan(setStep);
      await saveScan(result);
      router.replace({ pathname: '/scan-results', params: { id: result.id, fresh: '1' } });
    } finally {
      setStep(null);
    }
  };

  if (step) return <ScanProgress step={step} />;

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
    </ScrollView>
  );
}

/** The scan as a short checklist, so the driver sees how close it is to done. */
function ScanProgress({ step }: { step: string }) {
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
                {active && <ActivityIndicator color={colors.accent} />}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, paddingBottom: spacing.xl },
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
  stepPending: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.textFaint },
  stepText: { ...type.body, color: colors.text, flex: 1 },
  stepTextPending: { color: colors.textFaint },
  progressHint: { ...type.footnote, color: colors.textMuted, marginTop: spacing.md },
});
