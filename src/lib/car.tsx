import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'lpg';

export interface Car {
  make: string;
  model: string;
  year: number;
  fuel: FuelType;
}

export const FUEL_LABELS: Record<FuelType, string> = {
  petrol: 'Benzinë',
  diesel: 'Naftë',
  hybrid: 'Hibrid',
  electric: 'Elektrik',
  lpg: 'Gaz (LPG)',
};

/** Most common makes in Kosovo first; "Tjetër" lets the user type any other. */
export const COMMON_MAKES = [
  'Volkswagen',
  'Audi',
  'Mercedes-Benz',
  'BMW',
  'Škoda',
  'Opel',
  'Toyota',
  'Renault',
  'Peugeot',
  'Ford',
  'Seat',
  'Hyundai',
  'Kia',
  'BYD',
];

const STORAGE_KEY = 'automjeku.car.v1';

interface CarContextValue {
  car: Car | null;
  loading: boolean;
  saveCar: (car: Car) => Promise<void>;
}

const CarContext = createContext<CarContextValue | null>(null);

export function CarProvider({ children }: { children: ReactNode }) {
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setCar(raw ? (JSON.parse(raw) as Car) : null))
      .catch(() => setCar(null))
      .finally(() => setLoading(false));
  }, []);

  const saveCar = useCallback(async (next: Car) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setCar(next);
  }, []);

  return <CarContext.Provider value={{ car, loading, saveCar }}>{children}</CarContext.Provider>;
}

export function useCar(): CarContextValue {
  const value = useContext(CarContext);
  if (!value) throw new Error('useCar must be used inside CarProvider');
  return value;
}
