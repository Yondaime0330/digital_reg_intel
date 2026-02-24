/**
 * DRSR v2 — Shared Types
 * Central type definitions for the 3-section DRSR structure
 */

import { CanonicalDomain, SupervisoryStatus, Jurisdiction, DomainExposure } from './domain-engine';

// ============================================================================
// INTAKE DATA (v2 — extended)
// ============================================================================

export interface SponsorBank {
  bankName: string;
  relationshipType: string;
  servicesEnabled: string[];
  effectiveDate: string;
}

export interface V2IntakeData {
  // Record framing
  recordType: string;
  recordDate: string;

  // Company identification
  companyName: string;
  companyWebsite?: string;
  companyDescription: string;

  // Supervisory owner
  supervisoryOwnerName: string;
  supervisoryOwnerRole: string;
  supervisoryOwnerRoleOther?: string;
  supervisoryOwnerAuthorityConfirmed: boolean;

  // Sector & jurisdiction
  sectors: string[];
  jurisdictions: string[];
  primaryCustomers: string;

  // BaaS / Sponsor bank (conditional on sector)
  hasSponsorBank?: boolean;
  sponsorBanks?: SponsorBank[];

  // Services performed (conditional on sponsor bank)
  servicesPerformed?: string[];

  // AI / Algorithmic systems (conditional on sector)
  usesAI?: string;
  aiCapabilities?: string[];
  aiDeploymentContext?: string;
  euAIExposure?: string;
  aiDataTypes?: string[];
  aiDecisionCategories?: string[];
  aiTrainingDataSources?: string[];
  aiTrainedOnPublicData?: string;
  makesDecisionsAboutIndividuals?: string;

  // Digital assets (conditional on sector)
  issuesDigitalAssets?: string;
  digitalAssetActivities?: string[];
  custodyDeclaration?: string;
  euDigitalAssetExposure?: string;
  retailConsumerExposure?: string;
  providesCustodialServices?: string;
  usesDAO?: string;

  // Data handling
  collectsPersonalData?: string;
  sensitiveDataTypes?: string[];
  transfersDataAcrossBorders?: string;

  // Financial regulation
  registeredWithFinancialRegulator?: string;
  financialRegulatorDetails?: string;

  // Operational scale
  monthlyTransactionVolume?: string;
  endUserAccountCount?: string;
  platformClientCount?: string;

  // Governance
  raisedInstitutionalCapital: string;

  // Attestation
  informationAccurate: boolean;
  understandsAwarenessNotCompliance: boolean;
  acknowledgesNotLegalAdvice: boolean;
  submittedBy: string;
  submittedByTitle?: string;
}

// ============================================================================
// SECTION 1: RAR — Regulatory Awareness Record (immutable)
// ============================================================================

export interface PostureAtAGlance {
  status: SupervisoryStatus;
  summary: string;
}

export interface PostureMatrixRow {
  domain: CanonicalDomain;
  displayLabel: string;
  status: SupervisoryStatus;
  rationale: string[];
  references: string[];
}

export interface EnforcementDevelopment {
  title: string;
  dateDisplay: string;
  description: string;
  status: SupervisoryStatus;
}

export interface TimelineEntry {
  date: string;
  dateDisplay: string;
  event: string;
  jurisdiction: string;
  status: SupervisoryStatus;
}

export interface Section1Content {
  executiveSummary: {
    sectorVariant: 'baas' | 'ai' | 'crypto' | 'multi';
    documentSubtitle: string;
    whyText: string;
  };
  recordScope: {
    jurisdictionsCovered: string;
    regulatoryDomains: string;
    temporalScope: string;
  };
  companyContext: {
    sector: string;
    businessModel: string;
    bankPartnership?: string;
    customerBase: string;
    fundsFlow?: string;
    aiDeployment?: string;
    custodyStatus?: string;
    geographicExposure?: string;
  };
  postureAtAGlance: PostureAtAGlance[];
  postureMatrix: PostureMatrixRow[];
  uncertainties: string[];
  enforcementDevelopments: EnforcementDevelopment[];
  timeline: TimelineEntry[];
}

// ============================================================================
// SECTION 2: SAA — Supervisory Applicability & Attestation (immutable)
// ============================================================================

export interface ServiceMatrixRow {
  service: string;
  performed: boolean;
  regulatoryNexus: string;
}

export interface PartnerBankLinkageRow {
  bankName: string;
  relationshipType: string;
  servicesEnabled: string;
  effectiveDate: string;
  enforcementFlag?: string;
}

export interface SupervisoryExposureService {
  service: string;
  scale: string;
  checked: boolean;
}

export interface EscalatedDomainApplicability {
  domain: string;
  directApplicability: string;
  sarReference: string;
}

export interface Section2Content {
  declaredServicesMatrix?: ServiceMatrixRow[];
  declaredAICapabilitiesMatrix?: ServiceMatrixRow[];
  declaredDigitalAssetActivitiesMatrix?: ServiceMatrixRow[];
  partnerBankLinkage?: PartnerBankLinkageRow[];
  enforcementFlags: string[];
  supervisoryExposure: SupervisoryExposureService[];
  responsibilityAllocation: string[];
  postureAcknowledgment: string[];
  escalatedDomainApplicability: EscalatedDomainApplicability[];
  attestation: {
    supervisoryOwnerName: string;
    supervisoryOwnerRole: string;
    authorityChecks: string[];
    attestationDate: string;
  };
  marketExposure?: {
    markets: Array<{
      market: string;
      revenuePercent: string;
      customerTypes: string;
      keyRegulations: string;
    }>;
    applicabilityFlags: string[];
  };
}

// ============================================================================
// SECTION 3: SAR — Supervisory Action Register (append-only)
// ============================================================================

export interface SARActionEntry {
  id: string;
  date: string;
  actionType: 'Escalation' | 'Review' | 'Update' | 'No Action - Reviewed' | 'Deferral' | 'Training';
  description: string;
  evidenceRef: string;
  createdAt: string;
}

export interface SARDomainSection {
  domain: string;
  displayLabel: string;
  status: SupervisoryStatus;
  rationale: string[];
  impactedServices: Array<{
    service: string;
    operationalScale: string;
    applicability: string;
  }>;
  impactedPartners?: Array<{
    bankName: string;
    servicesEnabled: string;
    enforcementFlag: string;
  }>;
  actions: SARActionEntry[];
  reasonablenessStatement: string;
}

export interface EvidenceIndexEntry {
  ref: string;
  description: string;
  date: string;
  locationCustodian: string;
}

export interface Section3Content {
  domainSections: SARDomainSection[];
  evidenceIndex: EvidenceIndexEntry[];
  registerIntegrity: {
    registerCreated: string;
    lastEntryAdded: string;
    registerOwner: string;
  };
  acknowledgment: {
    supervisoryOwnerName: string;
    supervisoryOwnerRole: string;
    date: string;
  };
}

// ============================================================================
// FULL DRSR RECORD (stored in DB)
// ============================================================================

export interface DRSRRecord {
  recordId: string;
  recordDate: string;
  recordType: string;
  companyName: string;
  sectorVariant: 'baas' | 'ai' | 'crypto' | 'multi';

  section1: Section1Content;
  section2: Section2Content;
  section3: Section3Content;

  generatedAt: string;
}
