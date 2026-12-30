import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Gauges } from '../components/Gauges';
import { Row, Section } from '../components/List';
import { StatusCard } from '../components/StatusCard';
import { SystemIcon } from '../components/SystemIcon';
import { formatPrice, repairFor, totalPrice } from '../data/repairs';
import { useCar } from '../lib/car';
import { lookupCode, type Urgency } from '../lib/codes';
import { formatDayTime } from '../lib/dates';
import { resultFeedback } from '../lib/haptics';
import { useScan } from '../lib/scan';
import { codeUrgencyInScan, overallStatus, scanCoverage, sortByUrgency, verdictReason } from '../lib/status';
import { SYSTEM_LABELS, systemForCode } from '../lib/systems';
import { colors, radius, spacing, statusColors, type } from '../theme';

const URGENCY_SHORT: Record<Urgency, string> = {
  stop: 'Ndalo tani',
  soon: 'Brenda disa ditësh',
  monitor: 'Jo urgjente',
};

export default function ScanResultsScreen() {
  const { id, fresh } = useLocalSearchParams<{ id?: string; fresh?: string }>();
  const { lastScan, scanById } = useScan();
  const { car } = useCar();
  const insets = useSafeAreaInsets();
  const scan = id ? scanById(id) : lastScan;
  const status = scan ? overallStatus(scan) : 'ok';

  useEffect(() => {
    if (scan && fresh) resultFeedback(status);
    // Only when a new result first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scan?.id]);

  if (!scan) return <Redirect href="/" />;

  const codes = sortByUrgency(scan.codes, scan);
  const coverage = scanCoverage(car?.fuel);
  const scannedAt = formatDayTime(scan.scannedAt);
  const isCheck = scan.kind === 'check';
  const repaired = isCheck && codes.length === 0;

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: isCheck ? 'Rikontrolli' : 'Rezultati',
          // Right after a scan there is nothing to go back to. From History or Home there is.
          headerBackVisible: !fresh,
          headerRight: fresh
            ? () => <Button label="U krye" variant="plain" onPress={() => router.dismissTo('/')} />
            : undefined,
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xl }]}>
        {isCheck && (
          <View
            style={[
              styles.callout,
              { backgroundColor: repaired ? statusColors.ok.background : statusColors.stop.background },
            ]}>
            <Text style={[styles.calloutTitle, { color: repaired ? colors.ok : colors.stop }]}>
              {repaired ? 'Kodi nuk u shfaq përsëri' : 'Kodi u kthye'}
            </Text>
            <Text style={styles.calloutText}>
              {repaired
                ? 'Ende nuk mund ta konfirmojmë që problemi u zgjidh: disa kontrolle të makinës kërkojnë disa ditë ngasje. Skano përsëri pas 2–3 ditësh.'
                : 'Kodi u kthye menjëherë pas fshirjes, kështu që problemi ka shumë gjasa që nuk është rregulluar. Tregoja këtë rezultat mekanikut.'}
            </Text>
          </View>
        )}

        <StatusCard status={status} detail={verdictReason(scan)} />

        {codes.length > 0 && (
          <Section
            title="Çfarë gjetëm"
            footer="Çmimet janë vlerësime të përafërta. Prek një problem për të parë çfarë t’i thuash mekanikut.">
            {codes.map((code) => {
              const info = lookupCode(code);
              const system = systemForCode(code);
              const urgency = codeUrgencyInScan(scan, code);
              const guide = repairFor(code);
              return (
                <Row
                  key={code}
                  title={info?.entry?.title ?? SYSTEM_LABELS[system]}
                  subtitle={[info?.entry || urgency === 'stop' ? URGENCY_SHORT[urgency] : 'Nuk dihet sa urgjent', guide && formatPrice(totalPrice(guide)), code]
                    .filter(Boolean)
                    .join(' · ')}
                  leading={
                    <View>
                      <SystemIcon system={system} size={48} />
                      <View style={[styles.urgencyDot, { backgroundColor: statusColors[urgency].tint }]} />
                    </View>
                  }
                  onPress={() => router.push({ pathname: '/code/[code]', params: { code, scan: scan.id } })}
                  hint="Hap çfarë t’i thuash mekanikut, çfarë të kontrollohet dhe çmimin"
                />
              );
            })}
          </Section>
        )}

        <Section
          title="Çfarë u kontrollua"
          footer="Pajisja lexon kodet standarde OBD-II. Sistemet e tjera kërkojnë diagnostikë të prodhuesit te mekaniku.">
          <Row title={coverage.checked.join(', ')} />
          <Row title={`Nuk u kontrollua: ${coverage.notChecked.join(', ')}`} lines={4} />
        </Section>

        <View style={styles.block}>
          <Text style={styles.header} accessibilityRole="header">
            Gjendja e makinës
          </Text>
          <Gauges readings={scan.readings} fuel={car?.fuel} />
        </View>

        {codes.length > 0 && !isCheck && (
          <Section title="Pas riparimit">
            <Row
              title="Fshi kodet dhe rikontrollo"
              subtitle="Nëse kodi kthehet, problemi nuk është rregulluar"
              onPress={() => router.push({ pathname: '/verify', params: { id: scan.id } })}
              hint="Shiko nëse kodi kthehet pas riparimit"
            />
            <Row
              title="Shëno riparimin dhe çmimin"
              onPress={() => router.push({ pathname: '/repair', params: { codes: codes.join(',') } })}
            />
          </Section>
        )}

        <Section>
          <Row
            title="Të dhëna të avancuara"
            subtitle="Për mekanikun: të gjitha vlerat e makinës"
            onPress={() => router.push({ pathname: '/advanced', params: { id: scan.id } })}
          />
        </Section>

        <Text style={styles.meta}>
          {scannedAt}
          {scan.simulated ? ' · Skanim demo' : ''}
        </Text>

        {!isCheck && <Button label="Skano përsëri" variant="secondary" onPress={() => router.replace('/scan')} />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, gap: spacing.lg },
  callout: { borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs },
  calloutTitle: { ...type.headline },
  calloutText: { ...type.subhead, color: colors.text },
  block: { gap: spacing.sm - 2 },
  header: {
    ...type.footnote,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    paddingHorizontal: spacing.md,
  },
  urgencyDot: {
    position: 'absolute',
    right: -2,
    top: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  meta: { ...type.footnote, color: colors.textMuted, textAlign: 'center' },
});
