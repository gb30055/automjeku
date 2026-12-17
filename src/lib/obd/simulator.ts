import type { LiveReadings, ObdAdapter } from './types';

export interface SimulatedScenario {
  id: string;
  name: string;
  description: string;
  codes: string[];
  milOn: boolean;
  readings: LiveReadings;
}

/** Test cars that cover each urgency level and the most common Kosovo cases. */
export const SCENARIOS: SimulatedScenario[] = [
  {
    id: 'healthy',
    name: 'Makinë pa probleme',
    description: 'Asnjë kod gabimi, të gjitha vlerat normale.',
    codes: [],
    milOn: false,
    readings: { coolantTempC: 90, rpm: 780, batteryVoltage: 14.1 },
  },
  {
    id: 'diesel-dpf',
    name: 'Naftë me filtër DPF të bllokuar',
    description: 'Golf ose Passat me naftë që ngaset shumë në qytet.',
    codes: ['P2463', 'P0401'],
    milOn: true,
    readings: { coolantTempC: 88, rpm: 820, batteryVoltage: 13.9 },
  },
  {
    id: 'misfire',
    name: 'Motori dridhet',
    description: 'Ndezje e gabuar në cilindrin 2 dhe përzierje e varfër.',
    codes: ['P0302', 'P0171'],
    milOn: true,
    readings: { coolantTempC: 91, rpm: 690, batteryVoltage: 14.0 },
  },
  {
    id: 'catalyst',
    name: 'Katalizatori',
    description: 'Kodi që mekanikët shpesh e përdorin për të shitur një katalizator të ri.',
    codes: ['P0420'],
    milOn: true,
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
    id: 'unknown',
    name: 'Kod i veçantë i prodhuesit',
    description: 'Një kod që nuk është në bazën tonë, për të parë si duket.',
    codes: ['P1234', 'U0100'],
    milOn: true,
    readings: { coolantTempC: 90, rpm: 790, batteryVoltage: 12.1 },
  },
];

/** The steps a scan walks through, shown to the driver as a checklist. */
export const SCAN_STEPS = [
  'Duke u lidhur me pajisjen…',
  'Duke u lidhur me kompjuterin e makinës…',
  'Duke lexuar kodet e gabimeve…',
  'Duke lexuar të dhënat live…',
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Pretends to be a dongle: walks through the real scan steps, then returns the scenario. */
export function createSimulatedAdapter(scenario: SimulatedScenario, stepMs = 900): ObdAdapter {
  return {
    async scan(onProgress) {
      for (const step of SCAN_STEPS) {
        onProgress(step);
        await wait(stepMs);
      }
      return {
        codes: [...scenario.codes],
        milOn: scenario.milOn,
        readings: { ...scenario.readings },
        scannedAt: new Date().toISOString(),
        simulated: true,
      };
    },
  };
}
