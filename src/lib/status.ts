import type { FuelType } from './car';
import { lookupCode, URGENCY_DESCRIPTIONS, type Urgency } from './codes';
import type { ScanResult } from './obd/types';

export type CarStatus = 'ok' | Urgency;

const RANK: Record<CarStatus, number> = { ok: 0, monitor: 1, soon: 2, stop: 3 };

/** Codes not in the database count as "soon": safer than assuming they are harmless. */
export function codeUrgency(code: string): Urgency {
  return lookupCode(code)?.entry?.urgency ?? 'soon';
}

/** Above this coolant temperature the engine is overheating, whatever the codes say. */
export const OVERHEAT_C = 110;

/**
 * The car's overall status is its most urgent code. A flashing check-engine
 * light or an overheating engine means stop, whatever the codes say.
 */
export function overallStatus(
  scan: Pick<ScanResult, 'codes'> & Partial<Pick<ScanResult, 'milFlashing' | 'readings'>>
): CarStatus {
  if (scan.milFlashing) return 'stop';
  if ((scan.readings?.coolantTempC ?? 0) > OVERHEAT_C) return 'stop';
  return scan.codes.reduce<CarStatus>((worst, code) => {
    const urgency = codeUrgency(code);
    return RANK[urgency] > RANK[worst] ? urgency : worst;
  }, 'ok');
}

/** The one-line reason under the verdict: the most urgent problem, in plain words. */
export function verdictReason(
  scan: Pick<ScanResult, 'codes'> & Partial<Pick<ScanResult, 'milFlashing' | 'readings'>>
): string {
  if (scan.milFlashing) return 'Drita e motorit pulson: motori ka ndezje të gabuara të rënda.';
  if ((scan.readings?.coolantTempC ?? 0) > OVERHEAT_C) return 'Motori është shumë i nxehtë.';
  if (scan.codes.length === 0) return NO_CODES_REASON;
  const worst = sortByUrgency(scan.codes, scan)[0];
  const title = lookupCode(worst)?.entry?.title;
  const more = scan.codes.length - 1;
  return `${title ?? `Kodi ${worst}`}${more > 0 ? ` dhe ${more} ${more === 1 ? 'problem tjetër' : 'probleme të tjera'}` : ''}.`;
}

/** A misfire with a flashing check-engine light can destroy the catalyst within minutes. */
export function codeUrgencyInScan(scan: Pick<ScanResult, 'milFlashing'>, code: string): Urgency {
  if (scan.milFlashing && isMisfire(code)) return 'stop';
  return codeUrgency(code);
}

const MISFIRE = /^P03(0\d|1[0-2])$/;

export function isMisfire(code: string): boolean {
  return MISFIRE.test(code);
}

/** Most urgent codes first, as they were in this scan. */
export function sortByUrgency(codes: string[], scan: Pick<ScanResult, 'milFlashing'> = {}): string[] {
  return [...codes].sort((a, b) => RANK[codeUrgencyInScan(scan, b)] - RANK[codeUrgencyInScan(scan, a)]);
}

/**
 * What a code's own page may say about driving. It never contradicts the scan
 * it was opened from: when the scan says stop, every code page says stop.
 */
export function codeAdvice(
  code: string,
  scan?: Pick<ScanResult, 'codes'> & Partial<Pick<ScanResult, 'milFlashing' | 'readings'>>
): { urgency: Urgency; text: string } {
  const own = scan ? codeUrgencyInScan(scan, code) : codeUrgency(code);
  if (scan && own !== 'stop' && overallStatus(scan) === 'stop') {
    return { urgency: 'stop', text: 'Mos vazhdo të ngasësh: skanimi gjeti një problem më të rëndë se ky.' };
  }
  if (!lookupCode(code)?.entry) {
    return {
      urgency: own,
      text: 'Nuk e dimë sa urgjent është ky kod. Shko te mekaniku sa më shpejt dhe ndalo nëse sheh dritë të kuqe, tym ose humbje fuqie.',
    };
  }
  if (own !== 'stop' && isMisfire(code)) {
    return { urgency: own, text: `Nëse drita e motorit pulson, ndalo menjëherë. ${URGENCY_DESCRIPTIONS[own]}` };
  }
  return { urgency: own, text: URGENCY_DESCRIPTIONS[own] };
}

/**
 * Verdict titles. They describe what the scan saw, never that the car is safe:
 * a car can have serious faults that leave no readable code.
 */
export const STATUS_TEXT: Record<CarStatus, string> = {
  ok: 'Nuk u gjetën kode në sistemet e kontrolluara',
  monitor: 'Jo urgjente, por kontrolloje',
  soon: 'Nevojitet kontroll profesional',
  stop: 'Ndalo në një vend të sigurt',
};

/** Under a clean scan: what a code scan cannot tell. */
export const NO_CODES_REASON =
  'Skanimi nuk i zbulon të gjitha problemet. Nëse vëren drita, zhurma, erë ose sjellje të pazakontë, kontrolloje te mekaniku.';

/**
 * What a standard OBD-II scan reads and what it does not. Shown on every result,
 * so a clean scan is never read as "the whole car is fine".
 */
export function scanCoverage(fuel?: FuelType): { checked: string[]; notChecked: string[] } {
  const notChecked = ['ABS dhe frenat', 'airbag-ët', 'transmisioni (jo plotësisht)'];
  // Only cars that have a drive battery need to hear it was not checked.
  if (fuel === undefined || fuel === 'hybrid' || fuel === 'electric') notChecked.push('bateria hibride ose elektrike');
  return { checked: ['Motori dhe emetimet (kodet standarde)', 'vlerat e motorit'], notChecked };
}
