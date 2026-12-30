import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/Button';
import { Row, Section } from '../../components/List';
import { SystemIcon } from '../../components/SystemIcon';
import { UrgencyBadge } from '../../components/UrgencyBadge';
import { formatPrice, repairFor, totalPrice } from '../../data/repairs';
import { useCar } from '../../lib/car';
import { lookupCode } from '../../lib/codes';
import { tap } from '../../lib/haptics';
import { useScan } from '../../lib/scan';
import { codeAdvice } from '../../lib/status';
import { SYSTEM_LABELS, systemForCode } from '../../lib/systems';
import { colors, radius, spacing, statusColors, type } from '../../theme';

export default function CodeDetailScreen() {
  const { code, scan: scanId } = useLocalSearchParams<{ code: string; scan?: string }>();
  const { scanById } = useScan();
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

  const advice = codeAdvice(result.code, scanId ? scanById(scanId) : undefined);
  const say =
    guide?.sayToMechanic ??
    `Skaneri nxori kodin ${result.code}. Më trego çfarë do të thotë te kjo makinë dhe vërtetoje para se të ndërrosh pjesë.`;

  const share = async () => {
    tap();
    const lines = [
      entry ? `${entry.title} (${result.code})` : `Kodi ${result.code}`,
      car && `${car.make} ${car.model}, ${car.year}`,
      say,
      '– AutoMjeku',
    ];
    try {
      await Share.share({ message: lines.filter(Boolean).join('\n') });
    } catch {
      // Sharing is not available or was closed: the line is still on screen to read out.
    }
  };

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: '' }} />

      {/* 1. What's wrong, in plain Albanian, and what to do now */}
      <View style={styles.hero}>
        <SystemIcon system={system} size={96} />
        <Text style={styles.title} accessibilityRole="header">
          {entry?.title ?? `Kodi ${result.code}`}
        </Text>
        <Text style={styles.system}>{entry ? `${SYSTEM_LABELS[system]} · ${result.code}` : result.manufacturerSpecific ? SYSTEM_LABELS[system] : (result.subsystem ?? result.system)}</Text>
      </View>

      <View style={[styles.callout, { backgroundColor: statusColors[advice.urgency].background }]}>
        {(entry || advice.urgency === 'stop') && <UrgencyBadge urgency={advice.urgency} />}
        <Text style={styles.body}>
          {entry?.meaning ??
            (result.manufacturerSpecific
              ? `Ky është kod i veçantë i prodhuesit${car ? ` (${car.make})` : ''}. Kuptimi i saktë ndryshon sipas makinës.`
              : 'Ky kod ende nuk është në bazën tonë.')}
        </Text>
        <Text style={styles.calloutNote}>{advice.text}</Text>
      </View>

      {/* 2. What to say, and the page's main button */}
      <View style={styles.quoteCard}>
        <Text style={styles.quoteLabel}>Thuaji mekanikut</Text>
        <Text style={styles.quote}>“{say}”</Text>
        <Button label="Dërgoja mekanikut" onPress={share} />
      </View>

      {guide && (
        <>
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

          {/* 4. Roughly what it costs, clearly marked as an estimate */}
          <View style={styles.priceCard}>
            <Text style={styles.priceLabel}>Vlerësim i çmimit</Text>
            <Text style={styles.priceTotal}>{formatPrice(totalPrice(guide))}</Text>
            <Text style={styles.priceNote}>
              {entry?.reviewed
                ? 'Vlerësim i përafërt për Kosovën.'
                : 'Vlerësim i përafërt për Kosovën, ende i pakontrolluar nga një mekanik.'}
            </Text>
            <Text style={styles.priceFix}>{guide.part}</Text>
            <View style={styles.priceSplit}>
              <PricePart label="Pjesët" value={formatPrice(guide.partsPrice)} />
              <View style={styles.priceDivider} />
              <PricePart label="Puna" value={formatPrice(guide.labourPrice)} />
            </View>
            {guide.worstCase && (
              <Text style={[styles.priceNote, styles.worstCase]}>
                Vetëm nëse kjo nuk mjafton: {guide.worstCase.part}, {formatPrice(guide.worstCase.price)}
              </Text>
            )}
          </View>

          {/* 5. What happens if I ignore it */}
          <Section title="Nëse e injoron">
            <Text style={[styles.body, styles.cell]}>
              {guide.ifIgnored.replace(/^Nëse e injoron, /, '').replace(/^./, (c) => c.toUpperCase())}
            </Text>
          </Section>
        </>
      )}

      {entry && (
        <Section
          title="Shkaqet e mundshme"
          footer={entry.reviewed ? undefined : 'Ky shpjegim ende nuk është kontrolluar nga një mekanik.'}>
          {entry.causes.map((cause) => (
            <Row key={cause} title={cause} />
          ))}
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
  system: { ...type.subhead, color: colors.textMuted, textAlign: 'center' },
  title: { ...type.title1, color: colors.text, textAlign: 'center' },
  callout: { borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  calloutNote: { ...type.subhead, color: colors.text },
  body: { ...type.body, color: colors.text },
  cell: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 4 },
  flex: { flex: 1 },
  priceCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  priceLabel: { ...type.headline, color: colors.text },
  priceTotal: { ...type.title1, color: colors.text, fontVariant: ['tabular-nums'] },
  priceFix: { ...type.body, color: colors.text, marginTop: spacing.sm },
  priceSplit: { flexDirection: 'row', alignSelf: 'stretch', marginTop: spacing.sm },
  pricePart: { flex: 1, gap: 2 },
  pricePartValue: { ...type.headline, color: colors.text, fontVariant: ['tabular-nums'] },
  pricePartLabel: { ...type.footnote, color: colors.textMuted },
  priceDivider: { width: StyleSheet.hairlineWidth, marginRight: spacing.md, backgroundColor: colors.separator },
  worstCase: { marginTop: spacing.sm },
  priceNote: { ...type.subhead, color: colors.textMuted },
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
    gap: spacing.md,
  },
  quoteLabel: { ...type.subhead, color: colors.textMuted, marginBottom: -spacing.sm },
  quote: { ...type.title2, fontWeight: '600', color: colors.text, lineHeight: 30 },
});
