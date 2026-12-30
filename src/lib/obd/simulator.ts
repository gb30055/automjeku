import { ScanError, type LiveReadings, type ObdAdapter, type ScanFailure, type ScanResult } from './types';

export interface SimulatedScenario {
  id: string;
  name: string;
  description: string;
  codes: string[];
  milOn: boolean;
  milFlashing?: boolean;
  readings: LiveReadings;
  /** Codes that come back after clearing, because the fault was not really fixed. */
  returnsAfterClear?: string[];
  /** Makes the scan fail at this step (0-based), to show the error screens. */
  failsAt?: { step: number; reason: Exclude<ScanFailure, 'cancelled'> };
}

/** Test cars that cover each urgency level and the most common Kosovo cases. */
export const SCENARIOS: SimulatedScenario[] = [
  {
    id: 'healthy',
    name: 'Makinë pa probleme',
    description: 'Asnjë kod gabimi, të gjitha vlerat normale.',
    codes: [],
    milOn: false,
    readings: { coolantTempC: 90, rpm: 780, batteryVoltage: 14.1, dpfSootPercent: 18, dpfKmSinceRegen: 140 },
  },
  {
    id: 'diesel-dpf',
    name: 'Naftë me filtër DPF të bllokuar',
    description: 'Golf ose Passat me naftë që ngaset shumë në qytet.',
    codes: ['P2463', 'P0401'],
    milOn: true,
    readings: { coolantTempC: 88, rpm: 820, batteryVoltage: 13.9, dpfSootPercent: 92, dpfKmSinceRegen: 1240 },
  },
  {
    id: 'misfire',
    name: 'Motori dridhet',
    description: 'Drita e motorit pulson: ndezje e gabuar në cilindrin 2.',
    codes: ['P0302', 'P0171'],
    milOn: true,
    milFlashing: true,
    readings: { coolantTempC: 91, rpm: 690, batteryVoltage: 14.0 },
  },
  {
    id: 'catalyst',
    name: 'Katalizatori',
    description: 'Pas “riparimit” kodi kthehet: provo fshirjen dhe rikontrollin.',
    codes: ['P0420'],
    milOn: true,
    returnsAfterClear: ['P0420'],
    readings: { coolantTempC: 89, rpm: 760, batteryVoltage: 14.2 },
  },
  {
    id: 'overheating',
    name: 'Motori është mbinxehur',
    description: 'Situatë urgjente: duhet ndalur makina.',
    codes: ['P0217', 'P0480'],
    milOn: true,
    readings: { coolantTempC: 118, rpm: 800, batteryVoltage: 13.8 },
  },
  {
    id: 'oil',
    name: 'Presion i ulët i vajit',
    description: 'Drita e vajit: duhet ndalur menjëherë.',
    codes: ['P0524'],
    milOn: true,
    readings: { coolantTempC: 93, rpm: 760, batteryVoltage: 14.0 },
  },
  {
    id: 'unknown',
    name: 'Kod i veçantë i prodhuesit',
    description: 'Një kod që nuk është në bazën tonë, për të parë si duket.',
    codes: ['P1234', 'U0100'],
    milOn: true,
    readings: { coolantTempC: 90, rpm: 790, batteryVoltage: 12.1 },
  },
];

const noResult = { codes: [], milOn: false, readings: {} };

/** Scans that go wrong, so the error screens can be tried without a dongle. */
export const FAILURE_SCENARIOS: SimulatedScenario[] = [
  {
    id: 'fail-device',
    name: 'Pajisja nuk gjendet',
    description: 'Pajisja nuk është në prizë ose Bluetooth është i fikur.',
    failsAt: { step: 0, reason: 'device-not-found' },
    ...noResult,
  },
  {
    id: 'fail-ignition',
    name: 'Makina është e fikur',
    description: 'Pajisja lidhet, por makina nuk përgjigjet.',
    failsAt: { step: 1, reason: 'no-response' },
    ...noResult,
  },
  {
    id: 'fail-interrupted',
    name: 'Lidhja ndërpritet',
    description: 'Lidhja humbet gjatë leximit të kodeve.',
    failsAt: { step: 2, reason: 'interrupted' },
    ...noResult,
  },
];

/** The steps a scan walks through, shown to the driver as a checklist. */
export const SCAN_STEPS = [
  'Duke u lidhur me pajisjen…',
  'Duke u lidhur me kompjuterin e makinës…',
  'Duke lexuar kodet e gabimeve…',
  'Duke lexuar vlerat e motorit…',
];

const CLEAR_STEPS = [
  'Duke fshirë kodet e gabimeve…',
  'Duke rinisur kompjuterin e makinës…',
  'Duke lexuar kodet përsëri…',
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Extra engine values for the advanced view, derived from the scenario so they look plausible. */
function fullReadings(scenario: SimulatedScenario): LiveReadings {
  const lean = scenario.codes.includes('P0171');
  return {
    intakeTempC: 24,
    engineLoadPercent: 21,
    shortFuelTrimPercent: lean ? 9.4 : 1.6,
    longFuelTrimPercent: lean ? 14.8 : -2.3,
    mafGramsPerSecond: 3.4,
    speedKmh: 0,
    ...scenario.readings,
  };
}

let nextId = 0;
const newId = () => `${Date.now().toString(36)}-${(nextId++).toString(36)}`;

function result(scenario: SimulatedScenario, codes: string[], kind: ScanResult['kind']): ScanResult {
  const readings = fullReadings(scenario);
  return {
    id: newId(),
    codes,
    milOn: codes.length > 0 && scenario.milOn,
    milFlashing: codes.length > 0 && scenario.milFlashing,
    readings,
    freezeFrame: codes[0]
      ? { code: codes[0], readings: { ...readings, rpm: 2140, speedKmh: 64, engineLoadPercent: 58 } }
      : undefined,
    protocol: 'ISO 15765-4 CAN (11 bit, 500 kbaud)',
    scannedAt: new Date().toISOString(),
    simulated: true,
    scenarioId: scenario.id,
    kind,
  };
}

/** Pretends to be a dongle: walks through the real scan steps, then returns the scenario. */
export function createSimulatedAdapter(scenario: SimulatedScenario, stepMs = 900): ObdAdapter {
  const walk = async (steps: string[], onProgress: (step: string) => void, signal?: AbortSignal, failsAt?: SimulatedScenario['failsAt']) => {
    for (const [i, step] of steps.entries()) {
      if (signal?.aborted) throw new ScanError('cancelled');
      onProgress(step);
      await wait(stepMs);
      if (signal?.aborted) throw new ScanError('cancelled');
      if (failsAt?.step === i) throw new ScanError(failsAt.reason);
    }
  };
  return {
    async scan(onProgress, signal) {
      await walk(SCAN_STEPS, onProgress, signal, scenario.failsAt);
      return result(scenario, [...scenario.codes], 'scan');
    },
    async clearAndRescan(onProgress, signal) {
      await walk(CLEAR_STEPS, onProgress, signal);
      return result(scenario, [...(scenario.returnsAfterClear ?? [])], 'check');
    },
  };
}

export { CLEAR_STEPS };

export function scenarioById(id: string | undefined): SimulatedScenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
