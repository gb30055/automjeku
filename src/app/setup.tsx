import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '../components/Button';
import { SystemIcon } from '../components/SystemIcon';
import { COMMON_MAKES, FUEL_LABELS, useCar, type FuelType } from '../lib/car';
import { colors, radius, spacing, type } from '../theme';

const OTHER_MAKE = 'Tjetër';
const CURRENT_YEAR = new Date().getFullYear();
const FUELS = Object.keys(FUEL_LABELS) as FuelType[];

type Errors = Partial<Record<'make' | 'model' | 'year' | 'fuel', string>>;

export default function SetupScreen() {
  const { car, saveCar } = useCar();
  const knownMake = car && COMMON_MAKES.includes(car.make);

  const [make, setMake] = useState(car ? (knownMake ? car.make : OTHER_MAKE) : '');
  const [customMake, setCustomMake] = useState(car && !knownMake ? car.make : '');
  const [model, setModel] = useState(car?.model ?? '');
  const [year, setYear] = useState(car ? String(car.year) : '');
  const [fuel, setFuel] = useState<FuelType | null>(car?.fuel ?? null);
  const [errors, setErrors] = useState<Errors>({});
  // A new driver first hears what the app does.
  const [welcome, setWelcome] = useState(!car);

  const onSave = async () => {
    const finalMake = make === OTHER_MAKE ? customMake.trim() : make;
    const yearNumber = Number(year);
    const found: Errors = {};
    if (!finalMake) found.make = make === OTHER_MAKE ? 'Shkruaj markën e makinës.' : 'Zgjidh markën e makinës.';
    if (!model.trim()) found.model = 'Shkruaj modelin e makinës.';
    if (!Number.isInteger(yearNumber) || yearNumber < 1990 || yearNumber > CURRENT_YEAR + 1) {
      found.year = `Shkruaj një vit mes 1990 dhe ${CURRENT_YEAR + 1}.`;
    }
    if (!fuel) found.fuel = 'Zgjidh llojin e karburantit.';
    setErrors(found);
    if (Object.keys(found).length > 0 || !fuel) return;

    await saveCar({ make: finalMake, model: model.trim(), year: yearNumber, fuel });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  /** Fixing a field clears its message. */
  const fixed = (field: keyof Errors) => setErrors((current) => ({ ...current, [field]: undefined }));

  if (welcome) return <Welcome onStart={() => setWelcome(false)} />;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Makina ime' }} />
      <Text style={styles.intro}>
        Na trego për makinën tënde, që shpjegimet të jenë për makinën tënde.
      </Text>

      <Text style={styles.label}>Marka</Text>
      <View style={styles.chips}>
        {[...COMMON_MAKES, OTHER_MAKE].map((option) => (
          <Chip key={option} label={option} selected={make === option} onPress={() => { setMake(option); fixed('make'); }} />
        ))}
      </View>
      {make === OTHER_MAKE && (
        <TextInput
          style={styles.input}
        placeholderTextColor={colors.textMuted}
        keyboardAppearance="dark"
        selectionColor={colors.text}
          placeholder="Shkruaj markën"
          value={customMake}
          onChangeText={(text) => { setCustomMake(text); fixed('make'); }}
          accessibilityLabel="Marka e makinës"
        />
      )}
      <FieldError message={errors.make} />

      <Text style={styles.label}>Modeli</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={colors.textMuted}
        keyboardAppearance="dark"
        selectionColor={colors.text}
        placeholder="p.sh. Golf 7, Passat, Yaris"
        value={model}
        onChangeText={(text) => { setModel(text); fixed('model'); }}
        accessibilityLabel="Modeli i makinës"
      />
      <FieldError message={errors.model} />

      <Text style={styles.label}>Viti</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={colors.textMuted}
        keyboardAppearance="dark"
        selectionColor={colors.text}
        placeholder="p.sh. 2016"
        keyboardType="number-pad"
        maxLength={4}
        value={year}
        onChangeText={(text) => { setYear(text); fixed('year'); }}
        accessibilityLabel="Viti i prodhimit"
      />
      <FieldError message={errors.year} />

      <Text style={styles.label}>Karburanti</Text>
      <View style={styles.chips}>
        {FUELS.map((option) => (
          <Chip
            key={option}
            label={FUEL_LABELS[option]}
            selected={fuel === option}
            onPress={() => { setFuel(option); fixed('fuel'); }}
          />
        ))}
      </View>
      <FieldError message={errors.fuel} />

      <View style={styles.save}>
        <Button label="Ruaj makinën" onPress={onSave} />
      </View>
    </ScrollView>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Text style={styles.error} accessibilityLiveRegion="polite">
      {message}
    </Text>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.welcome}>
      <Stack.Screen options={{ title: '' }} />
      <SystemIcon system="engine" size={160} />
      <Text style={styles.welcomeTitle} accessibilityRole="header">
        Kupto makinën para se të shkosh te mekaniku
      </Text>
      <Text style={styles.welcomeText}>
        AutoMjeku lexon gabimet e makinës, t’i shpjegon në shqip dhe të tregon çfarë t’i thuash mekanikut.
      </Text>
      <View style={styles.welcomeButton}>
        <Button label="Shto makinën" onPress={onStart} />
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
  chipSelected: { backgroundColor: colors.surfaceRaised, borderColor: colors.text },
  chipText: { ...type.subhead, color: colors.text },
  chipTextSelected: { fontWeight: '600' },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 17,
    color: colors.text,
  },
  error: { ...type.subhead, color: colors.stop, paddingHorizontal: spacing.xs },
  save: { marginTop: spacing.lg },
  welcome: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  welcomeTitle: { ...type.title1, color: colors.text },
  welcomeText: { ...type.body, color: colors.textMuted },
  welcomeButton: { marginTop: spacing.lg },
});
