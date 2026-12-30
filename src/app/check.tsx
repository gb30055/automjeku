import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { Button } from '../components/Button';
import { Row, Section } from '../components/List';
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
        placeholderTextColor={colors.textMuted}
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
        selectionColor={colors.text}
        accessibilityLabel="Kodi i gabimit"
      />
      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <Button label="Shpjegoje kodin" onPress={onSubmit} disabled={input.trim().length === 0} />

      <Section title="Kodet më të shpeshta">
        {COMMON.map((code) => (
          <Row
            key={code}
            title={lookupCode(code)?.entry?.title ?? code}
            subtitle={code}
            leading={<SystemIcon system={systemForCode(code)} size={40} />}
            onPress={() => open(code)}
          />
        ))}
      </Section>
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
  inputError: { borderColor: colors.stop },
  error: { ...type.subhead, color: colors.stop },
});
