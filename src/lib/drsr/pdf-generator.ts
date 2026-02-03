/**
 * DRSR v1 — PDF Generator
 * Generates Digital Regulatory Supervision Record PDF
 * Version: 1.0-FINAL
 * Status: PROD-READY
 */

import { jsPDF } from 'jspdf';
import * as fs from 'fs';
import * as path from 'path';
import {
  calculateDomainExposures,
  getStatusColor,
  getStatusDefinition,
  DomainExposure,
  IntakeData,
  CanonicalDomain,
  SupervisoryStatus,
  Jurisdiction,
} from './domain-engine';
import {
  filterUncertainties,
  filterEnforcement,
  filterTimeline,
  filterCaseDetails,
  groupEnforcementByCategory,
  UncertaintyItem,
  EnforcementReference,
  TimelineEvent,
  CaseDetail,
} from './static-libraries';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface DRSRData {
  _id: string;
  record_id_display?: string;
  company_name: string;
  company_website?: string;
  purpose: string;
  record_date: Date | string;
  record_date_confirmed: boolean;
  sectors: string[];
  other_sector?: string;
  jurisdictions: string[];
  other_jurisdiction?: string;
  primary_customers: string;
  uses_ai?: string;
  ai_trained_on_public_data?: string;
  makes_decisions_about_individuals?: string;
  collects_personal_data?: string;
  sensitive_data_types: string[];
  transfers_data_across_borders?: string;
  issues_digital_assets?: string;
  provides_custodial_services?: string;
  uses_dao?: string;
  registered_with_financial_regulator?: string;
  financial_regulator_details?: string;
  regulatory_oversight_role: string;
  other_oversight_role?: string;
  raised_institutional_capital: string;
  company_description: string;
  information_accurate: boolean;
  understands_awareness_not_compliance: boolean;
  acknowledges_not_legal_advice: boolean;
  submitted_by: string;
  submission_date: Date | string;
  created_at: Date | string;
}

// ============================================================================
// PDF CONFIGURATION
// ============================================================================

