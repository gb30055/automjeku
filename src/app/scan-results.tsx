import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { StatusCard } from '../components/StatusCard';
import { UrgencyBadge } from '../components/UrgencyBadge';
import { lookupCode } from '../lib/codes';
import { useScan } from '../lib/scan';
import { codeUrgency, overallStatus, sortByUrgency } from '../lib/status';
import { colors, radius, spacing } from '../theme';

export default function ScanResultsScreen() {
  const { lastScan } = useScan();
  if (!lastScan) return <Redirect href="/" />;

  const status = overallStatus(lastScan);
  const codes = sortByUrgency(lastScan.codes);
  const { coolantTempC, rpm, batteryVoltage } = lastScan.readings;
  const scannedAt = new Date(lastScan.scannedAt).toLocaleString('sq-AL');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusCard
        status={status}
        detail={
          codes.length === 0
            ? 'Asnjë kod gabimi'
            : `${codes.length} ${codes.length === 1 ? 'kod gabimi' : 'kode gabimi'}`
        }
      />
      <Text style={styles.meta}>
        {scannedAt}
        {lastScan.simulated ? ' · Skanim demo' : ''}
        {lastScan.milOn ? ' · Drita e motorit e ndezur' : ''}
      </Text>

      {codes.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Kodet e gabimeve
          </Text>
          {codes.map((code) => {
            const info = lookupCode(code);
            return (
              <Pressable
                key={code}
                accessibilityRole="button"
                accessibilityHint="Hap shpjegimin e kodit"
                onPress={() => router.push({ pathname: '/code/[code]', params: { code } })}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
                <View style={styles.rowText}>
                  <Text style={styles.code}>{code}</Text>
                  <Text style={styles.rowTitle}>
                    {info?.entry?.title ?? info?.subsystem ?? info?.system ?? 'Kod i panjohur'}
                  </Text>
                  <UrgencyBadge urgency={codeUrgency(code)} />
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Të dhënat live
        </Text>
        <Reading label="Temperatura e motorit" value={coolantTempC} unit="°C" warnAbove={105} />
        <Reading label="Xhiro e motorit" value={rpm} unit="rpm" />
        <Reading label="Tensioni i baterisë" value={batteryVoltage} unit="V" warnBelow={12.4} />
      </View>

      <Button label="Skano përsëri" onPress={() => router.replace('/scan')} />
      <Button label="Kthehu në fillim" variant="secondary" onPress={() => router.dismissTo('/')} />
    </ScrollView>
  );
}

function Reading({
  label,
  value,
  unit,
  warnAbove,
  warnBelow,
}: {
  label: string;
  value?: number;
  unit: string;
  warnAbove?: number;
  warnBelow?: number;
}) {
  const warn =
    value !== undefined &&
    ((warnAbove !== undefined && value > warnAbove) || (warnBelow !== undefined && value < warnBelow));
  return (
    <View style={styles.reading}>
      <Text style={styles.readingLabel}>{label}</Text>
      <Text style={[styles.readingValue, warn && styles.readingWarn]}>
        {value === undefined ? '–' : `${value} ${unit}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: -spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm + 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  pressed: { opacity: 0.6 },
  rowText: { flex: 1, gap: spacing.xs + 2 },
  code: { fontSize: 13, fontWeight: '700', color: colors.textMuted, letterSpacing: 1 },
  rowTitle: { fontSize: 16, color: colors.text, fontWeight: '600' },
  chevron: { fontSize: 28, color: colors.textMuted, paddingLeft: spacing.sm },
  reading: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs },
  readingLabel: { fontSize: 15, color: colors.textMuted },
  readingValue: { fontSize: 15, fontWeight: '600', color: colors.text },
  readingWarn: { color: '#A11A1A' },
});
