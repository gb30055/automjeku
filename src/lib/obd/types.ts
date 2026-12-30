/** Live values read from the car during a scan. Missing values were not available. */
export interface LiveReadings {
  coolantTempC?: number;
  rpm?: number;
  batteryVoltage?: number;
  /** Diesel only: how full the particle filter is, 0–100 %. */
  dpfSootPercent?: number;
  /** Diesel only: kilometres driven since the particle filter last cleaned itself. */
  dpfKmSinceRegen?: number;
  intakeTempC?: number;
  engineLoadPercent?: number;
  shortFuelTrimPercent?: number;
  longFuelTrimPercent?: number;
  mafGramsPerSecond?: number;
  speedKmh?: number;
}

/** Engine values the car saved at the moment a fault was first stored. */
export interface FreezeFrame {
  code: string;
  readings: LiveReadings;
}

export interface ScanResult {
  /** Unique id, so history entries can be opened later. */
  id: string;
  /** Fault codes in standard form, e.g. "P0420". */
  codes: string[];
  /** Whether the check-engine light is on. */
  milOn: boolean;
  /** A flashing check-engine light means a severe misfire: stop driving. */
  milFlashing?: boolean;
  readings: LiveReadings;
  freezeFrame?: FreezeFrame;
  /** OBD protocol the car answered on, for the advanced view. */
  protocol?: string;
  /** ISO date of the scan. */
  scannedAt: string;
  /** True when the result came from the simulator, not a real car. */
  simulated: boolean;
  /** Simulator scenario, so clearing codes can be simulated too. */
  scenarioId?: string;
  /** "check" is the re-scan after codes were cleared, to confirm a repair. */
  kind?: 'scan' | 'check';
}

/** Why a scan or a clear stopped early. */
export type ScanFailure = 'device-not-found' | 'no-response' | 'interrupted' | 'cancelled';

export class ScanError extends Error {
  constructor(readonly reason: ScanFailure) {
    super(`Scan failed: ${reason}`);
    this.name = 'ScanError';
  }
}

/**
 * Anything that can scan a car: the simulator today, the Bluetooth ELM327
 * dongle next. Screens only talk to this interface.
 */
export interface ObdAdapter {
  /** Rejects with a ScanError when it fails or `signal` is aborted. */
  scan(onProgress: (step: string) => void, signal?: AbortSignal): Promise<ScanResult>;
  /** Clears stored fault codes (OBD mode 04), then reads them again. */
  clearAndRescan(onProgress: (step: string) => void, signal?: AbortSignal): Promise<ScanResult>;
}