const CONFIG = {
  margin: 0.75, // inches
  pageWidth: 8.5, // US Letter
  pageHeight: 11, // US Letter
  contentWidth: 7, // 8.5 - 2 margins
  fontSize: {
    title: 18,
    sectionTitle: 14,
    heading: 12,
    body: 10,
    small: 9,
    tiny: 8,
    footer: 7,
  },
  lineHeight: 0.18, // inches per line
  tableRowHeight: 0.25,
  logicVersion: '1.0.0',
  colors: {
    escalated: [255, 204, 204] as [number, number, number], // #ffcccc - light red/pink
    monitored: [255, 255, 204] as [number, number, number], // #ffffcc - light yellow
    observed: [204, 255, 204] as [number, number, number],  // #ccffcc - light green
    deferred: [232, 232, 232] as [number, number, number],  // #e8e8e8 - light gray
    headerBg: [232, 232, 232] as [number, number, number],  // #e8e8e8 - light gray header
    lightGray: [232, 232, 232] as [number, number, number],
    black: [0, 0, 0] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatShortDate(date: Date | string): string {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
}

function generateRecordId(drsr: DRSRData): string {
  if (drsr.record_id_display) return drsr.record_id_display;
  const year = new Date(drsr.created_at).getFullYear();
  const id = drsr._id.toString().slice(-5).toUpperCase();
  return `DRSR-${year}-${id}`;
}

function getStatusBgColor(status: SupervisoryStatus): [number, number, number] {
  switch (status) {
    case 'ESCALATED': return CONFIG.colors.escalated;
    case 'MONITORED': return CONFIG.colors.monitored;
    case 'OBSERVED': return CONFIG.colors.observed;
    case 'DEFERRED': return CONFIG.colors.deferred;
  }
}

// Calculate Y position for vertically centered text in a cell
// cellTop: top of the cell, rowHeight: height of cell, lineCount: number of text lines, lineHeight: height per line
function getVerticalCenterY(cellTop: number, rowHeight: number, lineCount: number = 1, lineHeight: number = 0.12): number {
  const totalTextHeight = lineCount * lineHeight;
  return cellTop + (rowHeight - totalTextHeight) / 2 + lineHeight * 0.7; // 0.7 adjusts for text baseline
}

function convertToIntakeData(drsr: DRSRData): IntakeData {
  return {
    sectors: drsr.sectors || [],
    jurisdictions: drsr.jurisdictions || [],
    primaryCustomers: drsr.primary_customers,
    usesAI: drsr.uses_ai,
    aiTrainedOnPublicData: drsr.ai_trained_on_public_data,
    makesDecisionsAboutIndividuals: drsr.makes_decisions_about_individuals,
    collectsPersonalData: drsr.collects_personal_data,
    sensitiveDataTypes: drsr.sensitive_data_types,
    transfersDataAcrossBorders: drsr.transfers_data_across_borders,
    issuesDigitalAssets: drsr.issues_digital_assets,
    providesCustodialServices: drsr.provides_custodial_services,
    usesDAO: drsr.uses_dao,
    registeredWithFinancialRegulator: drsr.registered_with_financial_regulator,
  };
}

function getJurisdictions(drsr: DRSRData): Jurisdiction[] {
  const jurisdictions: Jurisdiction[] = [];
  for (const j of drsr.jurisdictions || []) {
    const jLower = j.toLowerCase();
    if (jLower.includes('united states') || jLower === 'us') jurisdictions.push('US');
    if (jLower.includes('european') || jLower.includes('eu')) jurisdictions.push('EU');
    if (jLower.includes('united kingdom') || jLower === 'uk') jurisdictions.push('UK');
  }
  if (jurisdictions.length === 0) jurisdictions.push('US');
  return jurisdictions;
}

// ============================================================================
// PDF CLASS
// ============================================================================

class DRSRPDFGenerator {
  private pdf: jsPDF;
  private currentY: number;
  private pageNum: number;
  private drsr: DRSRData;
  private recordId: string;
  private exposures: DomainExposure[];
  private jurisdictions: Jurisdiction[];
  private triggeredDomains: CanonicalDomain[];
  private logoBase64: string | null;

  constructor(drsr: DRSRData, logoBase64: string | null = null) {
    this.pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
      format: 'letter',
    });
    this.currentY = CONFIG.margin;
    this.pageNum = 1;
    this.drsr = drsr;
    this.recordId = generateRecordId(drsr);
    this.logoBase64 = logoBase64;
    
    // Calculate domain exposures
    const intakeData = convertToIntakeData(drsr);
    this.exposures = calculateDomainExposures(intakeData);
    this.jurisdictions = getJurisdictions(drsr);
    this.triggeredDomains = this.exposures.map(e => e.domain);
  }

  // --------------------------------------------------------------------------
  // Page Management
  // --------------------------------------------------------------------------

  private addHeader(): void {
    // Simple header with company name and record ID
    this.pdf.setFontSize(CONFIG.fontSize.small);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(80, 80, 80);
    this.pdf.text(this.drsr.company_name, CONFIG.margin, 0.45);
    this.pdf.text(this.recordId, CONFIG.pageWidth - CONFIG.margin, 0.45, { align: 'right' });
    this.pdf.setTextColor(0, 0, 0);
  }

  private addFooter(pageNumber: number): void {
    const footerY = CONFIG.pageHeight - 0.5;
    
    // Page number text (centered, no border)
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.text(`Page ${pageNumber}`, CONFIG.pageWidth / 2, footerY, { align: 'center' });
  }

  private addNewPage(): void {
    this.addFooter(this.pageNum);
    this.pdf.addPage();
    this.pageNum++;
    this.currentY = CONFIG.margin + 0.2;
    this.addHeader();
  }

  private checkPageBreak(requiredHeight: number): void {
    if (this.currentY + requiredHeight > CONFIG.pageHeight - CONFIG.margin - 0.5) {
      this.addNewPage();
    }
  }

  // --------------------------------------------------------------------------
  // Text Helpers
  // --------------------------------------------------------------------------

  private addSectionTitle(title: string): void {
    this.checkPageBreak(0.5);
    this.currentY += 0.15;
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(title, CONFIG.margin, this.currentY);
    this.currentY += 0.25;
  }

  private addParagraph(text: string, indent: number = 0, fontSize: number = CONFIG.fontSize.body): void {
    this.pdf.setFontSize(fontSize);
    this.pdf.setFont('helvetica', 'normal');
    const lines = this.pdf.splitTextToSize(text, CONFIG.contentWidth - indent);
    for (const line of lines) {
      this.checkPageBreak(CONFIG.lineHeight);
      this.pdf.text(line, CONFIG.margin + indent, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
  }

  private addBoldText(text: string, indent: number = 0): void {
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(text, CONFIG.margin + indent, this.currentY);
  }

  // --------------------------------------------------------------------------
  // COVER PAGE
  // --------------------------------------------------------------------------

  private addCoverPage(): void {
    // DRI Logo image
    this.currentY = 0.8;
    if (this.logoBase64) {
      const logoWidth = 1.5; // inches
      const logoHeight = 1.5; // inches (square logo)
      const logoX = (CONFIG.pageWidth - logoWidth) / 2;
      this.pdf.addImage(this.logoBase64, 'PNG', logoX, this.currentY, logoWidth, logoHeight);
      this.currentY += logoHeight + 0.1;
    } else {
      // Fallback to text if logo not available
      this.currentY = 1.2;
      this.pdf.setFontSize(24);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.setTextColor(0, 51, 102); // Dark blue
      this.pdf.text('DRI', CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
      this.currentY += 0.2;
      this.pdf.setFontSize(8);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.text('DigitalRegIntel', CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
      this.pdf.setTextColor(0, 0, 0);
    }
    
    // Main Title
    this.currentY += 0.6;
    this.pdf.setFontSize(22);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('DIGITAL REGULATORY', CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
    this.currentY += 0.35;
    this.pdf.text('SUPERVISION RECORD', CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
    
    // Subtitle
    this.currentY += 0.4;
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text('(DRSR)', CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
    
    // Industry/Sector description (italic) - wrapped to fit page width
    this.currentY += 0.7;
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'italic');
    const sectors = this.drsr.sectors.join(' / ') || 'Financial Technology & Services';
    const maxSectorWidth = CONFIG.contentWidth - 0.5; // Leave some margin
    const sectorLines = this.pdf.splitTextToSize(sectors, maxSectorWidth);
    for (const line of sectorLines) {
      this.pdf.text(line, CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
      this.currentY += 0.2;
    }
    // Adjust for the extra lines added
    this.currentY -= 0.2;
    
    // Metadata table
    this.currentY += 0.6;
    const tableX = CONFIG.margin + 0.5;
    const col1Width = 1.8;
    const col2Width = CONFIG.contentWidth - col1Width - 1;
    const rowHeight = 0.35;
    
    // Helper function to add table row
    const addTableRow = (label: string, value: string, isValueBold: boolean = false, isValueItalic: boolean = false) => {
      const cellTop = this.currentY;
      
      // Draw cell borders
      this.pdf.setDrawColor(0, 0, 0);
      this.pdf.setLineWidth(0.01);
      this.pdf.rect(tableX, cellTop, col1Width, rowHeight, 'S');
      this.pdf.rect(tableX + col1Width, cellTop, col2Width, rowHeight, 'S');
      
      // Label (bold) - vertically centered
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'bold');
      const textY = getVerticalCenterY(cellTop, rowHeight, 1, 0.12);
      this.pdf.text(label, tableX + 0.05, textY);
      
      // Value - vertically centered
      if (isValueBold) {
        this.pdf.setFont('helvetica', 'bold');
      } else if (isValueItalic) {
        this.pdf.setFont('helvetica', 'italic');
      } else {
        this.pdf.setFont('helvetica', 'normal');
      }
      
      // Handle multi-line values
      const valueLines = this.pdf.splitTextToSize(value, col2Width - 0.1);
      this.pdf.text(valueLines[0], tableX + col1Width + 0.05, textY);
      
      this.currentY += rowHeight;
      
      // Additional lines if value is multi-line
      for (let i = 1; i < valueLines.length; i++) {
        const addlCellTop = this.currentY;
        this.pdf.rect(tableX, addlCellTop, col1Width, rowHeight, 'S');
        this.pdf.rect(tableX + col1Width, addlCellTop, col2Width, rowHeight, 'S');
        const addlTextY = getVerticalCenterY(addlCellTop, rowHeight, 1, 0.12);
        this.pdf.text(valueLines[i], tableX + col1Width + 0.05, addlTextY);
        this.currentY += rowHeight;
      }
    };
    
    // Record Type
    addTableRow('Record Type:', this.drsr.purpose || 'Baseline Supervisory Record');
    
    // Prepared For (company name with description)
    const preparedForCellTop = this.currentY;
    const preparedForHeight = 0.7;
    this.pdf.setDrawColor(0, 0, 0);
    this.pdf.setLineWidth(0.01);
    this.pdf.rect(tableX, preparedForCellTop, col1Width, preparedForHeight, 'S');
    this.pdf.rect(tableX + col1Width, preparedForCellTop, col2Width, preparedForHeight, 'S');
    
    // Label - vertically centered in the tall cell
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'bold');
    const preparedForLabelY = getVerticalCenterY(preparedForCellTop, preparedForHeight, 1, 0.12);
    this.pdf.text('Prepared For:', tableX + 0.05, preparedForLabelY);
    
    // Company name and description - vertically centered together (2 lines)
    this.pdf.setFont('helvetica', 'bold');
    const companyTextY = getVerticalCenterY(preparedForCellTop, preparedForHeight, 2, 0.2);
    this.pdf.text(this.drsr.company_name, tableX + col1Width + 0.05, companyTextY);
    
    // Company description (italic, smaller)
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'italic');
    const descLines = this.pdf.splitTextToSize(this.drsr.company_description || '', col2Width - 0.1);
    if (descLines.length > 0) {
      this.pdf.text(descLines[0].substring(0, 60) + (descLines[0].length > 60 ? '...' : ''), tableX + col1Width + 0.05, companyTextY + 0.2);
    }
    
    this.currentY += preparedForHeight;
    
    // Supervisory Owner
    let oversightRole = this.drsr.regulatory_oversight_role;
    if (this.drsr.other_oversight_role) {
      oversightRole += ` / ${this.drsr.other_oversight_role}`;
    }
    addTableRow('Supervisory Owner:', oversightRole || 'General Counsel / Chief Compliance Officer');
    
    // Record Date
    addTableRow('Record Date:', formatDate(this.drsr.record_date));
    
    // Prepared By
    addTableRow('Prepared By:', 'DigitalRegIntel');
    
    // Record ID (centered, bold, below table)
    this.currentY += 0.8;
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(`RECORD ID: ${this.recordId}`, CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
    
    // Page number at bottom (in a box)
    this.addCoverPageFooter();
  }

  private addCoverPageFooter(): void {
    const footerY = CONFIG.pageHeight - 0.5;
    
    // Page number text (centered, no border)
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.text('Page 1', CONFIG.pageWidth / 2, footerY, { align: 'center' });
  }

  // --------------------------------------------------------------------------
  // PAGE 2 — EXECUTIVE SUMMARY
  // --------------------------------------------------------------------------

  private addExecutiveSummary(): void {
    this.pdf.addPage();
    this.pageNum = 2;
    this.currentY = CONFIG.margin;
    
    // Title
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('EXECUTIVE SUMMARY', CONFIG.margin, this.currentY);
    this.currentY += 0.4;
    
    // Why This Record Exists
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Why This Record Exists', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    const whyText = 'At some point, your next investor, bank partner, or regulator will ask you to show how regulatory risk was supervised. This record exists for that moment.';
    const whyLines = this.pdf.splitTextToSize(whyText, CONFIG.contentWidth);
    for (const line of whyLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.15;
    
    // Italic quote
    this.pdf.setFont('helvetica', 'bolditalic');
    const quoteText = 'How regulatory risk was supervised over time — not whether outcomes appear compliant in hindsight.';
    const quoteLines = this.pdf.splitTextToSize(quoteText, CONFIG.contentWidth - 0.5);
    for (const line of quoteLines) {
      this.pdf.text(line, CONFIG.margin + 0.25, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.15;
    
    this.pdf.setFont('helvetica', 'normal');
    const preservesIntro = 'This Digital Regulatory Supervision Record preserves contemporaneous, time-stamped evidence that:';
    this.pdf.text(preservesIntro, CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Bullet list
    const preservesList = [
      'Relevant regulatory and enforcement developments were actively monitored',
      'Applicability to the company\'s operating model was identified',
      'Supervisory judgment was exercised before regulatory inquiry, bank partner diligence, or enforcement',
    ];
    for (const item of preservesList) {
      const lines = this.pdf.splitTextToSize(`•  ${item}`, CONFIG.contentWidth - 0.3);
      for (let i = 0; i < lines.length; i++) {
        this.pdf.text(lines[i], CONFIG.margin + (i === 0 ? 0.15 : 0.3), this.currentY);
        this.currentY += CONFIG.lineHeight;
      }
    }
    this.currentY += 0.2;
    
    // When This Record Is Used
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('When This Record Is Used', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    const whenIntro = 'This record answers the question: "Show me how you supervised this." It is designed for:';
    this.pdf.text(whenIntro, CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    const whenList = [
      'Sponsor bank due diligence and ongoing oversight',
      'Regulatory examinations or supervisory inquiries',
      'Board or Audit Committee oversight',
      'Investor, lender, or M&A diligence',
      'Enterprise customer procurement or risk review',
    ];
    for (const item of whenList) {
      this.pdf.text(`•  ${item}`, CONFIG.margin + 0.15, this.currentY);
      this.currentY += CONFIG.lineHeight + 0.02;
    }
    this.currentY += 0.2;
    
    // What This Record Is — and Is Not
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('What This Record Is — and Is Not', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Two-column table
    const tableX = CONFIG.margin;
    const col1Width = CONFIG.contentWidth / 2;
    const col2Width = CONFIG.contentWidth / 2;
    const headerHeight = 0.28;
    const rowHeight = 0.7;
    
    // Header row
    const headerTop = this.currentY;
    this.pdf.setFillColor(242, 242, 242);
    this.pdf.rect(tableX, headerTop, col1Width, headerHeight, 'F');
    this.pdf.rect(tableX + col1Width, headerTop, col2Width, headerHeight, 'F');
    this.pdf.setDrawColor(0, 0, 0);
    this.pdf.setLineWidth(0.01);
    this.pdf.rect(tableX, headerTop, col1Width, headerHeight, 'S');
    this.pdf.rect(tableX + col1Width, headerTop, col2Width, headerHeight, 'S');
    
    // Header text - vertically centered
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'bold');
    const headerTextY = getVerticalCenterY(headerTop, headerHeight, 1, 0.12);
    this.pdf.text('This Record IS', tableX + 0.05, headerTextY);
    this.pdf.text('This Record IS NOT', tableX + col1Width + 0.05, headerTextY);
    this.currentY += headerHeight;
    
    // Content row
    const contentTop = this.currentY;
    this.pdf.rect(tableX, contentTop, col1Width, rowHeight, 'S');
    this.pdf.rect(tableX + col1Width, contentTop, col2Width, rowHeight, 'S');
    
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setFontSize(9);
    
    const isItems = [
      '• Evidence you can produce when asked',
      '• A defensible record of supervisory judgment',
      '• Immutable once generated',
    ];
    // Vertically center the bullet list
    let tempY = getVerticalCenterY(contentTop, rowHeight, isItems.length, 0.15);
    for (const item of isItems) {
      this.pdf.text(item, tableX + 0.05, tempY);
      tempY += 0.15;
    }
    
    const isNotItems = [
      '• Legal advice',
      '• A compliance audit or certification',
      '• A risk score, rating, or opinion',
    ];
    tempY = getVerticalCenterY(contentTop, rowHeight, isNotItems.length, 0.15);
    for (const item of isNotItems) {
      this.pdf.text(item, tableX + col1Width + 0.05, tempY);
      tempY += 0.15;
    }
    this.currentY += rowHeight + 0.15;
    
    // Footer text
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text('This record documents supervisory awareness and judgment only as of the stated date.', CONFIG.margin, this.currentY);
    
    // Page footer
    this.addFooter(this.pageNum);
  }

  // --------------------------------------------------------------------------
  // PAGE 3 — SUPERVISORY SUMMARY SHEET
  // --------------------------------------------------------------------------

  private addSupervisorySummarySheet(): void {
    this.pdf.addPage();
    this.pageNum = 3;
    this.currentY = CONFIG.margin;
    
    // Title
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SUPERVISORY SUMMARY SHEET', CONFIG.margin, this.currentY);
    this.currentY += 0.35;
    
    // Metadata table
    const tableX = CONFIG.margin;
    const col1Width = 1.8;
    const col2Width = CONFIG.contentWidth - col1Width;
    const rowHeight = 0.3;
    
    const addMetadataRow = (label: string, value: string, multiLine: boolean = false) => {
      const lines = multiLine ? this.pdf.splitTextToSize(value, col2Width - 0.1) : [value];
      const lineHeight = 0.18;
      const actualHeight = multiLine ? Math.max(rowHeight, lines.length * lineHeight + 0.1) : rowHeight;
      const cellTop = this.currentY;
      
      this.pdf.setDrawColor(0, 0, 0);
      this.pdf.setLineWidth(0.01);
      this.pdf.rect(tableX, cellTop, col1Width, actualHeight, 'S');
      this.pdf.rect(tableX + col1Width, cellTop, col2Width, actualHeight, 'S');
      
      // Label - vertically centered
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'bold');
      const labelY = getVerticalCenterY(cellTop, actualHeight, 1, lineHeight);
      this.pdf.text(label, tableX + 0.05, labelY);
      
      // Value - vertically centered (multi-line support)
      this.pdf.setFont('helvetica', 'normal');
      let textY = getVerticalCenterY(cellTop, actualHeight, lines.length, lineHeight);
      for (const line of lines) {
        this.pdf.text(line, tableX + col1Width + 0.05, textY);
        textY += lineHeight;
      }
      
      this.currentY += actualHeight;
    };
    
    // Get regulatory domains from exposures
    const domainsList = this.exposures.map(e => e.displayLabel).join('; ');
    const jurisdictionsList = this.drsr.jurisdictions.join('; ') || 'United States (Federal + State)';
    
    addMetadataRow('Record ID', this.recordId);
    addMetadataRow('Record Date', formatDate(this.drsr.record_date));
    addMetadataRow('Supervisory Owner', this.drsr.regulatory_oversight_role || 'General Counsel / Chief Compliance Officer');
    addMetadataRow('Jurisdictions Covered', jurisdictionsList);
    addMetadataRow('Regulatory Domains', domainsList || 'See Section 2.1', true);
    addMetadataRow('Record Purpose', this.drsr.purpose || 'Baseline Supervisory Record');
    
    this.currentY += 0.3;
    
    // Supervisory Posture at a Glance
    this.pdf.setFontSize(12);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Supervisory Posture at a Glance', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(`As of ${formatDate(this.drsr.record_date)}:`, CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Status summary table
    const statusCol1 = 1.2;
    const statusCol2 = CONFIG.contentWidth - statusCol1;
    
    // Group exposures by status
    const statusGroups: Record<SupervisoryStatus, string[]> = {
      'ESCALATED': [],
      'MONITORED': [],
      'OBSERVED': [],
      'DEFERRED': [],
    };
    
    for (const exp of this.exposures) {
      // Create a brief summary for each domain
      const summary = exp.rationale.substring(0, 100) + (exp.rationale.length > 100 ? '...' : '');
      statusGroups[exp.status].push(`${exp.displayLabel}: ${summary}`);
    }
    
    const addStatusRow = (status: SupervisoryStatus, description: string) => {
      const bgColor = getStatusBgColor(status);
      const lineHeight = 0.15;
      const lines = this.pdf.splitTextToSize(description, statusCol2 - 0.1);
      const actualHeight = Math.max(0.35, lines.length * lineHeight + 0.1);
      const cellTop = this.currentY;
      
      // Only color the first column (status), second column is white
      this.pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
      this.pdf.rect(tableX, cellTop, statusCol1, actualHeight, 'F');
      this.pdf.setFillColor(255, 255, 255);
      this.pdf.rect(tableX + statusCol1, cellTop, statusCol2, actualHeight, 'F');
      
      this.pdf.setDrawColor(0, 0, 0);
      this.pdf.setLineWidth(0.005);
      this.pdf.rect(tableX, cellTop, statusCol1, actualHeight, 'S');
      this.pdf.rect(tableX + statusCol1, cellTop, statusCol2, actualHeight, 'S');
      
      // Status - vertically centered
      this.pdf.setFontSize(9);
      this.pdf.setFont('helvetica', 'bold');
      const statusY = getVerticalCenterY(cellTop, actualHeight, 1, lineHeight);
      this.pdf.text(status, tableX + 0.05, statusY);
      
      // Description - vertically centered (multi-line support)
      this.pdf.setFont('helvetica', 'normal');
      let textY = getVerticalCenterY(cellTop, actualHeight, lines.length, lineHeight);
      for (const line of lines) {
        this.pdf.text(line, tableX + statusCol1 + 0.05, textY);
        textY += lineHeight;
      }
      
      this.currentY += actualHeight;
    };
    
    // Add rows for each status that has content
    const statuses: SupervisoryStatus[] = ['ESCALATED', 'MONITORED', 'OBSERVED', 'DEFERRED'];
    for (const status of statuses) {
      if (statusGroups[status].length > 0) {
        const desc = statusGroups[status].map(s => s.split(':')[0]).join('; ');
        addStatusRow(status, desc);
      }
    }
    
    this.currentY += 0.25;
    
    // Footer disclaimer (italic)
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'italic');
    const disclaimer = `This record documents supervisory awareness as of ${formatDate(this.drsr.record_date)}. That's the point. When reviewed, it proves what was known and decided at the time—not reconstructed after the fact. Subsequent regulatory developments, operational changes, or inconsistent future use do not negate the supervisory awareness documented herein.`;
    const disclaimerLines = this.pdf.splitTextToSize(disclaimer, CONFIG.contentWidth);
    for (const line of disclaimerLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += 0.15;
    }
    
    // Page footer
    this.addFooter(this.pageNum);
  }

  // --------------------------------------------------------------------------
  // PAGE 4 — SECTION 1: PURPOSE AND SCOPE
  // --------------------------------------------------------------------------

  private addSection1(): void {
    this.pdf.addPage();
    this.pageNum = 4;
    this.currentY = CONFIG.margin;
    
    // Title
    this.pdf.setFontSize(16);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SECTION 1 — PURPOSE AND SCOPE', CONFIG.margin, this.currentY);
    this.currentY += 0.4;
    
    // 1.1 Purpose
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('1.1 Purpose', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    const purposeText1 = `This Digital Regulatory Supervision Record documents contemporaneous regulatory supervision across specified domains and jurisdictions as of ${formatDate(this.drsr.record_date)}.`;
    const purposeLines1 = this.pdf.splitTextToSize(purposeText1, CONFIG.contentWidth);
    for (const line of purposeLines1) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.1;
    
    const purposeText2 = `This record is generated under the authority of the company's designated supervisory owner (${this.drsr.regulatory_oversight_role || 'General Counsel / Chief Compliance Officer'}), as declared in the Supervisory Intake. DigitalRegIntel does not assume supervisory responsibility and does not exercise judgment on applicability, sufficiency, or compliance. Supervisory ownership and decision-making authority remain solely with the designated supervisory owner.`;
    const purposeLines2 = this.pdf.splitTextToSize(purposeText2, CONFIG.contentWidth);
    for (const line of purposeLines2) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.25;
    
    // 1.2 Scope Declaration
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('1.2 Scope Declaration', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    const tableX = CONFIG.margin;
    const col1Width = 1.8;
    const col2Width = CONFIG.contentWidth - col1Width;
    
    const addScopeRow = (label: string, value: string) => {
      const lineHeight = 0.18;
      const lines = this.pdf.splitTextToSize(value, col2Width - 0.1);
      const rowHeight = Math.max(0.3, lines.length * lineHeight + 0.1);
      const cellTop = this.currentY;
      
      this.pdf.setDrawColor(0, 0, 0);
      this.pdf.setLineWidth(0.01);
      this.pdf.rect(tableX, cellTop, col1Width, rowHeight, 'S');
      this.pdf.rect(tableX + col1Width, cellTop, col2Width, rowHeight, 'S');
      
      // Label - vertically centered
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'bold');
      const labelY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(label, tableX + 0.05, labelY);
      
      // Value - vertically centered (multi-line support)
      this.pdf.setFont('helvetica', 'normal');
      let textY = getVerticalCenterY(cellTop, rowHeight, lines.length, lineHeight);
    for (const line of lines) {
        this.pdf.text(line, tableX + col1Width + 0.05, textY);
        textY += lineHeight;
      }
      
      this.currentY += rowHeight;
    };
    
    const domainsList = this.exposures.map(e => e.displayLabel.toLowerCase()).join('; ');
    const jurisdictionsList = this.drsr.jurisdictions.join('; ') || 'United States (Federal + State)';
    
    addScopeRow('Jurisdictions Covered', jurisdictionsList);
    addScopeRow('Regulatory Domains', domainsList || 'See Section 2.1');
    addScopeRow('Temporal Scope', `Publicly observable regulatory and enforcement activity through ${formatDate(this.drsr.record_date)}`);
    
    this.currentY += 0.3;
    
    // 1.3 Company Regulatory Context (Declared)
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('1.3 Company Regulatory Context (Declared)', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    const contextText = `Based on declared inputs from the Supervisory Intake, the company operates as described below.`;
    this.pdf.text(contextText, CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Context table
    const sectors = this.drsr.sectors.join(' / ') || 'Financial Technology';
    const customers = this.drsr.primary_customers || 'Businesses and consumers';
    
    addScopeRow('Sector', sectors);
    addScopeRow('Business Model', this.drsr.company_description || 'Financial technology services');
    addScopeRow('Customer Base', customers);
    addScopeRow('Governance', this.drsr.regulatory_oversight_role || 'Executive management with legal and compliance oversight');
    
    this.currentY += 0.2;
    
    // Disclaimer
    this.pdf.setFontSize(9);
    this.pdf.setFont('helvetica', 'italic');
    const footerText = 'Used solely to scope regulatory monitoring and enforcement relevance. Not a representation of confirmed internal practices, controls, or compliance posture.';
    const footerLines = this.pdf.splitTextToSize(footerText, CONFIG.contentWidth);
    for (const line of footerLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += 0.15;
    }
    
    // Page footer
    this.addFooter(this.pageNum);
  }

  // --------------------------------------------------------------------------
  // SECTION 2 — SUPERVISORY POSTURE MATRIX
  // --------------------------------------------------------------------------

  private addSection2Header(): void {
    // Section 2 starts on page 5
    this.pdf.addPage();
    this.pageNum = 5;
    this.currentY = CONFIG.margin + 0.2;
    this.addHeader();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SECTION 2 — SUPERVISORY POSTURE MATRIX', CONFIG.margin, this.currentY);
    this.currentY += 0.3;
    
    // Description
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const desc = `This matrix documents supervisory decisions made as of ${formatDate(this.drsr.record_date)}. Each regulatory domain reflects a deliberate posture — not a passive observation. Supporting enforcement and regulatory detail is provided in Section 2.3.`;
    const descLines = this.pdf.splitTextToSize(desc, CONFIG.contentWidth);
    for (const line of descLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.15;
    
    // Status Definitions header
    this.pdf.setFontSize(CONFIG.fontSize.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Status Definitions', CONFIG.margin, this.currentY);
    this.currentY += 0.2;
    
    // Status definitions table
    const statuses: SupervisoryStatus[] = ['ESCALATED', 'MONITORED', 'OBSERVED', 'DEFERRED'];
    const tableX = CONFIG.margin;
    const col1Width = 1.2;
    const col2Width = CONFIG.contentWidth - col1Width;
    const rowHeight = 0.28;
    
    for (const status of statuses) {
      const bgColor = getStatusBgColor(status);
      const cellTop = this.currentY;
      
      // Only color the first column (status), second column is white
      this.pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
      this.pdf.rect(tableX, cellTop, col1Width, rowHeight, 'F');
      this.pdf.setFillColor(255, 255, 255);
      this.pdf.rect(tableX + col1Width, cellTop, col2Width, rowHeight, 'F');
      
      // Border
      this.pdf.setDrawColor(0, 0, 0);
      this.pdf.setLineWidth(0.005);
      this.pdf.rect(tableX, cellTop, col1Width, rowHeight, 'S');
      this.pdf.rect(tableX + col1Width, cellTop, col2Width, rowHeight, 'S');
      
      // Text - vertically centered
      this.pdf.setFontSize(CONFIG.fontSize.small);
      const textY = getVerticalCenterY(cellTop, rowHeight, 1, 0.12);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(status, tableX + 0.05, textY);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.text(getStatusDefinition(status), tableX + col1Width + 0.05, textY);
      
      this.currentY += rowHeight;
    }
  }

  // --------------------------------------------------------------------------
  // SECTION 2.1 — SUPERVISORY POSTURE BY DOMAIN
  // --------------------------------------------------------------------------

  private addSection21(): void {
    this.currentY += 0.3;
    this.checkPageBreak(1);
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('2.1 Supervisory Posture by Domain', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Table setup
    const tableX = CONFIG.margin;
    const colWidths = [2.0, 1.0, 2.2, 1.8]; // Domain, Status, Rationale, References
    const headerHeight = 0.3;
    
    // Header row
    const headerTop = this.currentY;
    this.pdf.setFillColor(CONFIG.colors.headerBg[0], CONFIG.colors.headerBg[1], CONFIG.colors.headerBg[2]);
    let xPos = tableX;
    for (const width of colWidths) {
      this.pdf.rect(xPos, headerTop, width, headerHeight, 'F');
      xPos += width;
    }
    
    // Header text (black text on gray background) - vertically centered
    this.pdf.setFontSize(CONFIG.fontSize.small);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(0, 0, 0);
    const headers = ['Regulatory Domain', 'Status', 'Supervisory Rationale', 'Key References'];
    const headerTextY = getVerticalCenterY(headerTop, headerHeight, 1, 0.12);
    xPos = tableX;
    for (let i = 0; i < headers.length; i++) {
      this.pdf.text(headers[i], xPos + 0.05, headerTextY);
      xPos += colWidths[i];
    }
    this.currentY += headerHeight;
    
    // Data rows
    for (const exposure of this.exposures) {
      // Calculate row height based on content
      this.pdf.setFontSize(CONFIG.fontSize.small);
      const lineHeight = 0.14; // Increased line height for readability
      const domainLines = this.pdf.splitTextToSize(exposure.displayLabel, colWidths[0] - 0.1);
      const rationaleLines = this.pdf.splitTextToSize(exposure.rationale, colWidths[2] - 0.1);
      const referencesText = exposure.references.join('; ');
      const refLines = this.pdf.splitTextToSize(referencesText, colWidths[3] - 0.1);
      
      const maxLines = Math.max(domainLines.length, rationaleLines.length, refLines.length, 1);
      const rowHeight = Math.max(0.4, maxLines * lineHeight + 0.15);
      
      this.checkPageBreak(rowHeight + 0.1);
      
      // Row background - only Status column (index 1) gets the color
      const cellTop = this.currentY;
      const bgColor = getStatusBgColor(exposure.status);
      xPos = tableX;
      for (let colIdx = 0; colIdx < colWidths.length; colIdx++) {
        const width = colWidths[colIdx];
        // Only color the Status column (index 1)
        if (colIdx === 1) {
          this.pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
        } else {
          this.pdf.setFillColor(255, 255, 255);
        }
        this.pdf.rect(xPos, cellTop, width, rowHeight, 'F');
        this.pdf.setDrawColor(0, 0, 0);
        this.pdf.setLineWidth(0.003);
        this.pdf.rect(xPos, cellTop, width, rowHeight, 'S');
        xPos += width;
      }
      
      // Cell content - vertically centered
      this.pdf.setFontSize(CONFIG.fontSize.small);
      
      // Domain - vertically center multi-line text
      this.pdf.setFont('helvetica', 'bold');
      let textY = getVerticalCenterY(cellTop, rowHeight, domainLines.length, lineHeight);
      for (const line of domainLines) {
        this.pdf.text(line, tableX + 0.05, textY);
        textY += lineHeight;
      }
      
      // Status - single line, vertically centered
      this.pdf.setFont('helvetica', 'bold');
      const statusY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(exposure.status, tableX + colWidths[0] + 0.05, statusY);
      
      // Rationale - vertically center multi-line text
      this.pdf.setFont('helvetica', 'normal');
      textY = getVerticalCenterY(cellTop, rowHeight, rationaleLines.length, lineHeight);
      for (const line of rationaleLines) {
        this.pdf.text(line, tableX + colWidths[0] + colWidths[1] + 0.05, textY);
        textY += lineHeight;
      }
      
      // References - vertically center multi-line text
      this.pdf.setFont('helvetica', 'normal');
      textY = getVerticalCenterY(cellTop, rowHeight, refLines.length, lineHeight);
      for (const line of refLines) {
        this.pdf.text(line, tableX + colWidths[0] + colWidths[1] + colWidths[2] + 0.05, textY);
        textY += lineHeight;
      }
      
      this.currentY += rowHeight;
    }
  }

  // --------------------------------------------------------------------------
  // SECTION 2.2 — REGULATORY UNCERTAINTY
  // --------------------------------------------------------------------------

  private addSection22(): void {
    const uncertainties = filterUncertainties(this.triggeredDomains, this.jurisdictions);
    if (uncertainties.length === 0) return;
    
    this.currentY += 0.3;
    this.checkPageBreak(1);
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('2.2 Acknowledged Areas of Regulatory Uncertainty', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Intro text
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const intro = 'The following areas remain unresolved by statute, regulation, or definitive judicial ruling. Supervisory posture reflects this uncertainty:';
    const introLines = this.pdf.splitTextToSize(intro, CONFIG.contentWidth);
    for (const line of introLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.1;
    
    // Uncertainty items as bullet list
    for (const u of uncertainties) {
      this.checkPageBreak(0.3);
      this.pdf.setFontSize(CONFIG.fontSize.small);
      this.pdf.setFont('helvetica', 'normal');
      
      const bulletText = `• ${u.text}`;
      const lines = this.pdf.splitTextToSize(bulletText, CONFIG.contentWidth - 0.2);
      for (let i = 0; i < lines.length; i++) {
        this.pdf.text(lines[i], CONFIG.margin + (i === 0 ? 0 : 0.15), this.currentY);
        this.currentY += CONFIG.lineHeight;
      }
      this.currentY += 0.05;
    }
  }

  // --------------------------------------------------------------------------
  // SECTION 2.3 — SUPPORTING REGULATORY DETAIL
  // --------------------------------------------------------------------------

  private addSection23(): void {
    const enforcement = filterEnforcement(this.triggeredDomains, this.jurisdictions);
    if (enforcement.length === 0) return;
    
    this.checkPageBreak(1);
    this.currentY += 0.3;
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('2.3 Supporting Regulatory & Enforcement Detail', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Intro text
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const intro = 'The following summaries provide context for supervisory decisions documented in Section 2.1. Full case details appear in Appendix A.';
    const introLines = this.pdf.splitTextToSize(intro, CONFIG.contentWidth);
    for (const line of introLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.15;
    
    // Group by category
    const grouped = groupEnforcementByCategory(enforcement);
    const categories = Array.from(grouped.keys());
    
    for (const category of categories) {
      const items = grouped.get(category)!;
      this.checkPageBreak(0.6);
      
      // Category header
      this.pdf.setFontSize(CONFIG.fontSize.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(`United States — ${category}`, CONFIG.margin, this.currentY);
      this.currentY += 0.2;
      
      for (const item of items) {
        this.checkPageBreak(0.5);
        
        // Title and date
        this.pdf.setFontSize(CONFIG.fontSize.small);
        this.pdf.setFont('helvetica', 'bold');
        const titleText = `${item.title} (${item.referenceDateDisplay})`;
        this.pdf.text(titleText, CONFIG.margin + 0.1, this.currentY);
        this.currentY += CONFIG.lineHeight;
        
        // Description
        this.pdf.setFont('helvetica', 'normal');
        const descLines = this.pdf.splitTextToSize(`— ${item.description}`, CONFIG.contentWidth - 0.2);
        for (const line of descLines) {
          this.pdf.text(line, CONFIG.margin + 0.1, this.currentY);
          this.currentY += CONFIG.lineHeight;
        }
        
        // Supervisory status and rationale (italic)
        this.pdf.setFont('helvetica', 'italic');
        const statusBg = getStatusBgColor(item.supervisoryStatus);
        const rationaleText = `Supervisory status: ${item.supervisoryStatus} — ${item.supervisoryRationale}`;
        const rationaleLines = this.pdf.splitTextToSize(rationaleText, CONFIG.contentWidth - 0.2);
        for (const line of rationaleLines) {
          this.pdf.text(line, CONFIG.margin + 0.1, this.currentY);
          this.currentY += CONFIG.lineHeight;
        }
        
        this.currentY += 0.1;
      }
      this.currentY += 0.1;
    }
  }

  // --------------------------------------------------------------------------
  // SECTION 3 — SUPERVISORY AWARENESS TIMELINE
  // --------------------------------------------------------------------------

  private addSection3(): void {
    const timeline = filterTimeline(this.triggeredDomains, this.jurisdictions);
    if (timeline.length === 0) return;
    
    this.addNewPage();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SECTION 3 — SUPERVISORY AWARENESS TIMELINE', CONFIG.margin, this.currentY);
    this.currentY += 0.3;
    
    // Intro text
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const intro = 'This timeline reflects continuous monitoring, not retrospective reconstruction. Supervisory status indicates the posture assigned at the time of observation.';
    const introLines = this.pdf.splitTextToSize(intro, CONFIG.contentWidth);
    for (const line of introLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.2;
    
    // Table setup
    const tableX = CONFIG.margin;
    const colWidths = [0.9, 3.5, 1.2, 1.4]; // Date, Event, Jurisdiction, Status
    const headerHeight = 0.28;
    
    // Header row
    const headerTop = this.currentY;
    this.pdf.setFillColor(CONFIG.colors.headerBg[0], CONFIG.colors.headerBg[1], CONFIG.colors.headerBg[2]);
    let xPos = tableX;
    for (const width of colWidths) {
      this.pdf.rect(xPos, headerTop, width, headerHeight, 'F');
      xPos += width;
    }
    
    // Header text (black text on gray background) - vertically centered
    this.pdf.setFontSize(CONFIG.fontSize.small);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(0, 0, 0);
    const headers = ['Date', 'Event', 'Jurisdiction', 'Status'];
    const headerTextY = getVerticalCenterY(headerTop, headerHeight, 1, 0.12);
    xPos = tableX;
    for (let i = 0; i < headers.length; i++) {
      this.pdf.text(headers[i], xPos + 0.05, headerTextY);
      xPos += colWidths[i];
    }
    this.currentY += headerHeight;
    
    // Data rows
    for (const event of timeline) {
      const lineHeight = 0.14; // Increased for readability
      this.pdf.setFontSize(CONFIG.fontSize.small);
      const eventLines = this.pdf.splitTextToSize(event.eventTitle, colWidths[1] - 0.1);
      const rowHeight = Math.max(0.35, eventLines.length * lineHeight + 0.12);
      
      this.checkPageBreak(rowHeight + 0.1);
      
      // Row cells - only Status column gets background color
      const cellTop = this.currentY;
      const bgColor = getStatusBgColor(event.supervisoryStatus);
      xPos = tableX;
      for (let i = 0; i < colWidths.length; i++) {
        const width = colWidths[i];
        // Only apply status background color to the Status column (last column)
        if (i === 3) {
          this.pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
        } else {
          this.pdf.setFillColor(255, 255, 255);
        }
        this.pdf.rect(xPos, cellTop, width, rowHeight, 'F');
        this.pdf.setDrawColor(180, 180, 180);
        this.pdf.setLineWidth(0.003);
        this.pdf.rect(xPos, cellTop, width, rowHeight, 'S');
        xPos += width;
      }
      
      // Cell content - vertically centered
      this.pdf.setFont('helvetica', 'normal');
      
      // Date - single line, vertically centered
      const dateY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(event.eventDateDisplay, tableX + 0.05, dateY);
      
      // Event - multi-line, vertically centered
      let textY = getVerticalCenterY(cellTop, rowHeight, eventLines.length, lineHeight);
      for (const line of eventLines) {
        this.pdf.text(line, tableX + colWidths[0] + 0.05, textY);
        textY += lineHeight;
      }
      
      // Jurisdiction - single line, vertically centered
      const jurisdictionY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(event.jurisdiction, tableX + colWidths[0] + colWidths[1] + 0.05, jurisdictionY);
      
      // Status - single line, vertically centered
      this.pdf.setFont('helvetica', 'bold');
      const statusY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(event.supervisoryStatus, tableX + colWidths[0] + colWidths[1] + colWidths[2] + 0.05, statusY);
      
      this.currentY += rowHeight;
    }
  }

  // --------------------------------------------------------------------------
  // SECTION 4 — REGULATORY CALENDAR
  // --------------------------------------------------------------------------

  private addSection4(): void {
    this.addNewPage();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SECTION 4 — REGULATORY CALENDAR', CONFIG.margin, this.currentY);
    this.currentY += 0.35;
    
    // Description
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const desc = `Key compliance dates relevant to ${this.drsr.sectors.join(' and ') || 'financial'} operations over the next 24 months. Dates reflect publicly announced timelines as of record date; regulatory calendars evolve.`;
    const descLines = this.pdf.splitTextToSize(desc, CONFIG.contentWidth);
    for (const line of descLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.2;
    
    // Table setup
    const tableX = CONFIG.margin;
    const colWidths = [0.8, 2.8, 1.2, 2.2]; // Date, Event, Domain, Supervisory Note
    const headerHeight = 0.3;
    
    // Header row
    const headerTop = this.currentY;
    this.pdf.setFillColor(CONFIG.colors.headerBg[0], CONFIG.colors.headerBg[1], CONFIG.colors.headerBg[2]);
    let xPos = tableX;
    for (const width of colWidths) {
      this.pdf.rect(xPos, headerTop, width, headerHeight, 'F');
      xPos += width;
    }
    
    // Header borders
    this.pdf.setDrawColor(0, 0, 0);
    this.pdf.setLineWidth(0.005);
    xPos = tableX;
    for (const width of colWidths) {
      this.pdf.rect(xPos, headerTop, width, headerHeight, 'S');
      xPos += width;
    }
    
    // Header text - vertically centered
    this.pdf.setFontSize(CONFIG.fontSize.small);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setTextColor(0, 0, 0);
    const headers = ['Date', 'Event', 'Domain', 'Supervisory Note'];
    const headerTextY = getVerticalCenterY(headerTop, headerHeight, 1, 0.12);
    xPos = tableX;
    for (let i = 0; i < headers.length; i++) {
      this.pdf.text(headers[i], xPos + 0.05, headerTextY);
      xPos += colWidths[i];
    }
    this.currentY += headerHeight;
    
    // Sample calendar events based on domains
    const calendarEvents = this.getCalendarEvents();
    
    // Data rows
    for (const event of calendarEvents) {
      const lineHeight = 0.14; // Increased for readability
      this.pdf.setFontSize(CONFIG.fontSize.small);
      const eventLines = this.pdf.splitTextToSize(event.event, colWidths[1] - 0.1);
      const noteLines = this.pdf.splitTextToSize(event.note, colWidths[3] - 0.1);
      const maxLines = Math.max(eventLines.length, noteLines.length, 1);
      const rowHeight = Math.max(0.35, maxLines * lineHeight + 0.12);
      
      this.checkPageBreak(rowHeight + 0.1);
      
      const cellTop = this.currentY;
      
      // Draw cell backgrounds and borders
      xPos = tableX;
      for (const width of colWidths) {
        this.pdf.setFillColor(255, 255, 255);
        this.pdf.rect(xPos, cellTop, width, rowHeight, 'F');
        this.pdf.setDrawColor(0, 0, 0);
        this.pdf.setLineWidth(0.003);
        this.pdf.rect(xPos, cellTop, width, rowHeight, 'S');
        xPos += width;
      }
      
      // Cell content - vertically centered
      this.pdf.setFont('helvetica', 'normal');
      
      // Date
      const dateY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(event.date, tableX + 0.05, dateY);
      
      // Event
      let textY = getVerticalCenterY(cellTop, rowHeight, eventLines.length, lineHeight);
      for (const line of eventLines) {
        this.pdf.text(line, tableX + colWidths[0] + 0.05, textY);
        textY += lineHeight;
      }
      
      // Domain
      const domainY = getVerticalCenterY(cellTop, rowHeight, 1, lineHeight);
      this.pdf.text(event.domain, tableX + colWidths[0] + colWidths[1] + 0.05, domainY);
      
      // Supervisory Note
      textY = getVerticalCenterY(cellTop, rowHeight, noteLines.length, lineHeight);
      for (const line of noteLines) {
        this.pdf.text(line, tableX + colWidths[0] + colWidths[1] + colWidths[2] + 0.05, textY);
        textY += lineHeight;
      }
      
      this.currentY += rowHeight;
    }
  }

  private getCalendarEvents(): Array<{ date: string; event: string; domain: string; note: string }> {
    // Generate calendar events based on triggered domains
    const events: Array<{ date: string; event: string; domain: string; note: string }> = [];
    
    // Check domains and add relevant calendar events
    if (this.triggeredDomains.includes('financial_regulation') || this.triggeredDomains.includes('securities_markets')) {
      events.push({
        date: 'Apr 1, 2026',
        event: 'Section 1033 - Largest institutions deadline',
        domain: 'Open Banking',
        note: 'Monitor partner bank readiness',
      });
    }
    
    if (this.triggeredDomains.includes('financial_regulation') || this.triggeredDomains.includes('anti_money_laundering')) {
      events.push({
        date: 'Ongoing',
        event: 'Sponsor bank consent order compliance',
        domain: 'TPRM',
        note: 'Coordinate with bank partner',
      });
    }
    
    if (this.triggeredDomains.includes('payments_money_movement')) {
      events.push({
        date: 'Ongoing',
        event: 'State money transmitter license renewals',
        domain: 'MTL',
        note: 'State-specific calendars',
      });
    }
    
    if (this.triggeredDomains.includes('consumer_protection')) {
      events.push({
        date: 'Ongoing',
        event: 'CFPB larger participant rulemaking',
        domain: 'Consumer',
        note: 'Monitor Federal Register',
      });
    }
    
    if (this.triggeredDomains.includes('data_protection_privacy')) {
      events.push({
        date: 'Ongoing',
        event: 'State privacy law effective dates',
        domain: 'Privacy',
        note: 'Multi-state tracking',
      });
    }
    
    if (this.triggeredDomains.includes('ai_governance')) {
      events.push({
        date: 'Ongoing',
        event: 'AI governance framework developments',
        domain: 'AI',
        note: 'Monitor federal and state AI legislation',
      });
    }
    
    if (this.triggeredDomains.includes('cybersecurity_information_security')) {
      events.push({
        date: 'Ongoing',
        event: 'Cybersecurity disclosure requirements',
        domain: 'Cyber',
        note: 'SEC and state requirements',
      });
    }
    
    // If no specific events, add generic ones
    if (events.length === 0) {
      events.push(
        { date: 'Ongoing', event: 'Federal regulatory monitoring', domain: 'General', note: 'Track relevant agency updates' },
        { date: 'Ongoing', event: 'State law changes', domain: 'Compliance', note: 'Multi-state tracking required' },
      );
    }
    
    return events;
  }

  // --------------------------------------------------------------------------
  // SECTION 5 — RECORD INTEGRITY & LIMITATIONS
  // --------------------------------------------------------------------------

  private addSection5(): void {
    this.addNewPage();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SECTION 5 — RECORD INTEGRITY & LIMITATIONS', CONFIG.margin, this.currentY);
    this.currentY += 0.4;
    
    // 5.1 Record Properties
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('5.1 Record Properties', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Properties table
    const tableX = CONFIG.margin;
    const col1Width = 1.5;
    const col2Width = CONFIG.contentWidth - col1Width;
    const rowHeight = 0.3;
    
    const addPropertyRow = (label: string, value: string) => {
      const cellTop = this.currentY;
      
      this.pdf.setDrawColor(0, 0, 0);
      this.pdf.setLineWidth(0.005);
      this.pdf.rect(tableX, cellTop, col1Width, rowHeight, 'S');
      this.pdf.rect(tableX + col1Width, cellTop, col2Width, rowHeight, 'S');
      
      const textY = getVerticalCenterY(cellTop, rowHeight, 1, 0.12);
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(label, tableX + 0.05, textY);
      this.pdf.setFont('helvetica', 'normal');
      this.pdf.text(value, tableX + col1Width + 0.05, textY);
      
      this.currentY += rowHeight;
    };
    
    addPropertyRow('Record ID', this.recordId);
    addPropertyRow('Date Generated', formatDate(this.drsr.record_date));
    addPropertyRow('Methodology', 'Enforcement-led; public sources only; point-in-time');
    addPropertyRow('Format', 'Read-only artifact; no retroactive edits permitted');
    
    this.currentY += 0.3;
    
    // 5.2 Limitations
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('5.2 Limitations', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text('This record:', CONFIG.margin, this.currentY);
    this.currentY += 0.2;
    
    const limitations = [
      'Relies solely on publicly available regulatory and enforcement sources',
      `Reflects supervisory awareness as of ${formatDate(this.drsr.record_date)} only`,
      'Does not assess compliance or legal sufficiency',
      'Does not replace advice of internal or external counsel',
      'Does not certify controls, policies, or operational outcomes',
    ];
    
    for (const limitation of limitations) {
      this.pdf.text(`•   ${limitation}`, CONFIG.margin + 0.15, this.currentY);
      this.currentY += 0.2;
    }
    
    this.currentY += 0.25;
    
    // 5.3 Point-in-Time Design
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('5.3 Point-in-Time Design', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'italic');
    const pitText = 'This record proves what was known and decided at the time—not reconstructed after the fact. Future regulatory developments, operational changes, or inconsistent future use do not negate the supervisory awareness documented herein.';
    const pitLines = this.pdf.splitTextToSize(pitText, CONFIG.contentWidth);
    for (const line of pitLines) {
      this.pdf.text(line, CONFIG.margin + 0.2, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
  }

  // --------------------------------------------------------------------------
  // APPENDIX A — ENFORCEMENT CASE SUMMARIES
  // --------------------------------------------------------------------------

  private addAppendixA(): void {
    const enforcement = filterEnforcement(this.triggeredDomains, this.jurisdictions);
    const enforcementIds = enforcement.map(e => e.id);
    const caseDetails = filterCaseDetails(enforcementIds);
    
    if (caseDetails.length === 0) return;
    
    this.addNewPage();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('APPENDIX A — ENFORCEMENT CASE SUMMARIES', CONFIG.margin, this.currentY);
    this.currentY += 0.3;
    
    // Intro text
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const introText = 'This appendix provides detailed summaries of enforcement actions referenced in this Digital Regulatory Supervision Record and relied upon for supervisory awareness.';
    const introLines = this.pdf.splitTextToSize(introText, CONFIG.contentWidth);
    for (const line of introLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.25;
    
    for (const caseDetail of caseDetails) {
      this.checkPageBreak(2.5);
      
      // Case title (bold)
      this.pdf.setFontSize(11);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(caseDetail.title, CONFIG.margin, this.currentY);
      this.currentY += 0.25;
      
      // Metadata table
      const tableX = CONFIG.margin;
      const col1Width = 1.0;
      const col2Width = CONFIG.contentWidth - col1Width;
      const rowHeight = 0.25;
      
      const addMetaRow = (label: string, value: string) => {
        if (!value) return;
        const cellTop = this.currentY;
        const lines = this.pdf.splitTextToSize(value, col2Width - 0.1);
        const actualHeight = Math.max(rowHeight, lines.length * 0.15 + 0.05);
        
        this.pdf.setDrawColor(0, 0, 0);
        this.pdf.setLineWidth(0.003);
        this.pdf.rect(tableX, cellTop, col1Width, actualHeight, 'S');
        this.pdf.rect(tableX + col1Width, cellTop, col2Width, actualHeight, 'S');
        
        this.pdf.setFontSize(9);
        this.pdf.setFont('helvetica', 'bold');
        const labelY = getVerticalCenterY(cellTop, actualHeight, 1, 0.12);
        this.pdf.text(label, tableX + 0.05, labelY);
        
        this.pdf.setFont('helvetica', 'normal');
        let textY = getVerticalCenterY(cellTop, actualHeight, lines.length, 0.15);
        for (const line of lines) {
          this.pdf.text(line, tableX + col1Width + 0.05, textY);
          textY += 0.15;
        }
        
        this.currentY += actualHeight;
      };
      
      if (caseDetail.entity) {
        addMetaRow('Entity', caseDetail.entity);
      }
      if (caseDetail.authority) {
        addMetaRow('Authority', caseDetail.authority);
      }
      if (caseDetail.filingDate) {
        addMetaRow('Filing Date', caseDetail.filingDate);
      }
      if (caseDetail.issuedDate) {
        addMetaRow('Issued', caseDetail.issuedDate);
      }
      if (caseDetail.outcome) {
        addMetaRow('Outcome', caseDetail.outcome);
      }
      if (caseDetail.keyFindings) {
        addMetaRow('Key Findings', caseDetail.keyFindings);
      }
      
      this.currentY += 0.15;
      
      // Detailed summary paragraph
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'normal');
      const summaryLines = this.pdf.splitTextToSize(caseDetail.detailedSummary, CONFIG.contentWidth);
      for (const line of summaryLines) {
        this.checkPageBreak(CONFIG.lineHeight);
        this.pdf.text(line, CONFIG.margin, this.currentY);
        this.currentY += CONFIG.lineHeight;
      }
      
      this.currentY += 0.15;
      
      // Supervisory relevance (bold label, normal text)
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Supervisory relevance: ', CONFIG.margin, this.currentY);
      const labelWidth = this.pdf.getTextWidth('Supervisory relevance: ');
      
      this.pdf.setFont('helvetica', 'normal');
      const relevanceLines = this.pdf.splitTextToSize(caseDetail.supervisoryRelevance, CONFIG.contentWidth - labelWidth);
      if (relevanceLines.length > 0) {
        this.pdf.text(relevanceLines[0], CONFIG.margin + labelWidth, this.currentY);
        this.currentY += CONFIG.lineHeight;
        for (let i = 1; i < relevanceLines.length; i++) {
          this.checkPageBreak(CONFIG.lineHeight);
          this.pdf.text(relevanceLines[i], CONFIG.margin, this.currentY);
          this.currentY += CONFIG.lineHeight;
        }
      }
      
      this.currentY += 0.35;
    }
  }

  // --------------------------------------------------------------------------
  // APPENDIX B — EVIDENCE OF MONITORED AUTHORITY
  // --------------------------------------------------------------------------

  private addAppendixB(): void {
    this.addNewPage();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('APPENDIX B — EVIDENCE OF MONITORED AUTHORITY', CONFIG.margin, this.currentY);
    this.currentY += 0.25;
    
    // Intro text
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text('The following authorities were actively monitored in preparing this record:', CONFIG.margin, this.currentY);
    this.currentY += 0.3;
    
    // Helper for section headers
    const addSectionHeader = (title: string) => {
      this.checkPageBreak(0.5);
      this.pdf.setFontSize(11);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(title, CONFIG.margin, this.currentY);
      this.currentY += 0.22;
    };
    
    // Helper for bullet items
    const addBulletItem = (text: string) => {
      this.checkPageBreak(0.25);
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'normal');
      const lines = this.pdf.splitTextToSize(text, CONFIG.contentWidth - 0.3);
      for (let i = 0; i < lines.length; i++) {
        if (i === 0) {
          this.pdf.text('•', CONFIG.margin + 0.1, this.currentY);
          this.pdf.text(lines[i], CONFIG.margin + 0.3, this.currentY);
        } else {
          this.pdf.text(lines[i], CONFIG.margin + 0.3, this.currentY);
        }
        this.currentY += 0.18;
      }
    };
    
    // United States — Federal Regulatory Guidance
    addSectionHeader('United States — Federal Regulatory Guidance');
    addBulletItem('Interagency Guidance on Third-Party Relationships: Risk Management (June 6, 2023)');
    addBulletItem('FDIC FIL-44-2024: Third-Party Risk Management for Deposit-Taking Relationships');
    addBulletItem('OCC Bulletin 2023-17: Third-Party Risk Management');
    addBulletItem('CFPB Section 1033 Final Rule (October 2024)');
    addBulletItem('FTC Safeguards Rule Final Amendments (2023)');
    this.currentY += 0.15;
    
    // United States — Enforcement Actions
    addSectionHeader('United States — Enforcement Actions');
    addBulletItem('In re Synapse Financial Technologies, Inc. (Bankr. C.D. Cal. 2024)');
    addBulletItem('Evolve Bank & Trust Consent Order, Federal Reserve (June 2024)');
    addBulletItem('Cross River Bank Consent Order, FDIC (2023)');
    addBulletItem('CFPB v. Payactiv, Inc. (2024)');
    addBulletItem('CFPB v. Dave, Inc. (2024)');
    this.currentY += 0.15;
    
    // United States — State Regulatory Materials
    addSectionHeader('United States — State Regulatory Materials');
    addBulletItem('CSBS Vision 2020: Reengineered Nationwide Multistate Licensing System');
    addBulletItem('State Money Transmitter Model Law (Uniform Law Commission)');
    addBulletItem('California Consumer Privacy Act / CPRA');
    addBulletItem('State privacy law matrix (VA, CO, CT, UT, TX, OR, etc.)');
    this.currentY += 0.15;
    
    // Add jurisdiction-specific sections if applicable
    if (this.jurisdictions.includes('EU') || this.jurisdictions.includes('UK')) {
      addSectionHeader('International — Selected Guidance');
      if (this.jurisdictions.includes('EU')) {
        addBulletItem('EU AI Act (2024)');
        addBulletItem('GDPR enforcement decisions');
        addBulletItem('EBA Guidelines on ICT and Security Risk Management');
      }
      if (this.jurisdictions.includes('UK')) {
        addBulletItem('FCA Consumer Duty (2023)');
        addBulletItem('PRA/FCA operational resilience requirements');
      }
    }
  }

  // --------------------------------------------------------------------------
  // APPENDIX C — RECORD METHODOLOGY & LIMITATIONS
  // --------------------------------------------------------------------------

  private addAppendixC(): void {
    this.addNewPage();
    
    // Section title
    this.pdf.setFontSize(CONFIG.fontSize.sectionTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('APPENDIX C — RECORD METHODOLOGY & LIMITATIONS', CONFIG.margin, this.currentY);
    this.currentY += 0.22;
    
    // Intro text
    this.pdf.setFontSize(CONFIG.fontSize.body);
    this.pdf.setFont('helvetica', 'normal');
    const introText = 'This Digital Regulatory Supervision Record was prepared using an enforcement-led, point-in-time methodology designed to preserve contemporaneous supervisory awareness.';
    const introLines = this.pdf.splitTextToSize(introText, CONFIG.contentWidth);
    for (const line of introLines) {
      this.pdf.text(line, CONFIG.margin, this.currentY);
      this.currentY += CONFIG.lineHeight;
    }
    this.currentY += 0.25;
    
    // Helper for section headers
    const addSectionHeader = (title: string) => {
      this.checkPageBreak(0.5);
      this.pdf.setFontSize(11);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text(title, CONFIG.margin, this.currentY);
      this.currentY += 0.22;
    };
    
    // Helper for bullet items
    const addBulletItem = (text: string) => {
      this.checkPageBreak(0.25);
      this.pdf.setFontSize(10);
      this.pdf.setFont('helvetica', 'normal');
      const lines = this.pdf.splitTextToSize(text, CONFIG.contentWidth - 0.3);
      for (let i = 0; i < lines.length; i++) {
        if (i === 0) {
          this.pdf.text('•', CONFIG.margin + 0.1, this.currentY);
          this.pdf.text(lines[i], CONFIG.margin + 0.3, this.currentY);
        } else {
          this.pdf.text(lines[i], CONFIG.margin + 0.3, this.currentY);
        }
        this.currentY += 0.18;
      }
    };
    
    // Data Sources
    addSectionHeader('Data Sources');
    addBulletItem('Regulatory monitoring prioritizes enforcement actions, consent orders, settlements, and supervisory communications');
    addBulletItem(`Content reflects publicly available information as of ${formatDate(this.drsr.record_date)}`);
    addBulletItem('Sources include Federal Register, agency press releases, consent orders, and court filings');
    this.currentY += 0.15;
    
    // Scoping
    addSectionHeader('Scoping');
    addBulletItem('Jurisdictional and domain scope is based on company-declared operating characteristics');
    addBulletItem('Declared inputs are captured via Supervisory Intake');
    addBulletItem('DigitalRegIntel does not verify or validate declared operating characteristics');
    this.currentY += 0.15;
    
    // Limitations
    addSectionHeader('Limitations');
    addBulletItem('No legal conclusions, compliance determinations, or applicability opinions are rendered');
    addBulletItem('Supervisory status reflects posture at time of observation, not legal judgment');
    addBulletItem('The record is generated as a read-only artifact and is not retroactively edited');
    this.currentY += 0.5;
    
    // END OF RECORD
    this.pdf.setFontSize(14);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('END OF RECORD', CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
    this.currentY += 0.5;
    
    // Copyright
    this.pdf.setFontSize(10);
    this.pdf.setFont('helvetica', 'normal');
    const year = new Date(this.drsr.record_date).getFullYear();
    this.pdf.text(`© ${year} DigitalRegIntel`, CONFIG.pageWidth / 2, this.currentY, { align: 'center' });
  }

  // --------------------------------------------------------------------------
  // GENERATE PDF
  // --------------------------------------------------------------------------

  public generate(): Buffer {
    // Page 1 - Cover page
    this.addCoverPage();
    
    // Page 2 - Executive Summary
    this.addExecutiveSummary();
    
    // Page 3 - Supervisory Summary Sheet
    this.addSupervisorySummarySheet();
    
    // Page 4 - Section 1: Purpose and Scope
    this.addSection1();
    
    // Page 5+ - Section 2: Supervisory Posture Matrix
    this.addSection2Header();
    this.addSection21();
    this.addSection22();
    this.addSection23();
    
    // Section 3 - Timeline
    this.addSection3();
    
    // Section 4 - Regulatory Calendar
    this.addSection4();
    
    // Section 5 - Record Integrity & Limitations
    this.addSection5();
    
    // Appendix A - Case Summaries
    this.addAppendixA();
    
    // Appendix B - Evidence of Monitored Authority
    this.addAppendixB();
    
    // Appendix C - Record Methodology & Limitations
    this.addAppendixC();
    
    // Add footer to last page
    this.addFooter(this.pageNum);

  // Return as Buffer
    const arrayBuffer = this.pdf.output('arraybuffer');
  return Buffer.from(arrayBuffer);
  }
}

// ============================================================================
// EXPORT FUNCTION
// ============================================================================

async function loadLogoBase64(): Promise<string | null> {
  try {
    // Try to load logo from public folder
    const logoPath = path.join(process.cwd(), 'public', 'images', 'scorecard', 'scorecard-logo.png');
    if (fs.existsSync(logoPath)) {
      const logoBuffer = fs.readFileSync(logoPath);
      return `data:image/png;base64,${logoBuffer.toString('base64')}`;
    }
  } catch (error) {
    console.warn('Could not load logo image:', error);
  }
  return null;
}

export async function generateDRSRPDF(drsr: DRSRData): Promise<Buffer> {
  const logoBase64 = await loadLogoBase64();
  const generator = new DRSRPDFGenerator(drsr, logoBase64);
  return generator.generate();
}

export default generateDRSRPDF;
