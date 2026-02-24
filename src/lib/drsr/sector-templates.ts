/**
 * DRSR v2 — Sector-Variant Template Data
 * Per v2 spec Section 5.2: different templates for BaaS, AI, Crypto, Multi
 */

export type SectorVariant = 'baas' | 'ai' | 'crypto' | 'multi';

export function determineSectorVariant(sectors: string[]): SectorVariant {
  const lower = sectors.map(s => s.toLowerCase());
  const isAI = lower.some(s => s.includes('ai') || s.includes('artificial intelligence') || s.includes('machine learning'));
  const isCrypto = lower.some(s => s.includes('crypto') || s.includes('defi') || s.includes('blockchain') || s.includes('web3') || s.includes('digital asset'));
  const isBaaS = lower.some(s => s.includes('fintech') || s.includes('baas') || s.includes('embedded finance'));

  const count = [isAI, isCrypto, isBaaS].filter(Boolean).length;
  if (count > 1) return 'multi';
  if (isAI) return 'ai';
  if (isCrypto) return 'crypto';
  if (isBaaS) return 'baas';
  return 'multi';
}

interface SectorTemplate {
  documentSubtitle: string;
  whyText: string;
  stakeholderLanguage: string;
}

const SECTOR_TEMPLATES: Record<SectorVariant, SectorTemplate> = {
  baas: {
    documentSubtitle: 'Non-Bank Financial Infrastructure & BaaS',
    whyText: 'At some point, your next investor, bank partner, or regulator will ask you to show how regulatory risk was supervised. This record exists for that moment.',
    stakeholderLanguage: 'investor, bank partner, or regulator',
  },
  ai: {
    documentSubtitle: 'AI & Algorithmic Systems',
    whyText: 'At some point, your next investor, enterprise customer, or regulator will ask you to show how AI governance was supervised. This record exists for that moment.',
    stakeholderLanguage: 'investor, enterprise customer, or regulator',
  },
  crypto: {
    documentSubtitle: 'Digital Assets & Blockchain Infrastructure',
    whyText: 'At some point, your next investor, banking partner, or regulator will ask you to show how regulatory risk was supervised. This record exists for that moment.',
    stakeholderLanguage: 'investor, banking partner, or regulator',
  },
  multi: {
    documentSubtitle: 'Digital Regulatory Supervision Record',
    whyText: 'At some point, your next investor, partner, or regulator will ask you to show how regulatory risk was supervised. This record exists for that moment.',
    stakeholderLanguage: 'investor, partner, or regulator',
  },
};

export function getSectorTemplate(variant: SectorVariant): SectorTemplate {
  return SECTOR_TEMPLATES[variant];
}

// Service matrix definitions per sector
export interface ServiceDefinition {
  service: string;
  regulatoryNexus: string;
}

export const BAAS_SERVICES: ServiceDefinition[] = [
  { service: 'Payments processing / settlement', regulatoryNexus: 'Money transmission, NACHA, state licensing' },
  { service: 'AML/KYC services (performed for partner)', regulatoryNexus: 'BSA/AML, OFAC, responsibility allocation' },
  { service: 'Program management', regulatoryNexus: 'Third-party risk, UDAAP, sponsor bank oversight' },
  { service: 'Deposit product enablement', regulatoryNexus: 'Brokered deposit rules, FDIC pass-through' },
  { service: 'Lending enablement / origination support', regulatoryNexus: 'Fair lending, ECOA, state lending laws' },
  { service: 'Card issuance / BIN sponsorship', regulatoryNexus: 'Network rules, Reg E, interchange' },
  { service: 'Funds custody / ledgering', regulatoryNexus: 'Reconciliation, bankruptcy exposure' },
  { service: 'Consumer-facing interface', regulatoryNexus: 'UDAAP, disclosure requirements, CFPB jurisdiction' },
  { service: 'Crypto / digital asset services', regulatoryNexus: 'State licensing, SEC/CFTC jurisdiction' },
];

export const AI_CAPABILITIES: ServiceDefinition[] = [
  { service: 'Predictive analytics / forecasting', regulatoryNexus: 'FTC Section 5, EU AI Act risk classification' },
  { service: 'Decision support / optimization', regulatoryNexus: 'Algorithmic accountability, NIST AI RMF' },
  { service: 'NLP / document analysis', regulatoryNexus: 'Data privacy, training data provenance' },
  { service: 'Generative AI features', regulatoryNexus: 'EU AI Act GPAI, copyright, disclosure' },
  { service: 'Computer vision / biometrics', regulatoryNexus: 'Illinois BIPA, EU AI Act prohibited practices' },
  { service: 'Automated consumer decisioning', regulatoryNexus: 'ECOA, FCRA, state consumer protection' },
  { service: 'HR / employment screening', regulatoryNexus: 'NYC Local Law 144, Colorado AI Act' },
  { service: 'Foundation model development', regulatoryNexus: 'EU AI Act GPAI provider obligations' },
];

export const CRYPTO_ACTIVITIES: ServiceDefinition[] = [
  { service: 'Transaction facilitation / settlement', regulatoryNexus: 'AML/BSA, money transmission' },
  { service: 'Protocol-level infrastructure', regulatoryNexus: 'OFAC sanctions, smart contract liability' },
  { service: 'Wallet / key management services', regulatoryNexus: 'Custody rules, state licensing' },
  { service: 'Custody of customer assets', regulatoryNexus: 'Trust charter, qualified custodian' },
  { service: 'Exchange / trading venue', regulatoryNexus: 'SEC/CFTC jurisdiction, ATS registration' },
  { service: 'Token issuance (utility / governance)', regulatoryNexus: 'Securities classification, Howey analysis' },
  { service: 'Token issuance (security / investment)', regulatoryNexus: 'SEC registration, Reg D/S exemptions' },
  { service: 'Stablecoin issuance', regulatoryNexus: 'Reserve requirements, state licensing' },
  { service: 'Staking-as-a-service', regulatoryNexus: 'Securities classification, tax treatment' },
  { service: 'Mixing / tumbling services', regulatoryNexus: 'FinCEN Section 311, criminal exposure' },
];

// Service-to-domain mapping for SAR impacted services
export const SERVICE_DOMAIN_MAP: Record<string, string[]> = {
  'Bank Partner & Third-Party Risk Management': ['Program management', 'Deposit product enablement', 'Funds custody / ledgering', 'Card issuance / BIN sponsorship'],
  'AML & Sanctions (BSA/OFAC)': ['AML/KYC services (performed for partner)', 'Payments processing / settlement', 'Deposit product enablement', 'Transaction facilitation / settlement'],
  'Money Transmission Licensing': ['Payments processing / settlement', 'Funds custody / ledgering'],
  'Consumer Protection (UDAAP / CFPB)': ['Consumer-facing interface', 'Deposit product enablement'],
  'AI Governance': ['Predictive analytics / forecasting', 'Decision support / optimization', 'NLP / document analysis', 'Generative AI features'],
  'Securities & Markets': ['Token issuance (utility / governance)', 'Token issuance (security / investment)', 'Exchange / trading venue'],
  'EU AI Act Compliance': ['Predictive analytics / forecasting', 'Decision support / optimization', 'NLP / document analysis', 'Generative AI features'],
  'FTC Algorithmic Accountability': ['Predictive analytics / forecasting', 'Decision support / optimization', 'Automated consumer decisioning'],
  'Banking Partner Access': [],
};
