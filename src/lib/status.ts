import { lookupCode, type Urgency } from './codes';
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
  if (scan.codes.length === 0) return 'Nuk u gjet asnjë problem.';
  const worst = sortByUrgency(scan.codes)[0];
  const title = lookupCode(worst)?.entry?.title;
  const more = scan.codes.length - 1;
  return `${title ?? `Kodi ${worst}`}${more > 0 ? ` dhe ${more} ${more === 1 ? 'problem tjetër' : 'probleme të tjera'}` : ''}.`;
}

/** A misfire with a flashing check-engine light can destroy the catalyst within minutes. */
export function codeUrgencyInScan(scan: Pick<ScanResult, 'milFlashing'>, code: string): Urgency {
  if (scan.milFlashing && /^P03(0\d|1[0-2])$/.test(code)) return 'stop';
  return codeUrgency(code);
}

/** Most urgent codes first. */
export function sortByUrgency(codes: string[]): string[] {
  return [...codes].sort((a, b) => RANK[codeUrgency(b)] - RANK[codeUrgency(a)]);
}

export const STATUS_TEXT: Record<CarStatus, string> = {
  ok: 'Mund të vazhdosh të ngasësh',
  monitor: 'Mund të vazhdosh të ngasësh',
  soon: 'Kontrolloje brenda disa ditësh',
  stop: 'Ndalo tani',
};
