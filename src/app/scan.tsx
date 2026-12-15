import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { createSimulatedAdapter, SCENARIOS, type SimulatedScenario } from '../lib/obd/simulator';
import { useScan } from '../lib/scan';
import { colors, radius, spacing } from '../theme';

export default function ScanScreen() {
  const { saveScan } = useScan();
  const [step, setStep] = useState<string | null>(null);

  const runScan = async (scenario: SimulatedScenario) => {
    setStep('Duke filluar…');
    try {
      const result = await createSimulatedAdapter(scenario).scan(setStep);
      await saveScan(result);
      router.replace('/scan-results');
    } finally {
      setStep(null);
    }
  };

  if (step) {
    return (
      <View style={styles.progress}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.progressText} accessibilityLiveRegion="polite">
          {step}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Modaliteti demo</Text>
        <Text style={styles.bannerText}>
          Lidhja me pajisjen vjen së shpejti. Deri atëherë, zgjidh një makinë provë për të parë si
          funksionon skanimi.
        </Text>
      </View>

      {SCENARIOS.map((scenario) => (
        <Pressable
          key={scenario.id}
          accessibilityRole="button"
          onPress={() => runScan(scenario)}
          style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
          <Text style={styles.optionTitle}>{scenario.name}</Text>
          <Text style={styles.optionText}>{scenario.description}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.sm + 4, paddingBottom: spacing.xl },
  banner: {
    backgroundColor: '#E8EFFF',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  bannerTitle: { fontSize: 15, fontWeight: '700', color: colors.primary },
  bannerText: { fontSize: 15, color: colors.text, lineHeight: 21 },
  option: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    minHeight: 64,
  },
  pressed: { opacity: 0.6 },
  optionTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  optionText: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  progress: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  progressText: { fontSize: 17, color: colors.text, textAlign: 'center' },
});
