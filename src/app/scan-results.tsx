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
import { codeUrgencyInScan, overallStatus, SCAN_COVERAGE, sortByUrgency, verdictReason } from '../lib/status';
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

  const codes = sortByUrgency(scan.codes);
  const scannedAt = formatDayTime(scan.scannedAt);
  const isCheck = scan.kind === 'check';
  const repaired = isCheck && codes.length === 0;

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: isCheck ? 'Rikontrolli' : 'Rezultati',
          headerRight: () => <Button label="U krye" variant="plain" onPress={() => router.dismissTo('/')} />,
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
            footer="Çmimi i drejtë i përafërt në Kosovë, pjesë dhe punë. Prek një problem për të parë çfarë duhet të bëjë mekaniku.">
            {codes.map((code) => {
              const info = lookupCode(code);
              const system = systemForCode(code);
              const urgency = codeUrgencyInScan(scan, code);
              const guide = repairFor(code);
              return (
                <Row
                  key={code}
                  title={info?.entry?.title ?? SYSTEM_LABELS[system]}
                  subtitle={[URGENCY_SHORT[urgency], guide && formatPrice(totalPrice(guide)), code]
                    .filter(Boolean)
                    .join(' · ')}
                  leading={
                    <View>
                      <SystemIcon system={system} size={48} />
                      <View style={[styles.urgencyDot, { backgroundColor: statusColors[urgency].tint }]} />
                    </View>
                  }
                  onPress={() => router.push({ pathname: '/code/[code]', params: { code } })}
                  hint="Hap çmimin, çfarë të kontrollohet dhe çfarë t’i thuash mekanikut"
                />
              );
            })}
          </Section>
        )}

        <Section
          title="Çfarë u kontrollua"
          footer="Pajisja lexon kodet standarde OBD-II. Sistemet e tjera kërkojnë diagnostikë të prodhuesit te mekaniku.">
          {SCAN_COVERAGE.checked.map((item) => (
            <Row key={item} title={`✓  ${item}`} />
          ))}
          {SCAN_COVERAGE.notChecked.map((item) => (
            <Row key={item} title={`—  ${item}: nuk u kontrollua`} />
          ))}
        </Section>

        <View style={styles.block}>
          <Text style={styles.header} accessibilityRole="header">
            Gjendja e makinës
          </Text>
          <Gauges readings={scan.readings} fuel={car?.fuel} />
        </View>

        {codes.length > 0 && !isCheck && (
          <Section
            title="Pas riparimit"
            footer="Fshi kodet dhe rikontrollo: nëse kodi kthehet, problemi nuk është rregulluar.">
            <Row
              title="Fshi kodet dhe rikontrollo"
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
            subtitle="Për mekanikun: të gjitha vlerat, freeze frame"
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
  meta: { ...type.footnote, color: colors.textFaint, textAlign: 'center' },
});
