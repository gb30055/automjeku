import { StyleSheet, Text, View } from 'react-native';

import { thousands } from '../data/repairs';
import type { FuelType } from '../lib/car';
import type { LiveReadings } from '../lib/obd/types';
import { OVERHEAT_C } from '../lib/status';
import { colors, radius, spacing, statusColors, type } from '../theme';

type Level = 'ok' | 'soon' | 'stop';

interface GaugeSpec {
  key: string;
  label: string;
  value: string;
  unit: string;
  /** 0–1, where the bar ends. */
  fill: number;
  level: Level;
  note: string;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Only the few values a normal driver understands. Everything else is in the advanced view. */
export function gaugesFor(readings: LiveReadings, fuel?: FuelType): GaugeSpec[] {
  const gauges: GaugeSpec[] = [];
  const { coolantTempC, batteryVoltage, dpfSootPercent, dpfKmSinceRegen } = readings;

  if (coolantTempC !== undefined) {
    const level: Level = coolantTempC > OVERHEAT_C ? 'stop' : coolantTempC > 104 ? 'soon' : 'ok';
    gauges.push({
      key: 'coolant',
      label: 'Temperatura e motorit',
      value: String(coolantTempC),
      unit: '°C',
      fill: clamp((coolantTempC - 40) / 90),
      level,
      note: level === 'stop' ? 'Shumë e nxehtë' : level === 'soon' ? 'Pak e lartë' : coolantTempC < 70 ? 'Ende e ftohtë' : 'Normale',
    });
  }

  if (batteryVoltage !== undefined) {
    const level: Level = batteryVoltage < 11.8 ? 'stop' : batteryVoltage < 12.4 ? 'soon' : 'ok';
    gauges.push({
      key: 'battery',
      label: 'Bateria',
      value: batteryVoltage.toFixed(1),
      unit: 'V',
      fill: clamp((batteryVoltage - 11) / 4),
      level,
      note: level === 'ok' ? (batteryVoltage >= 13.5 ? 'Po karikohet' : 'E mirë') : 'E dobët',
    });
  }

  if (fuel === 'diesel' && dpfSootPercent !== undefined) {
    const level: Level = dpfSootPercent >= 85 ? 'soon' : 'ok';
    gauges.push({
      key: 'dpf',
      label: 'Filtri DPF',
      value: String(dpfSootPercent),
      unit: '%',
      fill: clamp(dpfSootPercent / 100),
      level,
      note: level === 'soon' ? 'Pothuajse plot' : 'Mbushja me blozë',
    });
  }

  if (fuel === 'diesel' && dpfKmSinceRegen !== undefined) {
    const level: Level = dpfKmSinceRegen > 1000 ? 'soon' : 'ok';
    gauges.push({
      key: 'regen',
      label: 'Pastrimi i fundit i DPF',
      value: thousands(dpfKmSinceRegen),
      unit: 'km',
      fill: clamp(dpfKmSinceRegen / 1500),
      level,
      note: level === 'soon' ? 'Shumë kohë më parë' : 'Para pak kohe',
    });
  }

  return gauges;
}

const LEVEL_TINT: Record<Level, string> = {
  ok: statusColors.ok.tint,
  soon: statusColors.soon.tint,
  stop: statusColors.stop.tint,
};

/** Car-dashboard style tiles: a big number, a thin bar and one word on what it means. */
export function Gauges({ readings, fuel }: { readings: LiveReadings; fuel?: FuelType }) {
  const gauges = gaugesFor(readings, fuel);
  if (gauges.length === 0) return null;
  return (
    <View style={styles.grid}>
      {gauges.map((g) => (
        <View
          key={g.key}
          style={styles.tile}
          accessible
          accessibilityLabel={`${g.label}: ${g.value} ${g.unit}. ${g.note}`}>
          <Text style={styles.label} numberOfLines={1}>
            {g.label}
          </Text>
          <Text style={styles.value}>
            {g.value}
            <Text style={styles.unit}> {g.unit}</Text>
          </Text>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${Math.round(g.fill * 100)}%`, backgroundColor: LEVEL_TINT[g.level] }]} />
          </View>
          <Text style={[styles.note, g.level !== 'ok' && { color: LEVEL_TINT[g.level] }]}>
            {g.level !== 'ok' ? '! ' : ''}
            {g.note}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm + 2 },
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs + 2,
  },
  label: { ...type.footnote, color: colors.textMuted },
  value: { fontSize: 30, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
  unit: { fontSize: 17, fontWeight: '500', color: colors.textMuted },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2 },
  note: { ...type.footnote, color: colors.textMuted },
});
