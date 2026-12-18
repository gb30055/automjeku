import { StyleSheet, Text, View } from 'react-native';

import { STATUS_TEXT, type CarStatus } from '../lib/status';
import { colors, radius, spacing, statusColors, type } from '../theme';

const SYMBOL: Record<CarStatus, string> = { ok: '✓', monitor: 'i', soon: '!', stop: '!' };

/** The car's overall state: a big lamp-like symbol, a plain-language title and a detail line. */
export function StatusCard({
  status,
  detail,
  size = 'large',
}: {
  status: CarStatus;
  detail?: string;
  size?: 'large' | 'compact';
}) {
  const palette = statusColors[status];
  const large = size === 'large';
  return (
    <View
      style={[styles.card, large ? styles.large : styles.compact]}
      accessible
      accessibilityLabel={`${STATUS_TEXT[status]}${detail ? `. ${detail}` : ''}`}>
      <View
        style={[
          styles.lamp,
          large ? styles.lampLarge : styles.lampCompact,
          { backgroundColor: palette.background, borderColor: palette.tint },
        ]}>
        <Text style={[large ? styles.symbolLarge : styles.symbolCompact, { color: palette.tint }]}>
          {SYMBOL[status]}
        </Text>
      </View>
      <View style={[styles.texts, large && styles.textsLarge]}>
        <Text style={[large ? styles.titleLarge : styles.titleCompact]}>{STATUS_TEXT[status]}</Text>
        {detail && <Text style={[styles.detail, large && styles.center]}>{detail}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg },
  large: { alignItems: 'center', paddingVertical: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.md },
  compact: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md },
  lamp: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  lampLarge: { width: 88, height: 88, borderRadius: 44 },
  lampCompact: { width: 40, height: 40, borderRadius: 20 },
  symbolLarge: { fontSize: 44, fontWeight: '800' },
  symbolCompact: { fontSize: 20, fontWeight: '800' },
  texts: { flex: 1, gap: 2 },
  textsLarge: { flex: 0, alignItems: 'center', gap: spacing.xs },
  titleLarge: { ...type.title2, color: colors.text, textAlign: 'center' },
  titleCompact: { ...type.headline, color: colors.text },
  detail: { ...type.subhead, color: colors.textMuted },
  center: { textAlign: 'center' },
});

/** Just the round status symbol, for list rows. */
export function StatusLamp({ status }: { status: CarStatus }) {
  const palette = statusColors[status];
  return (
    <View
      accessible
      accessibilityLabel={STATUS_TEXT[status]}
      style={[styles.lamp, styles.lampCompact, { backgroundColor: palette.background, borderColor: palette.tint }]}>
      <Text style={[styles.symbolCompact, { color: palette.tint }]}>{SYMBOL[status]}</Text>
    </View>
  );
}
