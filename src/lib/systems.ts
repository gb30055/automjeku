/** The car system a fault code belongs to. Each one has its own 3D icon. */
export type CarSystem =
  | 'engine'
  | 'catalyst'
  | 'dpf'
  | 'cooling'
  | 'fuel'
  | 'ignition'
  | 'electrical'
  | 'transmission'
  | 'brakes'
  | 'sensors'
  | 'emissions'
  | 'hybrid';

export const SYSTEM_LABELS: Record<CarSystem, string> = {
  engine: 'Motori',
  catalyst: 'Katalizatori',
  dpf: 'Filtri i grimcave (DPF)',
  cooling: 'Ftohja e motorit',
  fuel: 'Karburanti',
  ignition: 'Ndezja',
  electrical: 'Bateria dhe elektrika',
  transmission: 'Kutia e shpejtësisë',
  brakes: 'Frenat dhe ABS',
  sensors: 'Sensorët',
  emissions: 'Emisionet',
  hybrid: 'Bateria hibride / elektrike',
};

/** Inclusive ranges of the number part of P0xxx codes. First match wins. */
const P0_RANGES: [number, number, CarSystem][] = [
  [10, 25, 'engine'], // timing and variable valve timing
  [30, 67, 'sensors'], // oxygen sensor heaters
  [87, 95, 'fuel'], // fuel rail pressure
  [100, 104, 'sensors'], // MAF
  [105, 114, 'sensors'], // MAP, intake air temperature
  [115, 119, 'cooling'], // coolant temperature sensor
  [120, 124, 'sensors'], // throttle position
  [125, 128, 'cooling'], // thermostat
  [130, 167, 'sensors'], // oxygen sensors
  [170, 175, 'fuel'], // mixture too lean or rich
  [176, 199, 'fuel'],
  [200, 216, 'fuel'], // injectors
  [217, 218, 'cooling'], // engine or gearbox overheating
  [219, 233, 'fuel'],
  [234, 299, 'engine'], // turbo, boost
  [300, 334, 'ignition'], // misfires
  [335, 349, 'sensors'], // crank and cam sensors
  [350, 379, 'ignition'], // coils
  [380, 384, 'ignition'], // diesel glow plugs
  [385, 399, 'sensors'],
  [400, 409, 'emissions'], // EGR
  [410, 419, 'emissions'], // secondary air
  [420, 439, 'catalyst'],
  [440, 459, 'emissions'], // EVAP
  [460, 469, 'fuel'], // fuel level
  [470, 479, 'emissions'],
  [480, 499, 'cooling'], // radiator fan
  [500, 503, 'sensors'], // vehicle speed sensor
  [504, 559, 'engine'], // idle, cruise, power steering
  [560, 579, 'electrical'], // system voltage
  [580, 599, 'engine'],
  [600, 699, 'electrical'], // engine computer and output circuits
  [700, 999, 'transmission'],
];

const P2_DPF = /^P2(00[2-9]|45[2-9]|46[0-3])$/;
const P2_CATALYST = /^P2(09[6-9])$/;
const P2_EMISSIONS = /^P2(0[0-9A-F]{2})$/; // P2000–P20FF: NOx, SCR, AdBlue

/** Picks the car system for a standard fault code (e.g. "P0420" → catalyst). */
export function systemForCode(code: string): CarSystem {
  const c = code.toUpperCase();
  const letter = c[0];
  if (letter === 'C') return 'brakes';
  if (letter === 'B' || letter === 'U') return 'electrical';
  if (letter !== 'P') return 'engine';

  if (/^P0A|^P1A|^P3/.test(c)) return 'hybrid';
  if (P2_DPF.test(c)) return 'dpf';
  if (P2_CATALYST.test(c)) return 'catalyst';
  if (P2_EMISSIONS.test(c)) return 'emissions';
  if (c.startsWith('P0')) {
    const n = Number.parseInt(c.slice(2), 10);
    if (!Number.isNaN(n) && /^\d{3}$/.test(c.slice(2))) {
      const match = P0_RANGES.find(([from, to]) => n >= from && n <= to);
      if (match) return match[2];
    }
  }
  return 'engine';
}
