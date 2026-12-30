import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { Button } from '../components/Button';
import { Section } from '../components/List';
import { formatPrice, repairFor, totalPrice } from '../data/repairs';
import { lookupCode } from '../lib/codes';
import { tap } from '../lib/haptics';
import { useScan } from '../lib/scan';
import { colors, spacing, type } from '../theme';

/** Log a repair: it builds the car's history and, later, the fair-price data. */
export default function RepairScreen() {
  const params = useLocalSearchParams<{ codes?: string }>();
  const codes = (params.codes ?? '').split(',').filter(Boolean);
  const firstTitle = codes[0] ? lookupCode(codes[0])?.entry?.title : undefined;
  const guide = codes[0] ? repairFor(codes[0]) : undefined;
  const { addRepair } = useScan();

  const [description, setDescription] = useState(guide?.part ?? firstTitle ?? '');
  const [price, setPrice] = useState('');
  const [garage, setGarage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const priceNumber = Number(price.replace(',', '.'));
  const estimate = guide ? totalPrice(guide) : undefined;
  const tooHigh = estimate && priceNumber > estimate.max * 1.3;

  const save = async () => {
    if (!description.trim()) return setError('Shkruaj çfarë u riparua.');
    if (price && (!Number.isFinite(priceNumber) || priceNumber < 0)) return setError('Shkruaj çmimin në euro, p.sh. 120.');
    tap();
    await addRepair({
      description: description.trim(),
      price: price ? priceNumber : undefined,
      garage: garage.trim() || undefined,
      codes,
    });
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Section title="Çfarë u riparua">
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="p.sh. Sonda lambda"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Çfarë u riparua"
        />
      </Section>
      <Section
        title="Sa pagove gjithsej (€)"
        footer={estimate ? `Vlerësimi ynë i përafërt: ${formatPrice(estimate)}.` : undefined}>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="0"
          placeholderTextColor={colors.textMuted}
          keyboardType="decimal-pad"
          accessibilityLabel="Çmimi në euro"
        />
      </Section>
      {tooHigh && (
        <Text style={styles.warn}>
          Kjo është shumë mbi vlerësimin tonë. Kërko faturën me pjesët dhe orët e punës.
        </Text>
      )}
      <Section title="Servisi (opsionale)">
        <TextInput
          style={styles.input}
          value={garage}
          onChangeText={setGarage}
          placeholder="p.sh. Auto Servis, Prishtinë"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Servisi"
        />
      </Section>
      {error && <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text>}
      <Button label="Ruaj në historik" onPress={save} />
      <Text style={styles.note}>
        Çmimi që shënon na ndihmon të tregojmë çmime më të sakta për të gjithë shoferët.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  input: {
    ...type.body,
    color: colors.text,
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  warn: { ...type.subhead, color: colors.accent, paddingHorizontal: spacing.md },
  error: { ...type.subhead, color: colors.stop, paddingHorizontal: spacing.md },
  note: { ...type.footnote, color: colors.textMuted, textAlign: 'center', paddingHorizontal: spacing.md },
});
