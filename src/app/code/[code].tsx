import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Section } from '../../components/List';
import { SystemIcon } from '../../components/SystemIcon';
import { UrgencyBadge } from '../../components/UrgencyBadge';
import { useCar } from '../../lib/car';
import { lookupCode, URGENCY_DESCRIPTIONS } from '../../lib/codes';
import { SYSTEM_LABELS, systemForCode } from '../../lib/systems';
import { colors, spacing, statusColors, type } from '../../theme';

export default function CodeDetailScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { car } = useCar();
  const result = lookupCode(code ?? '');

  if (!result) {
    return (
      <View style={styles.container}>
        <Text style={styles.body}>Ky nuk është një kod i vlefshëm gabimi.</Text>
      </View>
    );
  }

  const { entry } = result;
  const system = systemForCode(result.code);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: result.code }} />

      <View style={styles.hero}>
        <SystemIcon system={system} size={128} />
        <Text style={styles.system}>
          {SYSTEM_LABELS[system]} · {result.code}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          {entry?.title ?? result.subsystem ?? result.system}
        </Text>
      </View>

      {entry && (
        <View
          style={[
            styles.callout,
            { backgroundColor: statusColors[entry.urgency].background },
          ]}>
          <UrgencyBadge urgency={entry.urgency} />
          <Text style={styles.body}>{URGENCY_DESCRIPTIONS[entry.urgency]}</Text>
        </View>
      )}

      {entry ? (
        <>
          <Section title="Çfarë do të thotë">
            <Text style={[styles.body, styles.cell]}>{entry.meaning}</Text>
          </Section>
          <Section title="Shkaqet e mundshme" footer="Nga më i zakonshmi te më i rralli.">
            {entry.causes.map((cause, i) => (
              <Numbered key={cause} n={i + 1} text={cause} />
            ))}
          </Section>
          <Section
            title="Pyete mekanikun"
            footer={
              entry.reviewed ? undefined : 'Ky shpjegim ende nuk është kontrolluar nga një mekanik.'
            }>
            {entry.askMechanic.map((question) => (
              <Text key={question} style={[styles.body, styles.cell, styles.question]}>
                “{question}”
              </Text>
            ))}
          </Section>
        </>
      ) : (
        <Section title="Çfarë dimë">
          <Text style={[styles.body, styles.cell]}>
            {result.manufacturerSpecific
              ? `Ky është kod i veçantë i prodhuesit${car ? ` (${car.make})` : ''}. Shpjegimi i plotë vjen me AutoMjeku Premium.`
              : 'Ky kod ende nuk është në bazën tonë. Shpjegimi i plotë vjen me AutoMjeku Premium.'}
          </Text>
          {result.subsystem && (
            <Text style={[styles.body, styles.cell]}>Pjesa: {result.subsystem}.</Text>
          )}
        </Section>
      )}
    </ScrollView>
  );
}

function Numbered({ n, text }: { n: number; text: string }) {
  return (
    <View style={[styles.cell, styles.numbered]}>
      <Text style={styles.number}>{n}</Text>
      <Text style={[styles.body, styles.flex]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  hero: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm },
  system: { ...type.footnote, color: colors.textMuted, letterSpacing: 0.3 },
  title: { ...type.title2, color: colors.text, textAlign: 'center' },
  callout: { borderRadius: 14, padding: spacing.md, gap: spacing.sm },
  body: { ...type.body, color: colors.text },
  cell: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 4 },
  question: { fontStyle: 'italic' },
  numbered: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  number: { ...type.headline, color: colors.textMuted, width: 18, lineHeight: 24 },
  flex: { flex: 1 },
});
