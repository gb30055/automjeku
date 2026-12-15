import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { UrgencyBadge } from '../../components/UrgencyBadge';
import { useCar } from '../../lib/car';
import { lookupCode, URGENCY_DESCRIPTIONS } from '../../lib/codes';
import { colors, radius, spacing } from '../../theme';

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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: result.code }} />

      <View style={styles.card}>
        <Text style={styles.code}>{result.code}</Text>
        <Text style={styles.title}>{entry?.title ?? result.subsystem ?? result.system}</Text>
        {entry && <UrgencyBadge urgency={entry.urgency} />}
        {entry && <Text style={styles.muted}>{URGENCY_DESCRIPTIONS[entry.urgency]}</Text>}
      </View>

      {entry ? (
        <>
          <Section title="Çfarë do të thotë">
            <Text style={styles.body}>{entry.meaning}</Text>
          </Section>
          <Section title="Shkaqet e mundshme">
            {entry.causes.map((cause) => (
              <Bullet key={cause} text={cause} />
            ))}
          </Section>
          <Section title="Pyete mekanikun">
            {entry.askMechanic.map((question) => (
              <Bullet key={question} text={question} />
            ))}
          </Section>
          {!entry.reviewed && (
            <Text style={styles.notice}>
              Ky shpjegim ende nuk është kontrolluar nga një mekanik.
            </Text>
          )}
        </>
      ) : (
        <Section title="Çfarë dimë">
          <Text style={styles.body}>Sistemi: {result.system}.</Text>
          {result.subsystem && <Text style={styles.body}>Pjesa: {result.subsystem}.</Text>}
          <Text style={styles.body}>
            {result.manufacturerSpecific
              ? `Ky është kod i veçantë i prodhuesit${car ? ` (${car.make})` : ''}. Shpjegimi i plotë vjen me AutoMjeku Premium.`
              : 'Ky kod ende nuk është në bazën tonë. Shpjegimi i plotë vjen me AutoMjeku Premium.'}
          </Text>
        </Section>
      )}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.body}>•</Text>
      <Text style={[styles.body, styles.bulletText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  code: { fontSize: 15, fontWeight: '700', color: colors.textMuted, letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  muted: { fontSize: 15, color: colors.textMuted, lineHeight: 21 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  body: { fontSize: 16, color: colors.text, lineHeight: 23 },
  bullet: { flexDirection: 'row', gap: spacing.sm },
  bulletText: { flex: 1 },
  notice: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },
});
