import { lookupCode, type Urgency } from './codes';
import type { ScanResult } from './obd/types';

export type CarStatus = 'ok' | Urgency;

const RANK: Record<CarStatus, number> = { ok: 0, monitor: 1, soon: 2, stop: 3 };

/** Codes not in the database count as "soon": safer than assuming they are harmless. */
export function codeUrgency(code: string): Urgency {
  return lookupCode(code)?.entry?.urgency ?? 'soon';
}

/** The car's overall status is its most urgent code. */
export function overallStatus(scan: Pick<ScanResult, 'codes'>): CarStatus {
  return scan.codes.reduce<CarStatus>((worst, code) => {
    const urgency = codeUrgency(code);
    return RANK[urgency] > RANK[worst] ? urgency : worst;
  }, 'ok');
}

/** Most urgent codes first. */
export function sortByUrgency(codes: string[]): string[] {
  return [...codes].sort((a, b) => RANK[codeUrgency(b)] - RANK[codeUrgency(a)]);
}

export const STATUS_TEXT: Record<CarStatus, string> = {
  ok: 'Nuk u gjet asnjë problem',
  monitor: 'Ka gjëra për t’u kontrolluar',
  soon: 'Kontrolloje së shpejti',
  stop: 'Ndalo makinën',
};
