import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/Button';
import { COMMON_MAKES, FUEL_LABELS, useCar, type FuelType } from '../lib/car';
import { colors, radius, spacing, type } from '../theme';

const OTHER_MAKE = 'Tjetër';
const CURRENT_YEAR = new Date().getFullYear();
const FUELS = Object.keys(FUEL_LABELS) as FuelType[];

export default function SetupScreen() {
  const { car, saveCar } = useCar();
  const knownMake = car && COMMON_MAKES.includes(car.make);

  const [make, setMake] = useState(car ? (knownMake ? car.make : OTHER_MAKE) : '');
  const [customMake, setCustomMake] = useState(car && !knownMake ? car.make : '');
  const [model, setModel] = useState(car?.model ?? '');
  const [year, setYear] = useState(car ? String(car.year) : '');
  const [fuel, setFuel] = useState<FuelType | null>(car?.fuel ?? null);
  const [error, setError] = useState<string | null>(null);

  const onSave = async () => {
    const finalMake = make === OTHER_MAKE ? customMake.trim() : make;
    const yearNumber = Number(year);
    if (!finalMake) return setError('Zgjidh markën e makinës.');
    if (!model.trim()) return setError('Shkruaj modelin e makinës.');
    if (!Number.isInteger(yearNumber) || yearNumber < 1990 || yearNumber > CURRENT_YEAR + 1) {
      return setError(`Shkruaj një vit mes 1990 dhe ${CURRENT_YEAR + 1}.`);
    }
    if (!fuel) return setError('Zgjidh llojin e karburantit.');

    await saveCar({ make: finalMake, model: model.trim(), year: yearNumber, fuel });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <Text style={styles.intro}>
        Na trego për makinën tënde, që shpjegimet të jenë për makinën tënde.
      </Text>

      <Text style={styles.label}>Marka</Text>
      <View style={styles.chips}>
        {[...COMMON_MAKES, OTHER_MAKE].map((option) => (
          <Chip key={option} label={option} selected={make === option} onPress={() => setMake(option)} />
        ))}
      </View>
      {make === OTHER_MAKE && (
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.textFaint}
          keyboardAppearance="dark"
          selectionColor={colors.accent}
          placeholder="Shkruaj markën"
          value={customMake}
          onChangeText={setCustomMake}
          accessibilityLabel="Marka e makinës"
        />
      )}

      <Text style={styles.label}>Modeli</Text>
      <TextInput
        style={styles.input}
          placeholderTextColor={colors.textFaint}
          keyboardAppearance="dark"
          selectionColor={colors.accent}
        placeholder="p.sh. Golf 7, Passat, Yaris"
        value={model}
        onChangeText={setModel}
        accessibilityLabel="Modeli i makinës"
      />

      <Text style={styles.label}>Viti</Text>
      <TextInput
        style={styles.input}
          placeholderTextColor={colors.textFaint}
          keyboardAppearance="dark"
          selectionColor={colors.accent}
        placeholder="p.sh. 2016"
        keyboardType="number-pad"
        maxLength={4}
        value={year}
        onChangeText={setYear}
        accessibilityLabel="Viti i prodhimit"
      />

      <Text style={styles.label}>Karburanti</Text>
      <View style={styles.chips}>
        {FUELS.map((option) => (
          <Chip
            key={option}
            label={FUEL_LABELS[option]}
            selected={fuel === option}
            onPress={() => setFuel(option)}
          />
        ))}
      </View>

      {error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}

      <View style={styles.save}>
        <Button label="Ruaj makinën" onPress={onSave} />
      </View>
    </ScrollView>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl },
  intro: { ...type.subhead, color: colors.textMuted, marginBottom: spacing.sm },
  label: {
    ...type.footnote,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: { backgroundColor: 'rgba(255, 162, 0, 0.16)', borderColor: colors.accent },
  chipText: { ...type.subhead, color: colors.text },
  chipTextSelected: { color: colors.accent, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 17,
    color: colors.text,
  },
  error: { ...type.subhead, color: colors.accent, marginTop: spacing.sm },
  save: { marginTop: spacing.lg },
});
