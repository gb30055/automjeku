import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/Button';
import { SystemIcon } from '../components/SystemIcon';
import { isValidCode, lookupCode, normalizeCode } from '../lib/codes';
import { systemForCode } from '../lib/systems';
import { colors, radius, spacing, type } from '../theme';

/** The codes drivers in Kosovo are most often told about, so they can tap instead of type. */
const COMMON = ['P0420', 'P2463', 'P0300', 'P0401'];

export default function CheckScreen() {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const valid = isValidCode(input);

  const open = (code: string) =>
    router.push({ pathname: '/code/[code]', params: { code: normalizeCode(code) } });

  const onSubmit = () => {
    if (!valid) {
      setError('Kodi ka një shkronjë (P, B, C ose U) dhe 4 shifra, p.sh. P0420.');
      return;
    }
    setError(null);
    open(input);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <Text style={styles.intro}>
        Shkruaj kodin që ta dha mekaniku, kontrolli teknik ose një skaner tjetër.
      </Text>
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholder="P0420"
        placeholderTextColor={colors.textFaint}
        autoFocus
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={7}
        value={input}
        onChangeText={(text) => {
          setInput(text);
          setError(null);
        }}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        keyboardAppearance="dark"
        selectionColor={colors.accent}
        accessibilityLabel="Kodi i gabimit"
      />
      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <Button label="Shpjegoje kodin" onPress={onSubmit} disabled={input.trim().length === 0} />

      <View style={styles.common}>
        <Text style={styles.commonTitle}>Kodet më të shpeshta</Text>
        <View style={styles.chips}>
          {COMMON.map((code) => (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityLabel={`${code}, ${lookupCode(code)?.entry?.title ?? ''}`}
              onPress={() => open(code)}
              style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
              <SystemIcon system={systemForCode(code)} size={28} />
              <Text style={styles.chipText}>{code}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md },
  intro: { ...type.subhead, color: colors.textMuted },
  input: {
    minHeight: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: 3,
    color: colors.text,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: { borderColor: colors.accent },
  error: { ...type.subhead, color: colors.accent },
  common: { marginTop: spacing.lg, gap: spacing.sm },
  commonTitle: { ...type.footnote, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md - 2,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.surfaceRaised },
  chipText: { ...type.headline, color: colors.text, letterSpacing: 1 },
});
