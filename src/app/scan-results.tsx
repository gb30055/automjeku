import { Redirect, router, Stack } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Row, Section } from '../components/List';
import { StatusCard } from '../components/StatusCard';
import { SystemIcon } from '../components/SystemIcon';
import { URGENCY_LABELS, lookupCode } from '../lib/codes';
import { useScan } from '../lib/scan';
import { codeUrgency, overallStatus, sortByUrgency } from '../lib/status';
import { SYSTEM_LABELS, systemForCode } from '../lib/systems';
import { colors, spacing, statusColors } from '../theme';

export default function ScanResultsScreen() {
  const { lastScan } = useScan();
  const insets = useSafeAreaInsets();
  if (!lastScan) return <Redirect href="/" />;

  const status = overallStatus(lastScan);
  const codes = sortByUrgency(lastScan.codes);
  const { coolantTempC, rpm, batteryVoltage } = lastScan.readings;
  const scannedAt = new Date(lastScan.scannedAt).toLocaleString('sq-AL');

  const detail = [
    codes.length === 0
      ? 'Asnjë kod gabimi. Mund të ngasësh pa merak.'
      : `${codes.length} ${codes.length === 1 ? 'kod gabimi' : 'kode gabimi'}`,
    lastScan.milOn ? 'Drita e motorit është e ndezur' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button label="U krye" variant="plain" onPress={() => router.dismissTo('/')} />
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xl }]}>
        <StatusCard status={status} detail={detail} />

        {codes.length > 0 && (
          <Section title="Çfarë gjetëm" footer="Prek një problem për shpjegimin dhe pyetjet për mekanikun.">
            {codes.map((code) => {
              const info = lookupCode(code);
              const system = systemForCode(code);
              const urgency = codeUrgency(code);
              return (
                <Row
                  key={code}
                  title={info?.entry?.title ?? SYSTEM_LABELS[system]}
                  subtitle={`${code} · ${URGENCY_LABELS[urgency]}`}
                  leading={
                    <View>
                      <SystemIcon system={system} size={48} />
                      <View style={[styles.urgencyDot, { backgroundColor: statusColors[urgency].tint }]} />
                    </View>
                  }
                  onPress={() => router.push({ pathname: '/code/[code]', params: { code } })}
                  hint="Hap shpjegimin e kodit"
                />
              );
            })}
          </Section>
        )}

        <Section title="Të dhënat live">
          <Reading label="Temperatura e motorit" value={coolantTempC} unit="°C" warnAbove={105} />
          <Reading label="Xhiro e motorit" value={rpm} unit="rpm" />
          <Reading label="Tensioni i baterisë" value={batteryVoltage} unit="V" warnBelow={12.4} />
        </Section>

        <Text style={styles.meta}>
          {scannedAt}
          {lastScan.simulated ? ' · Skanim demo' : ''}
        </Text>

        <Button label="Skano përsëri" variant="secondary" onPress={() => router.replace('/scan')} />
      </ScrollView>
    </View>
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
    <Row
      title={label}
      detail={value === undefined ? '–' : `${warn ? '! ' : ''}${value} ${unit}`}
      detailColor={warn ? colors.accent : undefined}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, gap: spacing.lg },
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
  meta: { fontSize: 13, color: colors.textFaint, textAlign: 'center' },
});
