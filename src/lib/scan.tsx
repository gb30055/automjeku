import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import type { ScanResult } from './obd/types';

const STORAGE_KEY = 'automjeku.lastScan.v1';

interface ScanContextValue {
  lastScan: ScanResult | null;
  saveScan: (scan: ScanResult) => Promise<void>;
}

const ScanContext = createContext<ScanContextValue | null>(null);

export function ScanProvider({ children }: { children: ReactNode }) {
  const [lastScan, setLastScan] = useState<ScanResult | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setLastScan(raw ? (JSON.parse(raw) as ScanResult) : null))
      .catch(() => setLastScan(null));
  }, []);

  const saveScan = useCallback(async (scan: ScanResult) => {
    setLastScan(scan);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(scan));
  }, []);

  return <ScanContext.Provider value={{ lastScan, saveScan }}>{children}</ScanContext.Provider>;
}

export function useScan(): ScanContextValue {
  const value = useContext(ScanContext);
  if (!value) throw new Error('useScan must be used inside ScanProvider');
  return value;
}
