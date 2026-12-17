import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/Button';
import { Row, Section } from '../../components/List';
import { SystemIcon } from '../../components/SystemIcon';
import { UrgencyBadge } from '../../components/UrgencyBadge';
import { formatPrice, repairFor, totalPrice } from '../../data/repairs';
import { useCar } from '../../lib/car';
import { lookupCode, URGENCY_DESCRIPTIONS } from '../../lib/codes';
import { tap } from '../../lib/haptics';
import { SYSTEM_LABELS, systemForCode } from '../../lib/systems';
import { colors, radius, spacing, statusColors, type } from '../../theme';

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
  const guide = repairFor(result.code);

  const shareLine = async () => {
    if (!guide) return;
    tap();
    await Share.share({
      message: `${entry?.title ?? result.code} (${result.code})\n${guide.sayToMechanic}\nÇmim i drejtë: ${formatPrice(totalPrice(guide))}\n– AutoMjeku`,
    });
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: '' }} />

      {/* 1. What's wrong, in plain Albanian, and can I keep driving */}
      <View style={styles.hero}>
        <SystemIcon system={system} size={112} />
        <Text style={styles.system}>{SYSTEM_LABELS[system]}</Text>
        <Text style={styles.title} accessibilityRole="header">
          {entry?.title ?? result.subsystem ?? result.system}
        </Text>
        <View style={styles.codeChip} accessible accessibilityLabel={`Kodi ${result.code}`}>
          <Text style={styles.codeText}>{result.code}</Text>
        </View>
      </View>

      {entry && (
        <View style={[styles.callout, { backgroundColor: statusColors[entry.urgency].background }]}>
          <UrgencyBadge urgency={entry.urgency} />
          <Text style={styles.body}>{entry.meaning}</Text>
          <Text style={styles.calloutNote}>{URGENCY_DESCRIPTIONS[entry.urgency]}</Text>
        </View>
      )}

      {guide && (
        <>
          {/* 2. What it should cost */}
          <View style={styles.priceCard} accessible accessibilityLabel={`Çmim i drejtë ${formatPrice(totalPrice(guide))}`}>
            <Text style={styles.priceLabel}>Çmim i drejtë në Kosovë</Text>
            <Text style={styles.priceTotal}>{formatPrice(totalPrice(guide))}</Text>
            <Text style={styles.priceFix}>{guide.part}</Text>
            <View style={styles.priceSplit}>
              <PricePart label="Pjesët" value={formatPrice(guide.partsPrice)} />
              <View style={styles.priceDivider} />
              <PricePart label="Puna" value={formatPrice(guide.labourPrice)} />
            </View>
            {guide.worstCase && (
              <Text style={styles.worstCase}>
                Vetëm nëse kjo nuk mjafton: {guide.worstCase.part}, {formatPrice(guide.worstCase.price)}
              </Text>
            )}
            <Text style={styles.priceNote}>
              Nëse të kërkojnë shumë më shumë, pyet pse. Çmimet janë vlerësime të përafërta.
            </Text>
          </View>

          {/* 3. What the mechanic should do */}
          <Section title="Çfarë duhet të bëjë mekaniku" footer={`Riparimi i zakonshëm: ${guide.likelyFix}`}>
            {guide.checkFirst.map((item, i) => (
              <View key={item} style={styles.step}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{i + 1}</Text>
                </View>
                <Text style={[styles.body, styles.flex]}>{item}</Text>
              </View>
            ))}
          </Section>

          {/* 4. One line to say */}
          <View style={styles.quoteCard}>
            <Text style={styles.quoteLabel}>Thuaji mekanikut</Text>
            <Text style={styles.quote}>“{guide.sayToMechanic}”</Text>
            <Pressable accessibilityRole="button" onPress={shareLine} style={({ pressed }) => [styles.share, pressed && styles.pressed]}>
              <Text style={styles.shareText}>Dërgoja mekanikut</Text>
            </Pressable>
          </View>

          {/* 5. What happens if I ignore it */}
          <View style={styles.warning}>
            <Text style={styles.warningTitle}>Nëse e injoron</Text>
            <Text style={styles.body}>{guide.ifIgnored.replace(/^Nëse e injoron, /, '').replace(/^./, (c) => c.toUpperCase())}</Text>
          </View>
        </>
      )}

      {entry ? (
        <Section
          title="Shkaqet e mundshme"
          footer={entry.reviewed ? undefined : 'Ky shpjegim ende nuk është kontrolluar nga një mekanik.'}>
          {entry.causes.map((cause) => (
            <Row key={cause} title={cause} />
          ))}
        </Section>
      ) : (
        <Section title="Çfarë dimë">
          <Text style={[styles.body, styles.cell]}>
            {result.manufacturerSpecific
              ? `Ky është kod i veçantë i prodhuesit${car ? ` (${car.make})` : ''}. Shpjegimi i plotë dhe çmimi vijnë me AutoMjeku Premium.`
              : 'Ky kod ende nuk është në bazën tonë. Shpjegimi i plotë dhe çmimi vijnë me AutoMjeku Premium.'}
          </Text>
          {result.subsystem && <Text style={[styles.body, styles.cell]}>Pjesa: {result.subsystem}.</Text>}
        </Section>
      )}

      {guide && (
        <Button
          label="Shëno riparimin"
          variant="secondary"
          onPress={() => router.push({ pathname: '/repair', params: { codes: result.code } })}
        />
      )}
    </ScrollView>
  );
}

function PricePart({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.pricePart}>
      <Text style={styles.pricePartValue}>{value}</Text>
      <Text style={styles.pricePartLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  hero: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.xs },
  system: { ...type.footnote, color: colors.textMuted, letterSpacing: 0.3, textTransform: 'uppercase' },
  title: { ...type.title1, color: colors.text, textAlign: 'center' },
  codeChip: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  codeText: { ...type.footnote, color: colors.textMuted, fontWeight: '600', letterSpacing: 1, fontVariant: ['tabular-nums'] },
  callout: { borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  calloutNote: { ...type.subhead, color: colors.textMuted },
  body: { ...type.body, color: colors.text },
  cell: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 4 },
  flex: { flex: 1 },
  priceCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    alignItems: 'center',
  },
  priceLabel: { ...type.footnote, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  priceTotal: { fontSize: 40, fontWeight: '700', color: colors.text, letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
  priceFix: { ...type.subhead, color: colors.textMuted, textAlign: 'center', marginTop: -spacing.xs },
  priceSplit: { flexDirection: 'row', alignSelf: 'stretch', marginTop: spacing.sm },
  pricePart: { flex: 1, alignItems: 'center', gap: 2, paddingHorizontal: spacing.xs },
  pricePartValue: { ...type.headline, color: colors.text, fontVariant: ['tabular-nums'] },
  pricePartLabel: { ...type.footnote, color: colors.textMuted, textAlign: 'center' },
  priceDivider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.separator },
  worstCase: { ...type.subhead, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },
  priceNote: { ...type.footnote, color: colors.textFaint, textAlign: 'center', marginTop: spacing.sm },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { ...type.subhead, fontWeight: '700', color: colors.text },
  quoteCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
  quoteLabel: { ...type.footnote, color: colors.accent, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4 },
  quote: { ...type.title2, fontWeight: '600', color: colors.text, lineHeight: 30 },
  share: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  shareText: { ...type.headline, color: colors.accent },
  pressed: { opacity: 0.6 },
  warning: {
    backgroundColor: statusColors.stop.background,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  warningTitle: { ...type.headline, color: colors.stop },
});
