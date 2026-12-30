import { StyleSheet, Text, View } from 'react-native';

import type { ScanFailure } from '../lib/obd/types';
import { colors, spacing, type } from '../theme';
import { Button } from './Button';

const TEXT: Record<Exclude<ScanFailure, 'cancelled'>, { title: string; body: string }> = {
  'device-not-found': {
    title: 'Pajisja nuk u gjet',
    body: 'Kontrollo që pajisja AutoMjeku është futur mirë në prizën OBD nën timon, që Bluetooth është i ndezur dhe që telefoni është afër.',
  },
  'no-response': {
    title: 'Makina nuk po përgjigjet',
    body: 'Pajisja u lidh, por kompjuteri i makinës nuk u përgjigj. Ndize makinën, prit disa sekonda dhe provo përsëri.',
  },
  interrupted: {
    title: 'Skanimi nuk përfundoi',
    body: 'Lidhja u ndërpre, prandaj nuk kemi rezultat. Kjo nuk do të thotë që makina është në rregull. Mbaje telefonin afër pajisjes dhe provo përsëri.',
  },
};

/** What went wrong, what to do about it, and one button to do it. */
export function ScanFailed({
  reason,
  note,
  onRetry,
  onClose,
}: {
  reason: ScanFailure;
  note?: string;
  onRetry: () => void;
  onClose: () => void;
}) {
  const text = TEXT[reason === 'cancelled' ? 'interrupted' : reason];
  return (
    <View style={styles.screen}>
      <View style={styles.texts} accessibilityLiveRegion="polite">
        <Text style={styles.title} accessibilityRole="header">
          {text.title}
        </Text>
        <Text style={styles.body}>{text.body}</Text>
        {note && <Text style={styles.body}>{note}</Text>}
      </View>
      <Button label="Provo përsëri" onPress={onRetry} />
      <Button label="Kthehu" variant="plain" onPress={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.background },
  texts: { gap: spacing.sm, marginBottom: spacing.lg },
  title: { ...type.title1, color: colors.text },
  body: { ...type.body, color: colors.textMuted },
});
