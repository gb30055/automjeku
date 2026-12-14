import { StyleSheet, Text, View } from 'react-native';

import { URGENCY_LABELS, type Urgency } from '../lib/codes';
import { radius, spacing, urgencyColors } from '../theme';

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  const palette = urgencyColors[urgency];
  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <Text style={[styles.text, { color: palette.text }]}>{URGENCY_LABELS[urgency]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
  },
  text: { fontSize: 14, fontWeight: '600' },
});
