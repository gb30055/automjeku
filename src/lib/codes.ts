import { ALL_CODES } from '../data/codes';

/** How urgently the driver should act on a fault code. */
export type Urgency = 'stop' | 'soon' | 'monitor';

export interface FaultCode {
  code: string;
  title: string;
  meaning: string;
  causes: string[];
  urgency: Urgency;
  /** Questions the driver can ask the mechanic, to avoid unnecessary repairs. */
  askMechanic: string[];
  /** True once a mechanic has checked the Albanian text. */
  reviewed: boolean;
}

export interface CodeLookup {
  code: string;
  /** Full entry when the code is in the offline database. */
  entry?: FaultCode;
  /** Description built from the code's structure, always available for valid codes. */
  system: string;
  subsystem?: string;
  manufacturerSpecific: boolean;
}

export const URGENCY_LABELS: Record<Urgency, string> = {
  stop: 'Ndalo tani',
  soon: 'Kontrolloje brenda disa ditësh',
  monitor: 'Jo urgjente, por kontrolloje',
};

export const URGENCY_DESCRIPTIONS: Record<Urgency, string> = {
  stop: 'Mos vazhdo të ngasësh. Mund të dëmtosh motorin ose të rrezikosh sigurinë.',
  soon: 'Shko te mekaniku brenda disa ditësh. Ndalo nëse sheh dritë të kuqe, tym ose humbje fuqie.',
  monitor: 'Kontrolloje në vizitën e ardhshme te mekaniku, ose më shpejt nëse vëren ndryshim në makinë.',
};

const CODE_PATTERN = /^[PBCU][0-3][0-9A-F]{3}$/;

const SYSTEMS: Record<string, string> = {
  P: 'Motori dhe kutia e shpejtësisë',
  B: 'Karroceria (airbag, dyer, klimë)',
  C: 'Shasia (frenat, ABS, drejtimi, pezullimi)',
  U: 'Rrjeti i komunikimit mes moduleve',
};

const POWERTRAIN_SUBSYSTEMS: Record<string, string> = {
  '0': 'Karburanti, ajri dhe emisionet',
  '1': 'Matja e karburantit dhe e ajrit',
  '2': 'Matja e karburantit dhe e ajrit (injektorët)',
  '3': 'Sistemi i ndezjes dhe ndezjet e gabuara',
  '4': 'Kontrolli i emisioneve',
  '5': 'Shpejtësia, xhiro në punë boshe',
  '6': 'Kompjuteri i motorit dhe qarqet dalëse',
  '7': 'Kutia e shpejtësisë',
  '8': 'Kutia e shpejtësisë',
  '9': 'Kutia e shpejtësisë',
};

const index = new Map(ALL_CODES.map((c) => [c.code, c]));

/** Uppercases and strips spaces and dashes, e.g. " p0-420 " → "P0420". */
export function normalizeCode(input: string): string {
  return input.replace(/[\s-]/g, '').toUpperCase();
}

export function isValidCode(input: string): boolean {
  return CODE_PATTERN.test(normalizeCode(input));
}

/** Returns what the app knows about a code, or undefined when the format is invalid. */
export function lookupCode(input: string): CodeLookup | undefined {
  const code = normalizeCode(input);
  if (!CODE_PATTERN.test(code)) return undefined;

  const letter = code[0];
  const manufacturerSpecific = code[1] === '1' || code[1] === '3';
  const subsystem = letter === 'P' ? POWERTRAIN_SUBSYSTEMS[code[2]] : undefined;

  return {
    code,
    entry: index.get(code),
    system: SYSTEMS[letter],
    subsystem,
    manufacturerSpecific,
  };
}
