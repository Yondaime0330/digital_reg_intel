/**
 * DRSR v1 — Static Data Libraries
 * Canonical, Read-Only Content for PDF Generation
 * Version: 1.0-FINAL
 * Status: PROD-READY
 */

import { CanonicalDomain, SupervisoryStatus, Jurisdiction } from './domain-engine';

// ============================================================================
// SECTION 2.2 — REGULATORY UNCERTAINTY LIBRARY
// ============================================================================

export interface UncertaintyItem {
  id: string;
  text: string;
  applicableDomains: CanonicalDomain[];
  jurisdictions: Jurisdiction[];
  addedDate: string;
}

export const UNCERTAINTY_LIBRARY: UncertaintyItem[] = [
  {
    id: 'UNCERT-001',
    text: 'Allocation of BSA/AML compliance responsibility between non-bank program manager and sponsor bank',
    applicableDomains: ['anti_money_laundering', 'financial_regulation'],
    jurisdictions: ['US'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-002',
    text: 'Scope of FDIC brokered deposit rules as applied to BaaS deposit arrangements',
    applicableDomains: ['financial_regulation'],
    jurisdictions: ['US'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-003',
    text: 'Application of money transmission licensing exemptions to specific funds flow structures',
    applicableDomains: ['payments_money_movement'],
    jurisdictions: ['US'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-004',
    text: 'CFPB jurisdictional scope over non-bank fintech infrastructure providers',
    applicableDomains: ['consumer_protection', 'financial_regulation'],
    jurisdictions: ['US'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-005',
    text: 'Classification of utility tokens vs. securities under Howey test post-enforcement environment',
    applicableDomains: ['securities_markets'],
    jurisdictions: ['US'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-006',
    text: 'State-by-state variation in earned wage access regulatory treatment',
    applicableDomains: ['payments_money_movement', 'consumer_protection'],
    jurisdictions: ['US'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-007',
    text: 'AI-generated content copyright ownership and training data liability',
    applicableDomains: ['intellectual_property', 'ai_governance'],
    jurisdictions: ['US', 'EU'],
    addedDate: '2025-01-01',
  },
  {
    id: 'UNCERT-008',
    text: 'Cross-border data transfer mechanism validity post-Schrems II evolution',
    applicableDomains: ['data_protection_privacy'],
    jurisdictions: ['EU', 'GLOBAL'],
    addedDate: '2025-01-01',
  },
];

// ============================================================================
// SECTION 2.3 — ENFORCEMENT REFERENCE LIBRARY
// ============================================================================

export interface EnforcementReference {
  id: string;
  title: string;
  referenceDateDisplay: string;
  referenceDate: string; // ISO date for sorting
  category: string;
  description: string;
  supervisoryStatus: SupervisoryStatus;
  supervisoryRationale: string;
  applicableDomains: CanonicalDomain[];
  jurisdictions: Jurisdiction[];
  sourceUrl?: string;
}

export const ENFORCEMENT_LIBRARY: EnforcementReference[] = [
  {
    id: 'ENF-001',
    title: 'Interagency Third-Party Risk Management Guidance',
    referenceDateDisplay: 'June 2023',
    referenceDate: '2023-06-01',
    category: 'Bank Partner & Third-Party Risk',
    description: 'OCC, FDIC, and Federal Reserve finalized joint guidance establishing comprehensive expectations for banks\' management of third-party relationships, including fintech partnerships.',
    supervisoryStatus: 'ESCALATED',
    supervisoryRationale: 'establishes baseline for sponsor bank due diligence expectations',
    applicableDomains: ['financial_regulation'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-002',
    title: 'Synapse Financial Technologies Bankruptcy',
    referenceDateDisplay: 'April 2024',
    referenceDate: '2024-04-01',
    category: 'Bank Partner & Third-Party Risk',
    description: 'Synapse, a middleware provider connecting fintech applications to partner banks, filed for bankruptcy after disputes with banking partners over ledger reconciliation. The collapse left over 100,000 end users without access to funds.',
    supervisoryStatus: 'ESCALATED',
    supervisoryRationale: 'informs operational resilience and bank partnership documentation requirements',
    applicableDomains: ['financial_regulation'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-003',
    title: 'Evolve Bank & Trust Consent Order',
    referenceDateDisplay: 'June 2024',
    referenceDate: '2024-06-01',
    category: 'Bank Partner & Third-Party Risk',
    description: 'The Federal Reserve issued a consent order requiring Evolve to enhance its fintech partnership oversight, strengthen AML program administration, and improve consumer protection compliance.',
    supervisoryStatus: 'ESCALATED',
    supervisoryRationale: 'demonstrates regulatory expectations and enforcement consequences for sponsor banks',
    applicableDomains: ['financial_regulation', 'anti_money_laundering'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-004',
    title: 'Cross River Bank Consent Order',
    referenceDateDisplay: '2023',
    referenceDate: '2023-06-01',
    category: 'Bank Partner & Third-Party Risk',
    description: 'The FDIC issued a consent order addressing fair lending and compliance management deficiencies related to Cross River\'s partnership lending programs with fintech originators.',
    supervisoryStatus: 'ESCALATED',
    supervisoryRationale: 'underscores regulatory focus on partner bank compliance infrastructure',
    applicableDomains: ['financial_regulation', 'consumer_protection'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-005',
    title: 'CFPB v. Payactiv',
    referenceDateDisplay: 'Sept 2024',
    referenceDate: '2024-09-01',
    category: 'Consumer Protection & Money Transmission',
    description: 'Consent order alleging that earned wage access provider\'s practices constituted deceptive acts under UDAAP. Settlement addressed marketing representations and fee disclosures.',
    supervisoryStatus: 'MONITORED',
    supervisoryRationale: 'relevant to any earned wage access or early pay product offerings',
    applicableDomains: ['consumer_protection', 'payments_money_movement'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-006',
    title: 'CFPB v. Dave enforcement action',
    referenceDateDisplay: 'Nov 2024',
    referenceDate: '2024-11-01',
    category: 'Consumer Protection & Money Transmission',
    description: 'Enforcement action alleging deceptive marketing of cash advance products and improper fee practices, including issues with "tipping" features and subscription fee disclosures.',
    supervisoryStatus: 'MONITORED',
    supervisoryRationale: 'establishes CFPB enforcement posture on tipping and subscription fee disclosures',
    applicableDomains: ['consumer_protection', 'payments_money_movement'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-007',
    title: 'FTC Safeguards Rule compliance deadline',
    referenceDateDisplay: 'Dec 2023',
    referenceDate: '2023-12-01',
    category: 'Data Privacy & Security',
    description: 'FTC Safeguards Rule amendments establish baseline information security requirements for financial institutions, including specific technical controls, risk assessment requirements, and incident response procedures.',
    supervisoryStatus: 'MONITORED',
    supervisoryRationale: 'sets baseline information security requirements for financial institutions',
    applicableDomains: ['data_protection_privacy', 'cybersecurity_information_security'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-008',
    title: 'FDIC fintech brokered deposits guidance',
    referenceDateDisplay: 'Aug 2024',
    referenceDate: '2024-08-01',
    category: 'Bank Partner & Third-Party Risk',
    description: 'FDIC guidance clarifying the application of brokered deposit rules to fintech-bank deposit arrangements, addressing questions about deposit insurance treatment and broker classification.',
    supervisoryStatus: 'MONITORED',
    supervisoryRationale: 'clarifies deposit insurance treatment for BaaS arrangements',
    applicableDomains: ['financial_regulation'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-009',
    title: 'CFPB Section 1033 final rule issued',
    referenceDateDisplay: 'Oct 2024',
    referenceDate: '2024-10-01',
    category: 'Open Banking & Data Rights',
    description: 'CFPB finalized Section 1033 rule establishing consumer rights to access and share financial data with third parties. Implementation timeline is phased by institution size, with largest institutions required to comply by April 2026.',
    supervisoryStatus: 'DEFERRED',
    supervisoryRationale: 'establishes open banking framework; compliance deadlines begin 2026+',
    applicableDomains: ['financial_regulation', 'data_protection_privacy'],
    jurisdictions: ['US'],
  },
  {
    id: 'ENF-010',
    title: 'Section 1033 compliance deadlines begin',
    referenceDateDisplay: '2026+',
    referenceDate: '2026-01-01',
    category: 'Open Banking & Data Rights',
    description: 'Phased implementation timeline for Section 1033 begins, with compliance requirements rolling out based on institution size.',
    supervisoryStatus: 'DEFERRED',
    supervisoryRationale: 'phased implementation timeline',
    applicableDomains: ['financial_regulation', 'data_protection_privacy'],
    jurisdictions: ['US'],
  },
];

// ============================================================================
// SECTION 3 — TIMELINE LIBRARY
// ============================================================================

export interface TimelineEvent {
  id: string;
  eventDate: string; // ISO date for sorting
  eventDateDisplay: string;
  eventTitle: string;
  jurisdiction: string;
  supervisoryStatus: SupervisoryStatus;
  applicableDomains: CanonicalDomain[];
  sortOrder?: number;
}

export const TIMELINE_LIBRARY: TimelineEvent[] = [
  {
    id: 'TL-001',
    eventDate: '2023-06-01',
    eventDateDisplay: 'June 2023',
    eventTitle: 'Interagency TPRM Guidance finalized',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'ESCALATED',
    applicableDomains: ['financial_regulation'],
  },
  {
    id: 'TL-002',
    eventDate: '2023-06-01',
    eventDateDisplay: '2023',
    eventTitle: 'Cross River Bank FDIC Consent Order',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'ESCALATED',
    applicableDomains: ['financial_regulation', 'consumer_protection'],
    sortOrder: 2,
  },
  {
    id: 'TL-003',
    eventDate: '2023-12-01',
    eventDateDisplay: 'Dec 2023',
    eventTitle: 'FTC Safeguards Rule compliance deadline',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'MONITORED',
    applicableDomains: ['data_protection_privacy', 'cybersecurity_information_security'],
  },
  {
    id: 'TL-004',
    eventDate: '2024-04-01',
    eventDateDisplay: 'Apr 2024',
    eventTitle: 'Synapse Financial Technologies bankruptcy',
    jurisdiction: 'US',
    supervisoryStatus: 'ESCALATED',
    applicableDomains: ['financial_regulation'],
  },
  {
    id: 'TL-005',
    eventDate: '2024-06-01',
    eventDateDisplay: 'June 2024',
    eventTitle: 'Evolve Bank & Trust FRB Consent Order',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'ESCALATED',
    applicableDomains: ['financial_regulation', 'anti_money_laundering'],
  },
  {
    id: 'TL-006',
    eventDate: '2024-08-01',
    eventDateDisplay: 'Aug 2024',
    eventTitle: 'FDIC fintech brokered deposits guidance',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'MONITORED',
    applicableDomains: ['financial_regulation'],
  },
  {
    id: 'TL-007',
    eventDate: '2024-09-01',
    eventDateDisplay: 'Sept 2024',
    eventTitle: 'CFPB v. Payactiv consent order',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'MONITORED',
    applicableDomains: ['consumer_protection', 'payments_money_movement'],
  },
  {
    id: 'TL-008',
    eventDate: '2024-10-01',
    eventDateDisplay: 'Oct 2024',
    eventTitle: 'CFPB Section 1033 final rule issued',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'DEFERRED',
    applicableDomains: ['financial_regulation', 'data_protection_privacy'],
  },
  {
    id: 'TL-009',
    eventDate: '2024-11-01',
    eventDateDisplay: 'Nov 2024',
    eventTitle: 'CFPB v. Dave enforcement action',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'MONITORED',
    applicableDomains: ['consumer_protection', 'payments_money_movement'],
  },
  {
    id: 'TL-010',
    eventDate: '2026-01-01',
    eventDateDisplay: '2026+',
    eventTitle: 'Section 1033 compliance deadlines begin',
    jurisdiction: 'US Federal',
    supervisoryStatus: 'DEFERRED',
    applicableDomains: ['financial_regulation', 'data_protection_privacy'],
  },
];

// ============================================================================
// APPENDIX A — ENFORCEMENT CASE DETAILS
// ============================================================================

export interface CaseDetail {
  id: string;
  enforcementReferenceId: string;
  title: string;
  entity?: string;
  authority: string;
  filingDate?: string;
  issuedDate?: string;
  outcome?: string;
  keyFindings: string;
  detailedSummary: string;
  supervisoryRelevance: string;
}

export const CASE_DETAIL_LIBRARY: CaseDetail[] = [
  {
    id: 'CASE-001',
    enforcementReferenceId: 'ENF-002',
    title: 'Synapse Financial Technologies Bankruptcy',
    entity: 'Synapse Financial Technologies, Inc.',
    filingDate: 'April 2024',
    outcome: 'Chapter 11 bankruptcy; customer funds frozen; multi-party reconciliation dispute',
    keyFindings: 'Middleware provider collapse exposed ledger reconciliation risks',
    detailedSummary: 'Synapse, a middleware provider connecting fintech applications to partner banks, filed for bankruptcy after disputes with banking partners over ledger reconciliation. The collapse left over 100,000 end users without access to funds and exposed systemic risks in multi-party BaaS arrangements.',
    supervisoryRelevance: 'Demonstrated concentration risk in middleware-dependent BaaS models, inadequacy of bankruptcy protections for end users, and critical importance of direct contractual relationships and reconciliation controls.',
    authority: 'U.S. Bankruptcy Court',
  },
  {
    id: 'CASE-002',
    enforcementReferenceId: 'ENF-003',
    title: 'Evolve Bank & Trust — Federal Reserve Consent Order',
    entity: 'Evolve Bank & Trust',
    authority: 'Federal Reserve Board',
    issuedDate: 'June 2024',
    keyFindings: 'Deficiencies in third-party risk management, BSA/AML compliance, consumer protection',
    detailedSummary: 'The Federal Reserve issued a consent order requiring Evolve to enhance its fintech partnership oversight, strengthen AML program administration, and improve consumer protection compliance. The order explicitly addressed the bank\'s responsibilities as a sponsor bank for fintech programs.',
    supervisoryRelevance: 'Established clear regulatory expectations for sponsor banks\' oversight of fintech partners and demonstrated enforcement consequences for compliance deficiencies in BaaS programs.',
  },
  {
    id: 'CASE-003',
    enforcementReferenceId: 'ENF-004',
    title: 'Cross River Bank — FDIC Consent Order',
    entity: 'Cross River Bank',
    authority: 'Federal Deposit Insurance Corporation',
    issuedDate: '2023',
    keyFindings: 'Fair lending deficiencies; compliance management gaps in partnership lending',
    detailedSummary: 'The FDIC issued a consent order addressing fair lending and compliance management deficiencies related to Cross River\'s partnership lending programs with fintech originators.',
    supervisoryRelevance: 'Reinforced that sponsor banks bear ultimate responsibility for fair lending compliance in partnership programs and that fintech partners must support bank compliance infrastructure.',
  },
  {
    id: 'CASE-004',
    enforcementReferenceId: 'ENF-001',
    title: 'Interagency Third-Party Risk Management Guidance',
    authority: 'OCC, FDIC, Federal Reserve (joint)',
    issuedDate: 'June 6, 2023',
    keyFindings: 'Comprehensive expectations for banks\' management of third-party relationships',
    detailedSummary: 'OCC, FDIC, and Federal Reserve finalized joint guidance establishing comprehensive expectations for banks\' management of third-party relationships, including fintech partnerships. The guidance addresses risk management lifecycle from planning through termination.',
    supervisoryRelevance: 'Establishes baseline for sponsor bank due diligence expectations; creates framework for bank-fintech relationship oversight that all BaaS participants must understand.',
  },
  {
    id: 'CASE-005',
    enforcementReferenceId: 'ENF-005',
    title: 'CFPB v. Payactiv',
    entity: 'Payactiv, Inc.',
    authority: 'Consumer Financial Protection Bureau',
    issuedDate: 'September 2024',
    keyFindings: 'Earned wage access provider practices constituted deceptive acts under UDAAP',
    detailedSummary: 'Consent order alleging that earned wage access provider\'s practices constituted deceptive acts under UDAAP. Settlement addressed marketing representations and fee disclosures.',
    supervisoryRelevance: 'Relevant to any earned wage access or early pay product offerings; establishes CFPB enforcement posture on EWA products.',
  },
  {
    id: 'CASE-006',
    enforcementReferenceId: 'ENF-006',
    title: 'CFPB v. Dave',
    entity: 'Dave Inc.',
    authority: 'Consumer Financial Protection Bureau',
    issuedDate: 'November 2024',
    keyFindings: 'Deceptive marketing of cash advance products; improper fee practices',
    detailedSummary: 'Enforcement action alleging deceptive marketing of cash advance products and improper fee practices, including issues with "tipping" features and subscription fee disclosures.',
    supervisoryRelevance: 'Informs fee disclosure and marketing compliance; establishes CFPB enforcement posture on tipping and subscription fee disclosures for fintech cash advance products.',
  },
  {
    id: 'CASE-007',
    enforcementReferenceId: 'ENF-007',
    title: 'FTC Safeguards Rule Compliance',
    authority: 'Federal Trade Commission',
    issuedDate: 'December 2023',
    keyFindings: 'Information security requirements for financial institutions',
    detailedSummary: 'FTC Safeguards Rule amendments establish baseline information security requirements for financial institutions, including specific technical controls, risk assessment requirements, and incident response procedures.',
    supervisoryRelevance: 'Sets baseline information security requirements for financial institutions and their service providers; non-compliance creates enforcement exposure.',
  },
  {
    id: 'CASE-008',
    enforcementReferenceId: 'ENF-008',
    title: 'FDIC Fintech Brokered Deposits Guidance',
    authority: 'Federal Deposit Insurance Corporation',
    issuedDate: 'August 2024',
    keyFindings: 'Clarification of brokered deposit rules for BaaS arrangements',
    detailedSummary: 'FDIC guidance clarifying the application of brokered deposit rules to fintech-bank deposit arrangements, addressing questions about deposit insurance treatment and broker classification.',
    supervisoryRelevance: 'Clarifies deposit insurance treatment for BaaS arrangements; informs partnership structuring decisions.',
  },
  {
    id: 'CASE-009',
    enforcementReferenceId: 'ENF-009',
    title: 'CFPB Section 1033 Final Rule',
    authority: 'Consumer Financial Protection Bureau',
    issuedDate: 'October 2024',
    keyFindings: 'Open banking data access framework established',
    detailedSummary: 'CFPB finalized Section 1033 rule establishing consumer rights to access and share financial data with third parties. Implementation timeline is phased by institution size, with largest institutions required to comply by April 2026.',
    supervisoryRelevance: 'Establishes open banking framework; compliance decisions deferred pending partner bank implementation timelines; requires monitoring of partner bank readiness.',
  },
];

// ============================================================================
// FILTER FUNCTIONS
// ============================================================================

export function filterUncertainties(
  triggeredDomains: CanonicalDomain[],
  jurisdictions: Jurisdiction[]
): UncertaintyItem[] {
  return UNCERTAINTY_LIBRARY.filter(u =>
    u.applicableDomains.some(d => triggeredDomains.includes(d)) &&
    u.jurisdictions.some(j => jurisdictions.includes(j) || j === 'GLOBAL')
  );
}

export function filterEnforcement(
  triggeredDomains: CanonicalDomain[],
  jurisdictions: Jurisdiction[]
): EnforcementReference[] {
  return ENFORCEMENT_LIBRARY
    .filter(e =>
      e.applicableDomains.some(d => triggeredDomains.includes(d)) &&
      e.jurisdictions.some(j => jurisdictions.includes(j) || j === 'GLOBAL')
    )
    .sort((a, b) => new Date(b.referenceDate).getTime() - new Date(a.referenceDate).getTime());
}

export function filterTimeline(
  triggeredDomains: CanonicalDomain[],
  jurisdictions: Jurisdiction[]
): TimelineEvent[] {
  return TIMELINE_LIBRARY
    .filter(t =>
      t.applicableDomains.some(d => triggeredDomains.includes(d))
    )
    .sort((a, b) => {
      const dateCompare = new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
      if (dateCompare !== 0) return dateCompare;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
}

export function filterCaseDetails(
  enforcementIds: string[]
): CaseDetail[] {
  return CASE_DETAIL_LIBRARY.filter(c => enforcementIds.includes(c.enforcementReferenceId));
}

export function groupEnforcementByCategory(
  enforcement: EnforcementReference[]
): Map<string, EnforcementReference[]> {
  const grouped = new Map<string, EnforcementReference[]>();
  
  for (const e of enforcement) {
    const category = e.category;
    if (!grouped.has(category)) {
      grouped.set(category, []);
    }
    grouped.get(category)!.push(e);
  }
  
  // Sort within each category by date descending
  const categories = Array.from(grouped.keys());
  for (const category of categories) {
    const items = grouped.get(category)!;
    items.sort((a, b) => new Date(b.referenceDate).getTime() - new Date(a.referenceDate).getTime());
  }
  
  return grouped;
}

