/**
 * DRSR v2 — Generation Orchestrator
 * Deterministic generation of Sections 1, 2, and scaffolded Section 3
 * from v2 intake data. No external dependencies.
 */

import {
  calculateDomainExposures,
  IntakeData,
  DomainExposure,
  CanonicalDomain,
  Jurisdiction,
  DOMAIN_LABELS,
} from './domain-engine';
import {
  filterUncertainties,
  filterEnforcement,
  filterTimeline,
  groupEnforcementByCategory,
} from './static-libraries';
import { checkEnforcementFlag } from './enforcement-flags';
import {
  determineSectorVariant,
  getSectorTemplate,
  BAAS_SERVICES,
  AI_CAPABILITIES,
  CRYPTO_ACTIVITIES,
  SERVICE_DOMAIN_MAP,
  type SectorVariant,
  type ServiceDefinition,
} from './sector-templates';
import type {
  V2IntakeData,
  Section1Content,
  Section2Content,
  Section3Content,
  DRSRRecord,
  PostureMatrixRow,
  ServiceMatrixRow,
  PartnerBankLinkageRow,
  SARDomainSection,
  EvidenceIndexEntry,
} from './types';

// ============================================================================
// RECORD ID GENERATION
// ============================================================================

function generateRecordId(companyName: string): string {
  const year = new Date().getFullYear();
  const ts = Date.now().toString();
  let hash = 0;
  for (let i = 0; i < ts.length; i++) {
    hash = ((hash << 5) - hash) + ts.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().slice(0, 5).padStart(5, '0');
  return `DRSR-${year}-${hex}`;
}

function formatDateLong(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// ============================================================================
// CONVERT V2 INTAKE TO V1 ENGINE INPUT
// ============================================================================

function toEngineIntake(intake: V2IntakeData): IntakeData {
  return {
    sectors: intake.sectors,
    jurisdictions: intake.jurisdictions,
    primaryCustomers: intake.primaryCustomers,
    usesAI: intake.usesAI,
    aiTrainedOnPublicData: intake.aiTrainedOnPublicData,
    makesDecisionsAboutIndividuals: intake.makesDecisionsAboutIndividuals,
    collectsPersonalData: intake.collectsPersonalData,
    sensitiveDataTypes: intake.sensitiveDataTypes,
    transfersDataAcrossBorders: intake.transfersDataAcrossBorders,
    issuesDigitalAssets: intake.issuesDigitalAssets,
    providesCustodialServices: intake.providesCustodialServices,
    usesDAO: intake.usesDAO,
    registeredWithFinancialRegulator: intake.registeredWithFinancialRegulator,
  };
}

function resolveJurisdictions(intake: V2IntakeData): Jurisdiction[] {
  const jurisdictions: Jurisdiction[] = [];
  for (const j of intake.jurisdictions || []) {
    const jl = j.toLowerCase();
    if (jl.includes('united states') || jl === 'us') jurisdictions.push('US');
    if (jl.includes('european') || jl.includes('eu')) jurisdictions.push('EU');
    if (jl.includes('united kingdom') || jl === 'uk') jurisdictions.push('UK');
    if (jl.includes('canada') || jl === 'can') jurisdictions.push('CAN');
    if (jl.includes('australia') || jl === 'au') jurisdictions.push('AU');
    if (jl.includes('singapore') || jl === 'sg') jurisdictions.push('SG');
  }
  if (jurisdictions.length === 0) jurisdictions.push('US');
  return [...new Set(jurisdictions)];
}

// ============================================================================
// SECTION 1 GENERATOR — RAR
// ============================================================================

function generateSection1(
  intake: V2IntakeData,
  exposures: DomainExposure[],
  jurisdictions: Jurisdiction[],
  variant: SectorVariant,
): Section1Content {
  const template = getSectorTemplate(variant);
  const triggeredDomains = exposures.map(e => e.domain);

  // Posture at a Glance — group by status
  const statusGroups: Record<string, string[]> = {
    ESCALATED: [], MONITORED: [], OBSERVED: [], DEFERRED: [],
  };
  for (const exp of exposures) {
    statusGroups[exp.status].push(exp.displayLabel);
  }
  const postureAtAGlance = (['ESCALATED', 'MONITORED', 'OBSERVED', 'DEFERRED'] as const)
    .filter(s => statusGroups[s].length > 0)
    .map(status => ({
      status,
      summary: statusGroups[status].join('; '),
    }));

  // Posture matrix
  const postureMatrix: PostureMatrixRow[] = exposures.map(exp => ({
    domain: exp.domain,
    displayLabel: exp.displayLabel,
    status: exp.status,
    rationale: exp.rationale.split(';').map(s => s.trim()).filter(Boolean),
    references: exp.references,
  }));

  // Uncertainties
  const uncertainties = filterUncertainties(triggeredDomains, jurisdictions)
    .map(u => u.text);

  // Enforcement developments
  const enforcement = filterEnforcement(triggeredDomains, jurisdictions);
  const enforcementDevelopments = enforcement.map(e => ({
    title: e.title,
    dateDisplay: e.referenceDateDisplay,
    description: e.description,
    status: e.supervisoryStatus,
  }));

  // Timeline
  const timelineEvents = filterTimeline(triggeredDomains, jurisdictions);
  const timeline = timelineEvents.map(t => ({
    date: t.eventDate,
    dateDisplay: t.eventDateDisplay,
    event: t.eventTitle,
    jurisdiction: t.jurisdiction,
    status: t.supervisoryStatus,
  }));

  // Company context
  const companyContext: Section1Content['companyContext'] = {
    sector: intake.sectors.join(' / '),
    businessModel: intake.companyDescription,
    customerBase: intake.primaryCustomers,
  };
  if (intake.hasSponsorBank) {
    companyContext.bankPartnership = 'Operates via sponsor bank relationship(s); does not hold bank charter';
  }
  if (intake.usesAI === 'Yes' && intake.aiCapabilities?.length) {
    companyContext.aiDeployment = intake.aiDeploymentContext || 'AI systems deployed';
  }
  if (intake.custodyDeclaration) {
    companyContext.custodyStatus = intake.custodyDeclaration;
  }

  return {
    executiveSummary: {
      sectorVariant: variant,
      documentSubtitle: template.documentSubtitle,
      whyText: template.whyText,
    },
    recordScope: {
      jurisdictionsCovered: intake.jurisdictions.join('; ') || 'United States (Federal + State)',
      regulatoryDomains: exposures.map(e => e.displayLabel).join('; '),
      temporalScope: `Publicly observable regulatory and enforcement activity through ${formatDateLong(intake.recordDate)}`,
    },
    companyContext,
    postureAtAGlance,
    postureMatrix,
    uncertainties,
    enforcementDevelopments,
    timeline,
  };
}

// ============================================================================
// SECTION 2 GENERATOR — SAA
// ============================================================================

function buildServicesMatrix(
  intake: V2IntakeData,
  variant: SectorVariant,
): ServiceMatrixRow[] | undefined {
  if (variant === 'baas' || (variant === 'multi' && intake.hasSponsorBank)) {
    return BAAS_SERVICES.map(svc => ({
      service: svc.service,
      performed: (intake.servicesPerformed || []).some(
        sp => sp.toLowerCase().includes(svc.service.toLowerCase().split('/')[0].trim().toLowerCase())
          || svc.service.toLowerCase().includes(sp.toLowerCase().split('/')[0].trim().toLowerCase())
      ),
      regulatoryNexus: svc.regulatoryNexus,
    }));
  }
  return undefined;
}

function buildAICapabilitiesMatrix(
  intake: V2IntakeData,
  variant: SectorVariant,
): ServiceMatrixRow[] | undefined {
  if ((variant === 'ai' || variant === 'multi') && intake.usesAI === 'Yes') {
    return AI_CAPABILITIES.map(cap => ({
      service: cap.service,
      performed: (intake.aiCapabilities || []).some(
        ac => ac.toLowerCase().includes(cap.service.toLowerCase().split('/')[0].trim().toLowerCase())
          || cap.service.toLowerCase().includes(ac.toLowerCase().split('/')[0].trim().toLowerCase())
      ),
      regulatoryNexus: cap.regulatoryNexus,
    }));
  }
  return undefined;
}

function buildDigitalAssetMatrix(
  intake: V2IntakeData,
  variant: SectorVariant,
): ServiceMatrixRow[] | undefined {
  if ((variant === 'crypto' || variant === 'multi') && intake.issuesDigitalAssets === 'Yes') {
    return CRYPTO_ACTIVITIES.map(act => ({
      service: act.service,
      performed: (intake.digitalAssetActivities || []).some(
        da => da.toLowerCase().includes(act.service.toLowerCase().split('/')[0].trim().toLowerCase())
          || act.service.toLowerCase().includes(da.toLowerCase().split('/')[0].trim().toLowerCase())
      ),
      regulatoryNexus: act.regulatoryNexus,
    }));
  }
  return undefined;
}

function generateSection2(
  intake: V2IntakeData,
  exposures: DomainExposure[],
  variant: SectorVariant,
): Section2Content {
  // Services matrices
  const declaredServicesMatrix = buildServicesMatrix(intake, variant);
  const declaredAICapabilitiesMatrix = buildAICapabilitiesMatrix(intake, variant);
  const declaredDigitalAssetActivitiesMatrix = buildDigitalAssetMatrix(intake, variant);

  // Partner bank linkage
  let partnerBankLinkage: PartnerBankLinkageRow[] | undefined;
  const enforcementFlags: string[] = [];

  if (intake.sponsorBanks && intake.sponsorBanks.length > 0) {
    partnerBankLinkage = intake.sponsorBanks.map(bank => {
      const flag = checkEnforcementFlag(bank.bankName);
      if (flag) enforcementFlags.push(flag.flagText);
      return {
        bankName: bank.bankName,
        relationshipType: bank.relationshipType || 'BaaS Sponsor',
        servicesEnabled: bank.servicesEnabled?.join(', ') || intake.servicesPerformed?.join(', ') || '',
        effectiveDate: bank.effectiveDate || '',
        enforcementFlag: flag?.flagText,
      };
    });
  }

  // Supervisory exposure from operational scale
  const supervisoryExposure = [];
  const servicesPerformed = intake.servicesPerformed || [];

  if (servicesPerformed.some(s => s.toLowerCase().includes('aml') || s.toLowerCase().includes('kyc'))) {
    supervisoryExposure.push({
      service: 'AML/KYC services',
      scale: intake.platformClientCount ? `for ${intake.platformClientCount} client relationships` : '',
      checked: true,
    });
  }
  if (servicesPerformed.some(s => s.toLowerCase().includes('payment'))) {
    supervisoryExposure.push({
      service: 'Payments processing',
      scale: intake.monthlyTransactionVolume ? `representing approximately ${intake.monthlyTransactionVolume} monthly volume` : '',
      checked: true,
    });
  }
  if (servicesPerformed.some(s => s.toLowerCase().includes('deposit'))) {
    supervisoryExposure.push({
      service: 'Deposit enablement',
      scale: intake.endUserAccountCount ? `across programs (~${intake.endUserAccountCount} end-user accounts)` : '',
      checked: true,
    });
  }
  if (servicesPerformed.some(s => s.toLowerCase().includes('card'))) {
    supervisoryExposure.push({ service: 'Card issuance', scale: '', checked: true });
  }
  if (servicesPerformed.some(s => s.toLowerCase().includes('lending'))) {
    supervisoryExposure.push({ service: 'Lending enablement', scale: 'N/A — not performed', checked: false });
  }

  // Responsibility allocation acknowledgment
  const responsibilityAllocation = [
    'Program Agreement',
    'Compliance Addendum',
    'Separate Responsibility Matrix (e.g., BSA/AML Responsibility Matrix)',
  ];

  // Posture acknowledgment
  const postureAcknowledgment = [
    'ESCALATED domains in Section 1 have been reviewed against our declared services',
    'Directly applicable enforcement (if any) has been flagged for internal review',
    'Uncertainty areas have been discussed with counsel',
    'Partner bank linkage has been cross-referenced against enforcement summaries',
    'Section 3 (SAR) has been initiated for ESCALATED domains',
  ];

  // Escalated domain applicability
  const escalatedExposures = exposures.filter(e => e.status === 'ESCALATED');
  const escalatedDomainApplicability = escalatedExposures.map((exp, idx) => ({
    domain: exp.displayLabel,
    directApplicability: '',
    sarReference: `Section 3.${idx + 2}`,
  }));

  // Attestation
  const ownerRole = intake.supervisoryOwnerRole === 'Other' && intake.supervisoryOwnerRoleOther
    ? intake.supervisoryOwnerRoleOther
    : intake.supervisoryOwnerRole;

  return {
    declaredServicesMatrix,
    declaredAICapabilitiesMatrix,
    declaredDigitalAssetActivitiesMatrix,
    partnerBankLinkage,
    enforcementFlags,
    supervisoryExposure,
    responsibilityAllocation,
    postureAcknowledgment,
    escalatedDomainApplicability,
    attestation: {
      supervisoryOwnerName: intake.supervisoryOwnerName,
      supervisoryOwnerRole: ownerRole,
      authorityChecks: [ownerRole],
      attestationDate: intake.recordDate,
    },
  };
}

// ============================================================================
// SECTION 3 GENERATOR — SAR (scaffold only)
// ============================================================================

function generateSection3(
  intake: V2IntakeData,
  exposures: DomainExposure[],
  variant: SectorVariant,
): Section3Content {
  const escalated = exposures.filter(e => e.status === 'ESCALATED');
  const allPerformed = intake.servicesPerformed || [];
  const allAICaps = intake.aiCapabilities || [];
  const allDAActivities = intake.digitalAssetActivities || [];
  const allDeclared = [...allPerformed, ...allAICaps, ...allDAActivities];

  const domainSections: SARDomainSection[] = escalated.map(exp => {
    // Determine impacted services from the mapping
    const mappedServices = SERVICE_DOMAIN_MAP[exp.displayLabel] || [];
    const impactedServices = mappedServices
      .filter(svc => allDeclared.some(d =>
        d.toLowerCase().includes(svc.toLowerCase().split('/')[0].trim().toLowerCase())
        || svc.toLowerCase().includes(d.toLowerCase().split('/')[0].trim().toLowerCase())
      ))
      .map(svc => ({
        service: svc,
        operationalScale: '',
        applicability: 'High',
      }));

    // If no specific services matched, add a generic one
    if (impactedServices.length === 0) {
      impactedServices.push({
        service: exp.displayLabel,
        operationalScale: '',
        applicability: 'High',
      });
    }

    // Impacted partners (if applicable)
    let impactedPartners: SARDomainSection['impactedPartners'];
    if (intake.sponsorBanks && intake.sponsorBanks.length > 0) {
      impactedPartners = intake.sponsorBanks.map(bank => {
        const flag = checkEnforcementFlag(bank.bankName);
        return {
          bankName: bank.bankName,
          servicesEnabled: bank.servicesEnabled?.join(', ') || '',
          enforcementFlag: flag ? `YES — ${flag.authority} ${flag.date}` : 'No',
        };
      });
    }

    return {
      domain: exp.domain,
      displayLabel: exp.displayLabel,
      status: exp.status,
      rationale: exp.rationale.split(';').map(s => s.trim()).filter(Boolean),
      impactedServices,
      impactedPartners,
      actions: [],
      reasonablenessStatement: '[To be completed by Supervisory Owner]',
    };
  });

  // Empty evidence index with placeholder rows
  const evidenceIndex: EvidenceIndexEntry[] = Array.from({ length: 5 }, (_, i) => ({
    ref: `EV-${String(i + 1).padStart(3, '0')}`,
    description: '',
    date: '',
    locationCustodian: '',
  }));

  const ownerRole = intake.supervisoryOwnerRole === 'Other' && intake.supervisoryOwnerRoleOther
    ? intake.supervisoryOwnerRoleOther
    : intake.supervisoryOwnerRole;

  return {
    domainSections,
    evidenceIndex,
    registerIntegrity: {
      registerCreated: intake.recordDate,
      lastEntryAdded: intake.recordDate,
      registerOwner: `${intake.supervisoryOwnerName}, ${ownerRole}`,
    },
    acknowledgment: {
      supervisoryOwnerName: intake.supervisoryOwnerName,
      supervisoryOwnerRole: ownerRole,
      date: intake.recordDate,
    },
  };
}

// ============================================================================
// MAIN GENERATION FUNCTION
// ============================================================================

export function generateDRSR(intake: V2IntakeData): DRSRRecord {
  const variant = determineSectorVariant(intake.sectors);
  const engineIntake = toEngineIntake(intake);
  const exposures = calculateDomainExposures(engineIntake);
  const jurisdictions = resolveJurisdictions(intake);

  const section1 = generateSection1(intake, exposures, jurisdictions, variant);
  const section2 = generateSection2(intake, exposures, variant);
  const section3 = generateSection3(intake, exposures, variant);

  return {
    recordId: generateRecordId(intake.companyName),
    recordDate: intake.recordDate,
    recordType: intake.recordType || 'Baseline DRSR',
    companyName: intake.companyName,
    sectorVariant: variant,
    section1,
    section2,
    section3,
    generatedAt: new Date().toISOString(),
  };
}
