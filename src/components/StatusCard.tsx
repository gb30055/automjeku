import { StyleSheet, Text, View } from 'react-native';

import { STATUS_TEXT, type CarStatus } from '../lib/status';
import { okColors, radius, spacing, urgencyColors } from '../theme';

export function StatusCard({ status, detail }: { status: CarStatus; detail?: string }) {
  const palette = status === 'ok' ? okColors : urgencyColors[status];
  return (
    <View style={[styles.card, { backgroundColor: palette.background }]}>
      <View style={[styles.dot, { backgroundColor: palette.text }]} />
      <View style={styles.texts}>
        <Text style={[styles.title, { color: palette.text }]}>{STATUS_TEXT[status]}</Text>
        {detail && <Text style={[styles.detail, { color: palette.text }]}>{detail}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
  texts: { flex: 1, gap: 2 },
  title: { fontSize: 18, fontWeight: '700' },
  detail: { fontSize: 14 },
});
