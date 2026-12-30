import { StyleSheet, Text, View } from 'react-native';

import { URGENCY_LABELS, type Urgency } from '../lib/codes';
import { radius, spacing, statusColors, type } from '../theme';

/** Coloured pill with a dot, so urgency never depends on colour alone. */
export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  const palette = statusColors[urgency];
  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <View style={[styles.dot, { backgroundColor: palette.tint }]} />
      <Text style={[styles.text, { color: palette.tint }]}>{URGENCY_LABELS[urgency]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { ...type.footnote, fontWeight: '600' },
});
