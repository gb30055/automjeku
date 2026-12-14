import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { Button } from '../components/Button';
import { isValidCode, normalizeCode } from '../lib/codes';
import { colors, radius, spacing } from '../theme';

export default function CheckScreen() {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = () => {
    if (!isValidCode(input)) {
      setError('Kodi duhet të ketë një shkronjë (P, B, C ose U) dhe 4 shifra, p.sh. P0420.');
      return;
    }
    setError(null);
    router.push({ pathname: '/code/[code]', params: { code: normalizeCode(input) } });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.intro}>
        Shkruaj kodin që ta dha mekaniku, qendra e kontrollit teknik ose një skaner tjetër.
      </Text>
      <TextInput
        style={styles.input}
        placeholder="P0420"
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
        accessibilityLabel="Kodi i gabimit"
      />
      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
      <Button label="Shpjegoje kodin" onPress={onSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.md },
  intro: { fontSize: 16, color: colors.textMuted },
  input: {
    minHeight: 60,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: 2,
    color: colors.text,
  },
  error: { color: '#A11A1A', fontSize: 15 },
});
