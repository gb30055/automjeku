import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { Row, Section } from '../components/List';
import type { LiveReadings } from '../lib/obd/types';
import { useScan } from '../lib/scan';
import { colors, spacing } from '../theme';

const FIELDS: { key: keyof LiveReadings; label: string; unit: string }[] = [
  { key: 'rpm', label: 'Xhiro e motorit', unit: 'rpm' },
  { key: 'coolantTempC', label: 'Temperatura e ftohësit', unit: '°C' },
  { key: 'intakeTempC', label: 'Temperatura e ajrit në hyrje', unit: '°C' },
  { key: 'engineLoadPercent', label: 'Ngarkesa e motorit', unit: '%' },
  { key: 'shortFuelTrimPercent', label: 'Korrigjimi i karburantit (i shkurtër)', unit: '%' },
  { key: 'longFuelTrimPercent', label: 'Korrigjimi i karburantit (i gjatë)', unit: '%' },
  { key: 'mafGramsPerSecond', label: 'Rrjedha e ajrit (MAF)', unit: 'g/s' },
  { key: 'speedKmh', label: 'Shpejtësia', unit: 'km/h' },
  { key: 'batteryVoltage', label: 'Tensioni', unit: 'V' },
  { key: 'dpfSootPercent', label: 'Mbushja e DPF', unit: '%' },
  { key: 'dpfKmSinceRegen', label: 'Km nga rigjenerimi i fundit', unit: 'km' },
];

function rows(readings: LiveReadings) {
  return FIELDS.filter((f) => readings[f.key] !== undefined).map((f) => (
    <Row key={f.key} title={f.label} detail={`${readings[f.key]} ${f.unit}`} />
  ));
}

/** Everything a mechanic or enthusiast may want, kept off the main screens. */
export default function AdvancedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { scanById } = useScan();
  const scan = scanById(id ?? '');
  if (!scan) return <Redirect href="/" />;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      <Section title="Gjendja">
        <Row title="Drita e motorit" detail={scan.milFlashing ? 'Pulson' : scan.milOn ? 'Ndezur' : 'Fikur'} />
        <Row title="Kodet e ruajtura" detail={scan.codes.length ? scan.codes.join(', ') : 'Asnjë'} />
        {scan.protocol && <Row title="Protokolli" subtitle={scan.protocol} />}
      </Section>
      <Section title="Vlerat e motorit">{rows(scan.readings)}</Section>
      {scan.freezeFrame && (
        <Section
          title={`Vlerat kur u shfaq gabimi · ${scan.freezeFrame.code}`}
          footer="Vlerat që makina ruajti në momentin kur u regjistrua gabimi.">
          {rows(scan.freezeFrame.readings)}
        </Section>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl, backgroundColor: colors.background },
});
