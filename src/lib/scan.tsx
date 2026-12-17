import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { ScanResult } from './obd/types';

/** A repair the driver logged: what was done, what it cost and where. */
export interface Repair {
  id: string;
  date: string;
  description: string;
  /** Total paid in euros. This also feeds the fair-price data later. */
  price?: number;
  garage?: string;
  /** Fault codes the repair was meant to fix. */
  codes: string[];
}

export type HistoryEntry =
  | { type: 'scan'; date: string; scan: ScanResult }
  | { type: 'repair'; date: string; repair: Repair };

const SCANS_KEY = 'automjeku.scans.v2';
const REPAIRS_KEY = 'automjeku.repairs.v1';
const LEGACY_LAST_SCAN_KEY = 'automjeku.lastScan.v1';
const MAX_SCANS = 200;

interface ScanContextValue {
  /** Newest first. */
  scans: ScanResult[];
  repairs: Repair[];
  lastScan: ScanResult | null;
  saveScan: (scan: ScanResult) => Promise<void>;
  addRepair: (repair: Omit<Repair, 'id' | 'date'>) => Promise<void>;
  scanById: (id: string) => ScanResult | undefined;
  /** Scans and repairs together, newest first. */
  history: HistoryEntry[];
}

const ScanContext = createContext<ScanContextValue | null>(null);

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Builds the dated log of scans and repairs, newest first. */
export function buildHistory(scans: ScanResult[], repairs: Repair[]): HistoryEntry[] {
  const entries: HistoryEntry[] = [
    ...scans.map((scan) => ({ type: 'scan' as const, date: scan.scannedAt, scan })),
    ...repairs.map((repair) => ({ type: 'repair' as const, date: repair.date, repair })),
  ];
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export function ScanProvider({ children }: { children: ReactNode }) {
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  // Latest values, so saves never write a stale list.
  const scansRef = useRef<ScanResult[]>([]);
  const repairsRef = useRef<Repair[]>([]);

  useEffect(() => {
    (async () => {
      let stored = await readJson<ScanResult[]>(SCANS_KEY, []);
      if (stored.length === 0) {
        const legacy = await readJson<ScanResult | null>(LEGACY_LAST_SCAN_KEY, null);
        if (legacy) stored = [{ ...legacy, id: legacy.id ?? 'legacy' }];
      }
      const storedRepairs = await readJson<Repair[]>(REPAIRS_KEY, []);
      // Keep anything saved while loading.
      scansRef.current = [...scansRef.current, ...stored].slice(0, MAX_SCANS);
      repairsRef.current = [...repairsRef.current, ...storedRepairs];
      setScans(scansRef.current);
      setRepairs(repairsRef.current);
    })();
  }, []);

  const saveScan = useCallback(async (scan: ScanResult) => {
    scansRef.current = [scan, ...scansRef.current].slice(0, MAX_SCANS);
    setScans(scansRef.current);
    await AsyncStorage.setItem(SCANS_KEY, JSON.stringify(scansRef.current));
  }, []);

  const addRepair = useCallback(async (input: Omit<Repair, 'id' | 'date'>) => {
    const repair: Repair = { ...input, id: Date.now().toString(36), date: new Date().toISOString() };
    repairsRef.current = [repair, ...repairsRef.current];
    setRepairs(repairsRef.current);
    await AsyncStorage.setItem(REPAIRS_KEY, JSON.stringify(repairsRef.current));
  }, []);

  const value = useMemo<ScanContextValue>(
    () => ({
      scans,
      repairs,
      lastScan: scans[0] ?? null,
      saveScan,
      addRepair,
      scanById: (id) => scans.find((s) => s.id === id),
      history: buildHistory(scans, repairs),
    }),
    [scans, repairs, saveScan, addRepair]
  );

  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}

export function useScan(): ScanContextValue {
  const value = useContext(ScanContext);
  if (!value) throw new Error('useScan must be used inside ScanProvider');
  return value;
}
