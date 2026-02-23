/**
 * DRSR v2 — Enforcement Flag Engine
 * Deterministic sponsor bank enforcement flag logic per v2 spec Section 12
 */

export interface EnforcementFlag {
  bankName: string;
  authority: string;
  date: string;
  flagText: string;
}

const KNOWN_ENFORCEMENT_FLAGS: Array<{
  pattern: string;
  flag: EnforcementFlag;
}> = [
  {
    pattern: 'evolve',
    flag: {
      bankName: 'Evolve Bank & Trust',
      authority: 'Federal Reserve',
      date: 'June 2024',
      flagText: 'Directly applicable enforcement exists for declared partner: Evolve Bank & Trust (Federal Reserve Consent Order, June 2024)',
    },
  },
  {
    pattern: 'cross river',
    flag: {
      bankName: 'Cross River Bank',
      authority: 'FDIC',
      date: '2023',
      flagText: 'Directly applicable enforcement exists for declared partner: Cross River Bank (FDIC Consent Order, 2023)',
    },
  },
  {
    pattern: 'blue ridge',
    flag: {
      bankName: 'Blue Ridge Bank',
      authority: 'OCC',
      date: 'January 2024',
      flagText: 'Directly applicable enforcement exists for declared partner: Blue Ridge Bank (OCC Consent Order, January 2024)',
    },
  },
];

export function checkEnforcementFlag(bankName: string): EnforcementFlag | null {
  const lower = bankName.toLowerCase();
  for (const entry of KNOWN_ENFORCEMENT_FLAGS) {
    if (lower.includes(entry.pattern)) {
      return entry.flag;
    }
  }
  return null;
}

export function checkAllEnforcementFlags(bankNames: string[]): EnforcementFlag[] {
  const flags: EnforcementFlag[] = [];
  for (const name of bankNames) {
    const flag = checkEnforcementFlag(name);
    if (flag) flags.push(flag);
  }
  return flags;
}
