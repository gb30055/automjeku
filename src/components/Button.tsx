import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, type } from '../theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** primary: the one filled button per screen. secondary: grey fill. plain: text only. */
  variant?: 'primary' | 'secondary' | 'plain';
  disabled?: boolean;
  hint?: string;
}

export function Button({ label, onPress, variant = 'primary', disabled, hint }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text style={[styles.label, labelStyles[variant]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.surfaceRaised },
  plain: { minHeight: 44 },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  label: { ...type.headline },
});

const labelStyles = StyleSheet.create({
  primary: { color: colors.onAccent },
  secondary: { color: colors.text },
  plain: { color: colors.accent },
});
