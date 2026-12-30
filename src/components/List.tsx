import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, type } from '../theme';

/** An iOS inset grouped section: optional header, rows on one surface, optional footer. */
export function Section({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
}) {
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.section}>
      {title && (
        <Text style={styles.header} accessibilityRole="header">
          {title}
        </Text>
      )}
      <View style={styles.group}>
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 && <View style={styles.separator} />}
            {row}
          </Fragment>
        ))}
      </View>
      {footer && <Text style={styles.footer}>{footer}</Text>}
    </View>
  );
}

interface RowProps {
  title: string;
  subtitle?: string;
  /** Shown on the right, e.g. a value. */
  detail?: string;
  detailColor?: string;
  leading?: ReactNode;
  onPress?: () => void;
  hint?: string;
  /** Longest title, in lines. */
  lines?: number;
}

/** One list row. Tappable rows get a chevron and the whole row is the target. */
export function Row({ title, subtitle, detail, detailColor, leading, onPress, hint, lines = 2 }: RowProps) {
  const content = (
    <>
      {leading}
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={lines}>
          {title}
        </Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {detail && <Text style={[styles.detail, detailColor && { color: detailColor }]}>{detail}</Text>}
      {onPress && <Text style={styles.chevron}>›</Text>}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm - 2 },
  header: {
    ...type.footnote,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    paddingHorizontal: spacing.md,
  },
  footer: { ...type.footnote, color: colors.textMuted, paddingHorizontal: spacing.md },
  group: { backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 4,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  texts: { flex: 1, gap: 2 },
  title: { ...type.body, color: colors.text },
  subtitle: { ...type.subhead, color: colors.textMuted },
  detail: { ...type.body, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  chevron: { fontSize: 24, color: colors.decorative, marginTop: -2 },
});
