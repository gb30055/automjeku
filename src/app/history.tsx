import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Row, Section } from '../components/List';
import { StatusLamp } from '../components/StatusCard';
import { formatDay, formatMonth } from '../lib/dates';
import { useScan, type HistoryEntry } from '../lib/scan';
import { overallStatus, STATUS_TEXT } from '../lib/status';
import { colors, spacing, type } from '../theme';

const monthLabel = formatMonth;
const dayLabel = formatDay;

/** Groups entries by month, keeping newest first. */
function byMonth(entries: HistoryEntry[]) {
  const groups: { month: string; entries: HistoryEntry[] }[] = [];
  for (const entry of entries) {
    const month = monthLabel(entry.date);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.entries.push(entry);
    else groups.push({ month, entries: [entry] });
  }
  return groups;
}

export default function HistoryScreen() {
  const { history } = useScan();

  if (history.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Ende pa historik</Text>
        <Text style={styles.emptyText}>
          Çdo skanim dhe riparim ruhet këtu me datë. Kjo të ndihmon të ndjekësh çfarë u gjet
          dhe çfarë u riparua, dhe i jep vlerë makinës kur ta shesësh.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      {byMonth(history).map((group) => (
        <Section key={group.month} title={group.month}>
          {group.entries.map((entry) =>
            entry.type === 'scan' ? (
              <Row
                key={entry.scan.id}
                title={entry.scan.kind === 'check' ? (entry.scan.codes.length ? 'Rikontroll: kodi u kthye' : 'Rikontroll: kodi nuk u shfaq') : STATUS_TEXT[overallStatus(entry.scan)]}
                subtitle={`${dayLabel(entry.date)} · ${entry.scan.codes.length ? entry.scan.codes.join(', ') : 'Asnjë kod'}`}
                leading={
                  <StatusLamp
                    status={entry.scan.kind === 'check' && entry.scan.codes.length ? 'stop' : overallStatus(entry.scan)}
                  />
                }
                onPress={() => router.push({ pathname: '/scan-results', params: { id: entry.scan.id } })}
              />
            ) : (
              <Row
                key={entry.repair.id}
                title={entry.repair.description}
                subtitle={[dayLabel(entry.date), entry.repair.garage, entry.repair.codes.join(', ')].filter(Boolean).join(' · ')}
                detail={entry.repair.price !== undefined ? `${entry.repair.price} €` : undefined}
                leading={
                  <View style={styles.wrench} accessible accessibilityLabel="Riparim">
                    <Text style={styles.wrenchText}>R</Text>
                  </View>
                }
              />
            )
          )}
        </Section>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm, backgroundColor: colors.background },
  emptyTitle: { ...type.headline, color: colors.text },
  emptyText: { ...type.subhead, color: colors.textMuted, textAlign: 'center' },
  wrench: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrenchText: { ...type.headline, color: colors.textMuted },
});
