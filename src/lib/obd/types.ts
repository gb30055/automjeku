/** Live values read from the car during a scan. Missing values were not available. */
export interface LiveReadings {
  coolantTempC?: number;
  rpm?: number;
  batteryVoltage?: number;
}

export interface ScanResult {
  /** Fault codes in standard form, e.g. "P0420". */
  codes: string[];
  /** Whether the check-engine light is on. */
  milOn: boolean;
  readings: LiveReadings;
  /** ISO date of the scan. */
  scannedAt: string;
  /** True when the result came from the simulator, not a real car. */
  simulated: boolean;
}

/**
 * Anything that can scan a car: the simulator today, the Bluetooth ELM327
 * dongle next. Screens only talk to this interface.
 */
export interface ObdAdapter {
  scan(onProgress: (step: string) => void): Promise<ScanResult>;
}
