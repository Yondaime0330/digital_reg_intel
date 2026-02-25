/**
 * DRSR v1 — Domain Exposure Engine
 * Deterministic mapping from Intake triggers to Canonical Domains
 * Version: 1.0-v1-canonical
 * Status: PROD-READY
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type SupervisoryStatus = 'ESCALATED' | 'MONITORED' | 'OBSERVED' | 'DEFERRED';

export type CanonicalDomain = 
  | 'ai_governance'
  | 'algorithmic_nondiscrimination'
  | 'data_protection_privacy'
  | 'consumer_protection'
  | 'financial_regulation'
  | 'securities_markets'
  | 'payments_money_movement'
  | 'anti_money_laundering'
  | 'sanctions_export_controls'
  | 'cybersecurity_information_security'
  | 'critical_infrastructure'
  | 'platform_marketplace_regulation'
  | 'content_moderation_speech'
  | 'intellectual_property'
  | 'employment_labor'
  | 'health_life_sciences'
  | 'competition_antitrust'
  | 'environmental_esg'
  | 'public_sector_procurement';

export type Jurisdiction = 'US' | 'EU' | 'UK' | 'CAN' | 'AU' | 'SG' | 'GLOBAL';

export interface DomainExposure {
  domain: CanonicalDomain;
  displayLabel: string;
  status: SupervisoryStatus;
  rationale: string;
  references: string[];
  triggeredBy: string[];
}

export interface IntakeData {
  sectors: string[];
  jurisdictions: string[];
  primaryCustomers: string;
  usesAI?: string;
  aiTrainedOnPublicData?: string;
  makesDecisionsAboutIndividuals?: string;
  collectsPersonalData?: string;
  sensitiveDataTypes?: string[];
  transfersDataAcrossBorders?: string;
  issuesDigitalAssets?: string;
  providesCustodialServices?: string;
  usesDAO?: string;
  registeredWithFinancialRegulator?: string;
}

// ============================================================================
// CANONICAL DOMAIN LABELS
// ============================================================================

export const DOMAIN_LABELS: Record<CanonicalDomain, string> = {
  ai_governance: 'AI Governance',
  algorithmic_nondiscrimination: 'Algorithmic Nondiscrimination',
  data_protection_privacy: 'Data Privacy & Security',
  consumer_protection: 'Consumer Protection (UDAAP / CFPB)',
  financial_regulation: 'Bank Partner & Third-Party Risk Management',
  securities_markets: 'Securities & Markets',
  payments_money_movement: 'Money Transmission Licensing',
  anti_money_laundering: 'AML & Sanctions (BSA/OFAC)',
  sanctions_export_controls: 'Sanctions & Export Controls',
  cybersecurity_information_security: 'Cybersecurity & Information Security',
  critical_infrastructure: 'Critical Infrastructure',
  platform_marketplace_regulation: 'Platform & Marketplace Regulation',
  content_moderation_speech: 'Content Moderation & Speech',
  intellectual_property: 'Intellectual Property',
  employment_labor: 'Employment & Labor',
  health_life_sciences: 'Health & Life Sciences',
  competition_antitrust: 'Competition & Antitrust',
  environmental_esg: 'Environmental & ESG',
  public_sector_procurement: 'Public Sector & Procurement',
};

// ============================================================================
// STATUS PRECEDENCE (higher index = higher precedence)
// ============================================================================

const STATUS_PRECEDENCE: SupervisoryStatus[] = ['DEFERRED', 'OBSERVED', 'MONITORED', 'ESCALATED'];

function getHigherStatus(a: SupervisoryStatus, b: SupervisoryStatus): SupervisoryStatus {
  const aIndex = STATUS_PRECEDENCE.indexOf(a);
  const bIndex = STATUS_PRECEDENCE.indexOf(b);
  return aIndex >= bIndex ? a : b;
}

// ============================================================================
// RATIONALE FRAGMENT LIBRARY
// ============================================================================

interface RationaleFragment {
  domain: CanonicalDomain;
  status: SupervisoryStatus;
  jurisdiction: Jurisdiction | 'ANY';
  fragment: string;
}

const RATIONALE_LIBRARY: RationaleFragment[] = [
  // AI Governance
  { domain: 'ai_governance', status: 'ESCALATED', jurisdiction: 'EU', fragment: 'EU AI Act (Regulation 2024/1689) with phased compliance: prohibited practices Feb 2025, GPAI obligations Aug 2025, high-risk Aug 2026; Penalty regime up to 7% global turnover' },
  { domain: 'ai_governance', status: 'ESCALATED', jurisdiction: 'US', fragment: 'FTC Operation AI Comply enforcement sweep (Sept 2024); Model deletion remedies established (Everalbum, Rite Aid); AI capability claims substantiation required (DoNotPay)' },
  { domain: 'ai_governance', status: 'MONITORED', jurisdiction: 'US', fragment: 'NIST AI RMF voluntary framework gaining enterprise adoption; State-level AI legislation emerging (Colorado AI Act, Illinois); Federal AI executive orders establish soft requirements' },
  { domain: 'ai_governance', status: 'MONITORED', jurisdiction: 'ANY', fragment: 'AI governance frameworks evolving across jurisdictions; Voluntary standards predominate outside EU' },
  
  // Algorithmic Nondiscrimination
  { domain: 'algorithmic_nondiscrimination', status: 'ESCALATED', jurisdiction: 'US', fragment: 'Automated decision systems subject to ECOA, FHA, and state bias laws; CFPB adverse action notice requirements for credit decisions; EEOC guidance on AI in employment decisions; State laws (CO, IL, NYC) impose specific obligations' },
  { domain: 'algorithmic_nondiscrimination', status: 'ESCALATED', jurisdiction: 'EU', fragment: 'EU AI Act prohibits certain AI practices; GDPR Article 22 automated decision-making rights; High-risk classification for employment and credit AI systems' },
  
  // Data Protection & Privacy
  { domain: 'data_protection_privacy', status: 'ESCALATED', jurisdiction: 'US', fragment: 'Health/biometric/financial data triggers enhanced state privacy law requirements; HIPAA/GLBA applicability analysis required; State biometric privacy laws (IL BIPA, TX CUBI) impose strict consent requirements' },
  { domain: 'data_protection_privacy', status: 'MONITORED', jurisdiction: 'US', fragment: 'State privacy laws proliferating (CA, VA, CO, CT, UT, etc.); GLBA Safeguards Rule amendments; FTC data security enforcement' },
  { domain: 'data_protection_privacy', status: 'ESCALATED', jurisdiction: 'EU', fragment: 'GDPR applies with special category data processing restrictions; DPA registration and DPIA requirements; Cross-border transfer mechanisms required' },
  { domain: 'data_protection_privacy', status: 'DEFERRED', jurisdiction: 'ANY', fragment: 'Cross-border data transfer triggers jurisdictional analysis; Transfer mechanism selection deferred pending operational detail' },
  
  // Financial Regulation
  { domain: 'financial_regulation', status: 'ESCALATED', jurisdiction: 'US', fragment: 'Interagency TPRM guidance finalized (June 2023); Synapse bankruptcy exposed middleware risk; Multiple sponsor bank consent orders (2023-2025); FDIC heightened expectations for fintech partnerships' },
  
  // Securities & Markets
  { domain: 'securities_markets', status: 'ESCALATED', jurisdiction: 'US', fragment: 'Digital assets with investment characteristics may constitute securities; SEC enforcement actions establish broad jurisdictional claims; Registration and disclosure requirements apply' },
  
  // Payments & Money Movement
  { domain: 'payments_money_movement', status: 'ESCALATED', jurisdiction: 'US', fragment: 'Wallet/transfer functionality triggers money transmission analysis; State-by-state licensing assessment required; Recent enforcement actions (Earnin, Dave) establish regulatory expectations' },
  { domain: 'payments_money_movement', status: 'MONITORED', jurisdiction: 'US', fragment: 'Exemption analysis dependent on funds flow structure; Agent-of-payee and bank exemption reliance under scrutiny; State-by-state variation in interpretation' },
  
  // AML — BaaS specific
  { domain: 'anti_money_laundering', status: 'ESCALATED', jurisdiction: 'US', fragment: 'AML responsibility allocation between fintech and sponsor bank under regulatory scrutiny; FinCEN expectations for non-bank program managers; Sanctions screening obligations for cross-border flows' },
  { domain: 'anti_money_laundering', status: 'DEFERRED', jurisdiction: 'ANY', fragment: 'Cross-border operations trigger AML jurisdictional analysis; FATF standards apply' },

  // Sanctions
  { domain: 'sanctions_export_controls', status: 'ESCALATED', jurisdiction: 'US', fragment: 'OFAC sanctions screening required for cross-border transactions; SDN list monitoring obligations; Secondary sanctions exposure' },
  { domain: 'sanctions_export_controls', status: 'DEFERRED', jurisdiction: 'ANY', fragment: 'Cross-border operations trigger sanctions jurisdictional analysis; Multi-regime compliance assessment deferred' },
  
  // Cybersecurity
  { domain: 'cybersecurity_information_security', status: 'MONITORED', jurisdiction: 'US', fragment: 'FTC Safeguards Rule requirements (effective 2023); State data security laws apply; NIST CSF voluntary framework' },
  
  // Consumer Protection
  { domain: 'consumer_protection', status: 'MONITORED', jurisdiction: 'US', fragment: 'CFPB larger participant rule for payments (proposed); Earned wage access enforcement activity; Fee disclosure and UDAAP scrutiny' },
  
  // Critical Infrastructure
  { domain: 'critical_infrastructure', status: 'ESCALATED', jurisdiction: 'US', fragment: 'Energy/utilities sector subject to NERC CIP standards; CISA critical infrastructure designation; Heightened cybersecurity requirements' },
  
  // Platform/Marketplace
  { domain: 'platform_marketplace_regulation', status: 'MONITORED', jurisdiction: 'US', fragment: 'FTC marketplace oversight; State platform transparency laws emerging' },
  { domain: 'platform_marketplace_regulation', status: 'MONITORED', jurisdiction: 'EU', fragment: 'Digital Services Act obligations; Digital Markets Act if gatekeeper designation' },
  
  // Health
  { domain: 'health_life_sciences', status: 'ESCALATED', jurisdiction: 'US', fragment: 'HIPAA covered entity/business associate analysis required; PHI handling triggers Security Rule and Privacy Rule compliance' },
  
  // Employment
  { domain: 'employment_labor', status: 'MONITORED', jurisdiction: 'US', fragment: 'EEOC AI guidance for employment decisions; State AI hiring laws (IL, NYC, CO)' },
  
  // IP
  { domain: 'intellectual_property', status: 'MONITORED', jurisdiction: 'US', fragment: 'Generative AI training data and output IP issues evolving; Copyright Office guidance; Pending litigation' },
  
  // Environmental
  { domain: 'environmental_esg', status: 'MONITORED', jurisdiction: 'US', fragment: 'SEC climate disclosure rules; State ESG reporting requirements' },
  
  // Public Sector
  { domain: 'public_sector_procurement', status: 'MONITORED', jurisdiction: 'US', fragment: 'FAR/DFAR compliance for federal contracts; FedRAMP for cloud services' },
  
  // Competition
  { domain: 'competition_antitrust', status: 'MONITORED', jurisdiction: 'US', fragment: 'FTC/DOJ merger review; Platform competition enforcement increasing' },
];

// ============================================================================
// REFERENCE LIBRARY
// ============================================================================

interface ReferenceEntry {
  domain: CanonicalDomain;
  jurisdiction: Jurisdiction | 'ANY';
  references: string[];
}

const REFERENCE_LIBRARY: ReferenceEntry[] = [
  { domain: 'ai_governance', jurisdiction: 'EU', references: ['EU AI Act (2024)', 'EU AI Office Guidance'] },
  { domain: 'ai_governance', jurisdiction: 'US', references: ['NIST AI RMF (2023)', 'Executive Order 14110 (Oct 2023)'] },
  
  { domain: 'algorithmic_nondiscrimination', jurisdiction: 'US', references: ['ECOA', 'Fair Housing Act', 'EEOC AI Guidance (2023)', 'CFPB Circular 2022-03', 'CO AI Act', 'IL AIDA', 'NYC Local Law 144'] },
  { domain: 'algorithmic_nondiscrimination', jurisdiction: 'EU', references: ['EU AI Act', 'GDPR Article 22'] },
  
  { domain: 'data_protection_privacy', jurisdiction: 'US', references: ['CCPA/CPRA', 'FTC Safeguards Rule (2023)', 'State privacy law matrix'] },
  { domain: 'data_protection_privacy', jurisdiction: 'EU', references: ['GDPR', 'EU-US Data Privacy Framework', 'SCCs'] },
  
  { domain: 'financial_regulation', jurisdiction: 'US', references: ['Interagency TPRM Guidance (2023)', 'Synapse Bankruptcy (2024)', 'FDIC FIL-44-2024', 'Evolve Bank Consent Order'] },
  
  { domain: 'securities_markets', jurisdiction: 'US', references: ['Securities Act of 1933', 'Howey Test', 'SEC Digital Asset Enforcement'] },
  
  { domain: 'payments_money_movement', jurisdiction: 'US', references: ['State MTL regimes (50 states)', 'CSBS Vision 2020', 'Earnin/Dave enforcement (2024)'] },
  
  { domain: 'anti_money_laundering', jurisdiction: 'US', references: ['BSA/AML Examination Manual', 'FinCEN Guidance (FIN-2019-G001)', 'OFAC Framework (2019)'] },
  { domain: 'anti_money_laundering', jurisdiction: 'ANY', references: ['FATF Recommendations', 'Wolfsberg Principles'] },
  
  { domain: 'sanctions_export_controls', jurisdiction: 'US', references: ['OFAC Regulations', 'SDN List', 'EAR', 'ITAR'] },
  
  { domain: 'cybersecurity_information_security', jurisdiction: 'US', references: ['FTC Safeguards Rule (2023)', 'NIST CSF', 'State Data Breach Laws'] },
  
  { domain: 'consumer_protection', jurisdiction: 'US', references: ['CFPB v. Payactiv (2024)', 'CFPB v. Dave (2024)', 'Larger Participant NPRM'] },
  
  { domain: 'critical_infrastructure', jurisdiction: 'US', references: ['NERC CIP Standards', 'CISA Guidelines', 'CIRCIA (2022)'] },
  
  { domain: 'health_life_sciences', jurisdiction: 'US', references: ['HIPAA Privacy Rule', 'HIPAA Security Rule', 'HITECH Act'] },
  
  { domain: 'employment_labor', jurisdiction: 'US', references: ['Title VII', 'ADA', 'EEOC AI Guidance', 'IL AIDA', 'NYC Local Law 144'] },
  
  { domain: 'intellectual_property', jurisdiction: 'US', references: ['Copyright Act', 'USPTO AI Guidance', 'Pending AI IP Litigation'] },
  
  { domain: 'environmental_esg', jurisdiction: 'US', references: ['SEC Climate Disclosure Rules', 'CA Climate Laws'] },
  { domain: 'environmental_esg', jurisdiction: 'EU', references: ['CSRD', 'EU Taxonomy Regulation', 'SFDR'] },
  
  { domain: 'public_sector_procurement', jurisdiction: 'US', references: ['FAR', 'DFAR', 'FedRAMP', 'StateRAMP'] },
  
  { domain: 'platform_marketplace_regulation', jurisdiction: 'US', references: ['Section 230 CDA', 'FTC Online Platforms Report'] },
  { domain: 'platform_marketplace_regulation', jurisdiction: 'EU', references: ['Digital Services Act (2024)', 'Digital Markets Act (2024)'] },
  
  { domain: 'competition_antitrust', jurisdiction: 'US', references: ['Sherman Act', 'Clayton Act', 'DOJ/FTC Merger Guidelines (2023)'] },
];

// ============================================================================
// DOMAIN MAPPING RULES
// ============================================================================

interface MappingRule {
  condition: (intake: IntakeData) => boolean;
  domain: CanonicalDomain;
  getStatus: (intake: IntakeData) => SupervisoryStatus;
  trigger: string;
}

const MAPPING_RULES: MappingRule[] = [
  // AI Governance
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('ai') || s.toLowerCase().includes('artificial intelligence') || s.toLowerCase().includes('machine learning')),
    domain: 'ai_governance',
    getStatus: (i) => i.jurisdictions?.some(j => j.toLowerCase().includes('eu') || j.toLowerCase().includes('european')) ? 'ESCALATED' : 'MONITORED',
    trigger: 'Q5: Sector = AI/ML',
  },
  {
    condition: (i) => i.usesAI === 'Yes',
    domain: 'ai_governance',
    getStatus: (i) => i.jurisdictions?.some(j => j.toLowerCase().includes('eu') || j.toLowerCase().includes('european')) ? 'ESCALATED' : 'MONITORED',
    trigger: 'Q8: AI/ML = Yes',
  },
  
  // Algorithmic Nondiscrimination - ALWAYS ESCALATED
  {
    condition: (i) => i.makesDecisionsAboutIndividuals?.toLowerCase().includes('employment'),
    domain: 'algorithmic_nondiscrimination',
    getStatus: () => 'ESCALATED',
    trigger: 'Q10: Employment Decisions',
  },
  {
    condition: (i) => i.makesDecisionsAboutIndividuals?.toLowerCase().includes('credit') || i.makesDecisionsAboutIndividuals?.toLowerCase().includes('lending'),
    domain: 'algorithmic_nondiscrimination',
    getStatus: () => 'ESCALATED',
    trigger: 'Q10: Credit Decisions',
  },
  {
    condition: (i) => i.makesDecisionsAboutIndividuals?.toLowerCase().includes('eligibility'),
    domain: 'algorithmic_nondiscrimination',
    getStatus: () => 'ESCALATED',
    trigger: 'Q10: Eligibility Decisions',
  },
  
  // Data Protection & Privacy
  {
    condition: (i) => i.collectsPersonalData === 'Yes',
    domain: 'data_protection_privacy',
    getStatus: (i) => {
      const sensitive = i.sensitiveDataTypes || [];
      const hasHealthBiometricFinancial = sensitive.some(t => 
        t.toLowerCase().includes('health') || 
        t.toLowerCase().includes('biometric') || 
        t.toLowerCase().includes('financial')
      );
      return hasHealthBiometricFinancial ? 'ESCALATED' : 'MONITORED';
    },
    trigger: 'Q11: Personal Data',
  },
  {
    condition: (i) => (i.sensitiveDataTypes?.length || 0) > 0,
    domain: 'data_protection_privacy',
    getStatus: (i) => {
      const sensitive = i.sensitiveDataTypes || [];
      const hasHealthBiometricFinancial = sensitive.some(t => 
        t.toLowerCase().includes('health') || 
        t.toLowerCase().includes('biometric') || 
        t.toLowerCase().includes('financial')
      );
      return hasHealthBiometricFinancial ? 'ESCALATED' : 'MONITORED';
    },
    trigger: 'Q12: Sensitive Data',
  },
  {
    condition: (i) => i.transfersDataAcrossBorders === 'Yes',
    domain: 'data_protection_privacy',
    getStatus: () => 'DEFERRED',
    trigger: 'Q13: Cross-border (fan-out)',
  },
  
  // Consumer Protection
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('e-commerce') || s.toLowerCase().includes('retail')),
    domain: 'consumer_protection',
    getStatus: () => 'MONITORED',
    trigger: 'Q5: Sector = E-commerce/Retail',
  },
  
  // Financial Regulation (BaaS/Fintech only — not triggered by pure crypto/AI)
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('banking') || s.toLowerCase().includes('lending') || s.toLowerCase().includes('fintech') || s.toLowerCase().includes('baas') || s.toLowerCase().includes('embedded finance')),
    domain: 'financial_regulation',
    getStatus: () => 'ESCALATED',
    trigger: 'Q5: Sector = Banking/Lending/Fintech/BaaS',
  },
  
  // Securities & Markets
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('trading') || s.toLowerCase().includes('investment')),
    domain: 'securities_markets',
    getStatus: () => 'ESCALATED',
    trigger: 'Q5: Sector = Trading/Investments',
  },
  {
    condition: (i) => i.issuesDigitalAssets === 'Yes',
    domain: 'securities_markets',
    getStatus: () => 'ESCALATED',
    trigger: 'Q14: Tokens w/ investment characteristics',
  },
  
  // Payments & Money Movement (BaaS/Fintech context)
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('payment') || s.toLowerCase().includes('wallet') || s.toLowerCase().includes('fintech') || s.toLowerCase().includes('baas')),
    domain: 'payments_money_movement',
    getStatus: () => 'MONITORED',
    trigger: 'Q5: Sector = Payments/Wallets/Fintech',
  },
  
  // AML — BaaS/Fintech
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('fintech') || s.toLowerCase().includes('money service') || s.toLowerCase().includes('baas')),
    domain: 'anti_money_laundering',
    getStatus: () => 'ESCALATED',
    trigger: 'Q5: Sector = Fintech/Money Services/BaaS',
  },
  // AML — Crypto/Digital Assets
  {
    condition: (i) => i.issuesDigitalAssets === 'Yes' || i.sectors?.some(s => s.toLowerCase().includes('crypto') || s.toLowerCase().includes('defi') || s.toLowerCase().includes('blockchain') || s.toLowerCase().includes('digital asset')),
    domain: 'anti_money_laundering',
    getStatus: () => 'ESCALATED',
    trigger: 'Q14/Q5: Digital Assets/Crypto sector',
  },
  {
    condition: (i) => i.transfersDataAcrossBorders === 'Yes',
    domain: 'anti_money_laundering',
    getStatus: () => 'DEFERRED',
    trigger: 'Q13: Cross-border (fan-out)',
  },
  
  // Sanctions
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('defense') || s.toLowerCase().includes('dual-use')),
    domain: 'sanctions_export_controls',
    getStatus: () => 'ESCALATED',
    trigger: 'Q5: Sector = Defense/Dual-use',
  },
  {
    condition: (i) => i.issuesDigitalAssets === 'Yes' || i.sectors?.some(s => s.toLowerCase().includes('crypto') || s.toLowerCase().includes('defi') || s.toLowerCase().includes('blockchain') || s.toLowerCase().includes('digital asset')),
    domain: 'sanctions_export_controls',
    getStatus: () => 'ESCALATED',
    trigger: 'Q14/Q5: Digital Assets/Crypto — OFAC exposure',
  },
  {
    condition: (i) => i.transfersDataAcrossBorders === 'Yes',
    domain: 'sanctions_export_controls',
    getStatus: () => 'DEFERRED',
    trigger: 'Q13: Cross-border (fan-out)',
  },
  
  // Cybersecurity
  {
    condition: (i) => i.collectsPersonalData === 'Yes' || i.usesAI === 'Yes',
    domain: 'cybersecurity_information_security',
    getStatus: () => 'MONITORED',
    trigger: 'Q8/Q11: Infrastructure / data security',
  },
  
  // Critical Infrastructure
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('energy') || s.toLowerCase().includes('utilities')),
    domain: 'critical_infrastructure',
    getStatus: () => 'ESCALATED',
    trigger: 'Q5: Sector = Energy/Utilities',
  },
  
  // Platform/Marketplace
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('saas') || s.toLowerCase().includes('marketplace') || s.toLowerCase().includes('platform')),
    domain: 'platform_marketplace_regulation',
    getStatus: () => 'MONITORED',
    trigger: 'Q5: Sector = SaaS/Marketplace',
  },
  
  // Health
  {
    condition: (i) => (i.sensitiveDataTypes || []).some(t => t.toLowerCase().includes('health')),
    domain: 'health_life_sciences',
    getStatus: () => 'ESCALATED',
    trigger: 'Q12: Health/Life Sciences Data',
  },
  
  // Employment
  {
    condition: (i) => i.makesDecisionsAboutIndividuals?.toLowerCase().includes('employment') || i.makesDecisionsAboutIndividuals?.toLowerCase().includes('hiring'),
    domain: 'employment_labor',
    getStatus: () => 'MONITORED',
    trigger: 'Q10: Hiring/HR Systems',
  },
  
  // IP
  {
    condition: (i) => i.usesAI === 'Yes' && (i.aiTrainedOnPublicData === 'Yes' || i.aiTrainedOnPublicData?.toLowerCase().includes('unknown')),
    domain: 'intellectual_property',
    getStatus: () => 'MONITORED',
    trigger: 'Q8: IP-Heavy/Generative Models',
  },
  
  // Environmental
  {
    condition: (i) => i.sectors?.some(s => s.toLowerCase().includes('logistics') || s.toLowerCase().includes('manufacturing')),
    domain: 'environmental_esg',
    getStatus: () => 'MONITORED',
    trigger: 'Q5: Sector = Logistics/Manufacturing',
  },
  
  // Public Sector
  {
    condition: (i) => i.primaryCustomers?.toLowerCase().includes('government') || i.primaryCustomers?.toLowerCase().includes('public'),
    domain: 'public_sector_procurement',
    getStatus: () => 'MONITORED',
    trigger: 'Q7: Customers = Government',
  },
];

// ============================================================================
// MAIN ENGINE FUNCTION
// ============================================================================

export function calculateDomainExposures(intake: IntakeData): DomainExposure[] {
  const exposureMap = new Map<CanonicalDomain, {
    status: SupervisoryStatus;
    triggers: string[];
  }>();

  // Process all mapping rules
  for (const rule of MAPPING_RULES) {
    if (rule.condition(intake)) {
      const status = rule.getStatus(intake);
      const existing = exposureMap.get(rule.domain);

      if (existing) {
        // Apply precedence rule: use highest status
        existing.status = getHigherStatus(existing.status, status);
        if (!existing.triggers.includes(rule.trigger)) {
          existing.triggers.push(rule.trigger);
        }
      } else {
        exposureMap.set(rule.domain, {
          status,
          triggers: [rule.trigger],
        });
      }
    }
  }

  // Determine jurisdictions for rationale/reference lookup
  const jurisdictions: Jurisdiction[] = [];
  for (const j of intake.jurisdictions || []) {
    const jLower = j.toLowerCase();
    if (jLower.includes('united states') || jLower === 'us') jurisdictions.push('US');
    if (jLower.includes('european') || jLower.includes('eu')) jurisdictions.push('EU');
    if (jLower.includes('united kingdom') || jLower === 'uk') jurisdictions.push('UK');
  }
  if (jurisdictions.length === 0) jurisdictions.push('US'); // Default

  // Build final exposure list
  const exposures: DomainExposure[] = [];

  for (const [domain, data] of exposureMap) {
    // Get rationale fragments
    const rationaleFragments = RATIONALE_LIBRARY
      .filter(r => r.domain === domain && 
        (r.jurisdiction === 'ANY' || jurisdictions.includes(r.jurisdiction)) &&
        (r.status === data.status || (data.status === 'ESCALATED' && r.status === 'MONITORED'))
      )
      .map(r => r.fragment);

    const rationale = rationaleFragments.length > 0 
      ? rationaleFragments.join('; ')
      : `${DOMAIN_LABELS[domain]} monitoring required based on declared operating model.`;

    // Get references
    const references = REFERENCE_LIBRARY
      .filter(r => r.domain === domain && (r.jurisdiction === 'ANY' || jurisdictions.includes(r.jurisdiction)))
      .flatMap(r => r.references);

    exposures.push({
      domain,
      displayLabel: DOMAIN_LABELS[domain],
      status: data.status,
      rationale,
      references: [...new Set(references)], // Dedupe
      triggeredBy: data.triggers,
    });
  }

  // Sort by status precedence (ESCALATED first, then MONITORED, etc.)
  exposures.sort((a, b) => {
    const aIndex = STATUS_PRECEDENCE.indexOf(a.status);
    const bIndex = STATUS_PRECEDENCE.indexOf(b.status);
    return bIndex - aIndex; // Higher precedence first
  });

  return exposures;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getStatusColor(status: SupervisoryStatus): { bg: string; hex: string } {
  switch (status) {
    case 'ESCALATED':
      return { bg: '#FFF2CC', hex: '#FFF2CC' };
    case 'MONITORED':
      return { bg: '#FCE4D6', hex: '#FCE4D6' };
    case 'OBSERVED':
      return { bg: '#FFFFFF', hex: '#FFFFFF' };
    case 'DEFERRED':
      return { bg: '#F4B4B4', hex: '#F4B4B4' };
  }
}

export function getStatusDefinition(status: SupervisoryStatus): string {
  switch (status) {
    case 'ESCALATED':
      return 'Referred to legal counsel for review and potential action';
    case 'MONITORED':
      return 'Active tracking; no escalation required at this time';
    case 'OBSERVED':
      return 'Documented for record; no current supervisory action';
    case 'DEFERRED':
      return 'Decision intentionally postponed pending defined trigger';
  }
}

