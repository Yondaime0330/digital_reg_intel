/**
 * DRSR v2 — PDF Generator
 * Generates the examiner-reviewed 3-section DRSR template
 * Reads from frozen section content — never re-computes from engine
 */

import { jsPDF } from 'jspdf';
import * as fs from 'fs';
import * as path from 'path';
import type {
  DRSRRecord,
  Section1Content,
  Section2Content,
  Section3Content,
  PostureMatrixRow,
  ServiceMatrixRow,
  SARDomainSection,
} from './types';
import { SupervisoryStatus } from './domain-engine';

const CFG = {
  margin: 0.75,
  pw: 8.5,
  ph: 11,
  cw: 7,
  fs: { title: 18, secTitle: 14, heading: 12, body: 10, small: 9, tiny: 8, footer: 7 },
  lh: 0.17,
  colors: {
    escalated: [255, 204, 204] as [number, number, number],
    monitored: [255, 255, 204] as [number, number, number],
    observed: [204, 255, 204] as [number, number, number],
    deferred: [232, 232, 232] as [number, number, number],
    headerBg: [232, 232, 232] as [number, number, number],
  },
};

function statusBg(s: SupervisoryStatus): [number, number, number] {
  return CFG.colors[s.toLowerCase() as keyof typeof CFG.colors] || [255, 255, 255];
}

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function vcenter(top: number, rh: number, lines: number = 1, lh: number = 0.12): number {
  return top + (rh - lines * lh) / 2 + lh * 0.7;
}

class DRSRV2PDF {
  private pdf: jsPDF;
  private y: number;
  private pg: number;
  private rec: DRSRRecord;
  private logo: string | null;
  private totalPages: number = 0;

  constructor(rec: DRSRRecord, logo: string | null = null) {
    this.pdf = new jsPDF({ orientation: 'portrait', unit: 'in', format: 'letter' });
    this.y = CFG.margin;
    this.pg = 1;
    this.rec = rec;
    this.logo = logo;
  }

  // --- Page management ---
  private header() {
    this.pdf.setFontSize(CFG.fs.small);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(80, 80, 80);
    this.pdf.text(this.rec.companyName, CFG.margin, 0.45);
    this.pdf.text(this.rec.recordId, CFG.pw - CFG.margin, 0.45, { align: 'right' });
    this.pdf.setTextColor(0, 0, 0);
  }

  private footer() {
    this.pdf.setFontSize(8);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.setTextColor(100, 100, 100);
    const footerText = `Page ${this.pg} | \u00A9 ${new Date(this.rec.recordDate).getFullYear()} DigitalRegIntel | ${this.rec.recordId}`;
    this.pdf.text(footerText, CFG.pw / 2, CFG.ph - 0.4, { align: 'center' });
    this.pdf.setTextColor(0, 0, 0);
  }

  private newPage() {
    this.footer();
    this.pdf.addPage();
    this.pg++;
    this.y = CFG.margin + 0.2;
    this.header();
  }

  private check(h: number) {
    if (this.y + h > CFG.ph - CFG.margin - 0.6) this.newPage();
  }

  // --- Text helpers ---
  private secTitle(t: string) {
    this.check(0.5);
    this.y += 0.15;
    this.pdf.setFontSize(CFG.fs.secTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(t, CFG.margin, this.y);
    this.y += 0.3;
  }

  private subHeading(t: string) {
    this.check(0.4);
    this.y += 0.1;
    this.pdf.setFontSize(CFG.fs.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(t, CFG.margin, this.y);
    this.y += 0.22;
  }

  private para(t: string, indent = 0, sz = CFG.fs.body) {
    this.pdf.setFontSize(sz);
    this.pdf.setFont('helvetica', 'normal');
    const lines = this.pdf.splitTextToSize(t, CFG.cw - indent);
    for (const l of lines) {
      this.check(CFG.lh);
      this.pdf.text(l, CFG.margin + indent, this.y);
      this.y += CFG.lh;
    }
  }

  private bullet(t: string, indent = 0.15) {
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'normal');
    const lines = this.pdf.splitTextToSize(t, CFG.cw - indent - 0.15);
    for (let i = 0; i < lines.length; i++) {
      this.check(CFG.lh);
      if (i === 0) this.pdf.text('\u2022', CFG.margin + indent, this.y);
      this.pdf.text(lines[i], CFG.margin + indent + 0.15, this.y);
      this.y += CFG.lh;
    }
  }

  private italicPara(t: string, indent = 0, sz = CFG.fs.small) {
    this.pdf.setFontSize(sz);
    this.pdf.setFont('helvetica', 'italic');
    const lines = this.pdf.splitTextToSize(t, CFG.cw - indent);
    for (const l of lines) {
      this.check(CFG.lh);
      this.pdf.text(l, CFG.margin + indent, this.y);
      this.y += CFG.lh;
    }
    this.pdf.setFont('helvetica', 'normal');
  }

  // --- Table helpers ---
  private tableRow(cols: string[], widths: number[], opts?: {
    bold?: boolean[];
    bg?: [number, number, number];
    headerRow?: boolean;
    fontSize?: number;
  }) {
    const fs = opts?.fontSize || CFG.fs.small;
    this.pdf.setFontSize(fs);
    const lh = 0.13;
    const colLines = cols.map((c, i) => this.pdf.splitTextToSize(c, widths[i] - 0.1));
    const maxLines = Math.max(...colLines.map(l => l.length), 1);
    const rh = Math.max(0.28, maxLines * lh + 0.1);
    this.check(rh + 0.05);
    const top = this.y;
    let x = CFG.margin;

    for (let i = 0; i < widths.length; i++) {
      if (opts?.headerRow) {
        this.pdf.setFillColor(CFG.colors.headerBg[0], CFG.colors.headerBg[1], CFG.colors.headerBg[2]);
        this.pdf.rect(x, top, widths[i], rh, 'F');
      } else if (opts?.bg) {
        this.pdf.setFillColor(opts.bg[0], opts.bg[1], opts.bg[2]);
        this.pdf.rect(x, top, widths[i], rh, 'F');
      }
      this.pdf.setDrawColor(180, 180, 180);
      this.pdf.setLineWidth(0.003);
      this.pdf.rect(x, top, widths[i], rh, 'S');

      this.pdf.setFont('helvetica', opts?.bold?.[i] ? 'bold' : 'normal');
      let ty = vcenter(top, rh, colLines[i].length, lh);
      for (const line of colLines[i]) {
        this.pdf.text(line, x + 0.05, ty);
        ty += lh;
      }
      x += widths[i];
    }
    this.y += rh;
  }

  // --- Checkbox helper (drawn manually since Helvetica lacks Unicode ballot chars) ---
  private checkbox(label: string, checked: boolean) {
    this.check(0.22);
    const boxX = CFG.margin + 0.12;
    const boxY = this.y - 0.09;
    const boxSize = 0.1;

    this.pdf.setDrawColor(80, 80, 80);
    this.pdf.setLineWidth(0.008);
    this.pdf.rect(boxX, boxY, boxSize, boxSize, 'S');

    if (checked) {
      this.pdf.setLineWidth(0.015);
      this.pdf.line(boxX + 0.02, boxY + 0.05, boxX + 0.04, boxY + 0.08);
      this.pdf.line(boxX + 0.04, boxY + 0.08, boxX + 0.09, boxY + 0.02);
    }

    this.pdf.setFontSize(CFG.fs.small);
    this.pdf.setFont('helvetica', 'normal');
    const textX = boxX + boxSize + 0.08;
    const maxTextWidth = CFG.pw - CFG.margin - textX - 0.1;
    const lines = this.pdf.splitTextToSize(label, maxTextWidth);
    this.pdf.text(lines[0], textX, this.y);
    this.y += 0.17;
    for (let i = 1; i < lines.length; i++) {
      this.check(0.17);
      this.pdf.text(lines[i], textX, this.y);
      this.y += 0.17;
    }
    this.y += 0.03;
  }

  // =========================================================================
  // COVER PAGE
  // =========================================================================
  private coverPage() {
    this.y = 1.5;
    this.pdf.setFontSize(22);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('DIGITAL REGULATORY', CFG.pw / 2, this.y, { align: 'center' });
    this.y += 0.35;
    this.pdf.text('SUPERVISION RECORD', CFG.pw / 2, this.y, { align: 'center' });
    this.y += 0.4;
    this.pdf.setFontSize(11);
    this.pdf.setFont('helvetica', 'italic');
    this.pdf.text('System-of-Record Artifact \u2014 Point-in-Time', CFG.pw / 2, this.y, { align: 'center' });
    this.y += 0.25;
    this.pdf.text(this.rec.section1.executiveSummary.documentSubtitle, CFG.pw / 2, this.y, { align: 'center' });

    this.y += 0.7;
    const w1 = 1.8, w2 = CFG.cw - w1;
    const rows: [string, string][] = [
      ['Record ID:', this.rec.recordId],
      ['Record Date:', fmtDate(this.rec.recordDate)],
      ['Company:', this.rec.companyName],
      ['Supervisory Owner:', `${this.rec.section2.attestation.supervisoryOwnerName}, ${this.rec.section2.attestation.supervisoryOwnerRole}`],
      ['Prepared By:', 'DigitalRegIntel'],
    ];
    for (const [label, val] of rows) {
      this.tableRow([label, val], [w1, w2], { bold: [true, false] });
    }

    this.y += 0.5;
    this.para('This is a single supervisory record composed of three formally distinct sections, each with different evidentiary roles and mutability properties.');
    this.y += 0.2;

    const secHeaders = ['Section', 'Purpose', 'Properties'];
    const secWidths = [1.6, 3.0, 2.4];
    this.tableRow(secHeaders, secWidths, { headerRow: true, bold: [true, true, true] });
    this.tableRow(
      ['1. Regulatory Awareness Record (RAR)', 'Regulatory Awareness Record \u2014 what was known', 'Immutable; point-in-time'],
      secWidths,
    );
    this.tableRow(
      ['2. Supervisory Applicability & Attestation (SAA)', 'Supervisory Applicability & Attestation \u2014 how it applies', 'Attested by supervisory owner'],
      secWidths,
    );
    this.tableRow(
      ['3. Supervisory Action Register (SAR)', 'Supervisory Action Register \u2014 what was done', 'Append-only action log'],
      secWidths,
    );

    this.y += 0.2;
    this.italicPara('Generated by DigitalRegIntel');
    this.footer();
  }

  // =========================================================================
  // SECTION 1: RAR
  // =========================================================================
  private section1() {
    const s1 = this.rec.section1;

    this.newPage();
    this.secTitle('SECTION 1');
    this.pdf.setFontSize(CFG.fs.secTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('REGULATORY AWARENESS RECORD', CFG.margin, this.y);
    this.y += 0.22;
    this.pdf.text('(RAR)', CFG.margin, this.y);
    this.y += 0.25;
    this.italicPara(`Supervisory awareness as of ${fmtDate(this.rec.recordDate)}`);
    this.y += 0.2;

    // 1.1 Executive Summary
    this.subHeading('1.1 EXECUTIVE SUMMARY');
    this.pdf.setFontSize(CFG.fs.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Why This Record Exists', CFG.margin, this.y);
    this.y += 0.22;
    this.para(s1.executiveSummary.whyText);
    this.y += 0.1;
    this.pdf.setFont('helvetica', 'bolditalic');
    this.pdf.setFontSize(CFG.fs.body);
    const variant = s1.executiveSummary.sectorVariant;
    const riskTerm = variant === 'ai' ? 'AI governance' : 'regulatory risk';
    const quoteText = `How ${riskTerm} was supervised over time \u2014 not whether outcomes appear compliant in hindsight.`;
    const qLines = this.pdf.splitTextToSize(quoteText, CFG.cw - 0.5);
    for (const l of qLines) { this.check(CFG.lh); this.pdf.text(l, CFG.margin + 0.25, this.y); this.y += CFG.lh; }
    this.pdf.setFont('helvetica', 'normal');
    this.y += 0.1;
    this.para('This record preserves contemporaneous, time-stamped evidence that:');
    this.y += 0.05;
    this.bullet('Relevant regulatory and enforcement developments were actively monitored');
    this.bullet('Applicability to the company\'s operating model was identified');
    this.bullet('Supervisory judgment was exercised before regulatory inquiry, bank partner diligence, or enforcement');

    this.y += 0.15;
    const isW = CFG.cw / 2;
    this.tableRow(['This Record IS', 'This Record IS NOT'], [isW, isW], { headerRow: true, bold: [true, true] });
    this.tableRow(['Evidence you can produce when asked', 'Legal advice'], [isW, isW]);
    this.tableRow(['A defensible record of supervisory judgment', 'A compliance audit or certification'], [isW, isW]);
    this.tableRow(['Immutable once generated', 'A risk score, rating, or opinion'], [isW, isW]);

    // 1.2 Record Scope
    this.y += 0.15;
    this.subHeading('1.2 RECORD SCOPE');
    this.para('This Regulatory Supervision Record documents supervisory awareness, supervisory applicability and attestation, and supervisory actions taken by management as of the record date. It does not represent a regulatory determination, examination finding, or supervisory conclusion by any regulatory authority.');

    // 1.3 Materiality & Escalation Criteria
    this.y += 0.15;
    this.subHeading('1.3 SUPERVISORY MATERIALITY & ESCALATION CRITERIA');
    this.para('Events are included in the Regulatory Awareness Record when they reflect:');
    this.y += 0.05;
    this.bullet('New or changed supervisory expectations');
    this.bullet('Heightened scrutiny of comparable operating models');
    this.bullet('Emerging enforcement or policy trends');
    this.bullet('Context referenced by regulators, sponsor banks, or material counterparties');

    this.y += 0.1;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Posture Guidance', CFG.margin, this.y);
    this.y += 0.2;
    const pw = [1.3, CFG.cw - 1.3];
    this.tableRow(['ESCALATED', 'Heightened supervisory attention requiring management or board awareness'], pw, { bg: statusBg('ESCALATED'), bold: [true, false] });
    this.tableRow(['MONITORED', 'Potential applicability or trajectory; active tracking in progress'], pw, { bg: statusBg('MONITORED'), bold: [true, false] });
    this.tableRow(['OBSERVED', 'Monitored for relevance; no current supervisory action required'], pw, { bg: statusBg('OBSERVED'), bold: [true, false] });
    this.tableRow(['DEFERRED', 'Reviewed and documented but intentionally postponed pending defined trigger'], pw, { bg: statusBg('DEFERRED'), bold: [true, false] });

    this.y += 0.15;
    this.italicPara('Supervisory posture reflects management prioritization for oversight and decision-making and does not, by itself, imply legal applicability, non-compliance, or a remediation obligation. Movement between postures reflects changes in supervisory context and is documented contemporaneously.', 0, CFG.fs.tiny);

    // 1.4 Supervisory Summary
    this.y += 0.15;
    this.subHeading('1.4 SUPERVISORY SUMMARY');
    const sw = [1.8, CFG.cw - 1.8];
    this.tableRow(['Jurisdictions Covered:', s1.recordScope.jurisdictionsCovered], sw, { bold: [true, false] });
    this.tableRow(['Regulatory Domains:', s1.recordScope.regulatoryDomains], sw, { bold: [true, false] });
    this.tableRow(['Temporal Scope:', s1.recordScope.temporalScope], sw, { bold: [true, false] });

    this.y += 0.2;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text(`Supervisory Posture at a Glance \u2014 ${fmtDate(this.rec.recordDate)}`, CFG.margin, this.y);
    this.y += 0.2;
    for (const p of s1.postureAtAGlance) {
      this.tableRow([p.status, p.summary], pw, { bg: statusBg(p.status), bold: [true, false] });
    }

    // 1.5 Company Context
    this.y += 0.15;
    this.subHeading('1.5 COMPANY REGULATORY CONTEXT');
    const cc = s1.companyContext;
    this.tableRow(['Sector:', cc.sector], sw, { bold: [true, false] });
    this.tableRow(['Business Model:', cc.businessModel], sw, { bold: [true, false] });
    if (cc.bankPartnership) this.tableRow(['Bank Partnership:', cc.bankPartnership], sw, { bold: [true, false] });
    this.tableRow(['Customer Base:', cc.customerBase], sw, { bold: [true, false] });
    if (cc.aiDeployment) this.tableRow(['AI Deployment:', cc.aiDeployment], sw, { bold: [true, false] });
    if (cc.custodyStatus) this.tableRow(['Custody Status:', cc.custodyStatus], sw, { bold: [true, false] });

    // 1.6 Posture Matrix
    this.y += 0.15;
    this.subHeading('1.6 SUPERVISORY POSTURE MATRIX');
    this.para('Each regulatory domain reflects a deliberate posture \u2014 not a passive observation.');
    this.y += 0.1;
    const mw = [2.2, 1.0, 3.8];
    this.tableRow(['Regulatory Domain', 'Status', 'Supervisory Rationale'], mw, { headerRow: true, bold: [true, true, true] });
    for (const row of s1.postureMatrix) {
      const rationale = row.rationale.map(r => `\u2022 ${r}`).join('\n');
      this.tableRow([row.displayLabel, row.status, rationale], mw, { bold: [true, true, false] });
    }

    // 1.6b Uncertainties
    if (s1.uncertainties.length > 0) {
      this.y += 0.15;
      this.pdf.setFontSize(CFG.fs.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Acknowledged Areas of Regulatory Uncertainty', CFG.margin, this.y);
      this.y += 0.2;
      for (const u of s1.uncertainties) this.bullet(u);
    }

    // 1.7 Key Enforcement
    if (s1.enforcementDevelopments.length > 0) {
      this.y += 0.15;
      this.subHeading('1.7 KEY ENFORCEMENT & REGULATORY DEVELOPMENTS');
      this.italicPara('Enforcement actions and public supervisory statements are cited as supervisory signals only and do not constitute assertions of applicability to the Company unless expressly stated in Section 2.');
      this.y += 0.1;
      for (const e of s1.enforcementDevelopments) {
        this.check(0.5);
        this.pdf.setFontSize(CFG.fs.body);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text(`${e.title} (${e.dateDisplay})`, CFG.margin, this.y);
        this.y += 0.18;
        this.para(`\u2014 ${e.description}`);
        this.pdf.setFont('helvetica', 'italic');
        this.pdf.setFontSize(CFG.fs.small);
        this.pdf.text(`Status: ${e.status}`, CFG.margin, this.y);
        this.y += 0.2;
        this.pdf.setFont('helvetica', 'normal');
      }
    }

    // 1.8 Timeline
    if (s1.timeline.length > 0) {
      this.y += 0.15;
      this.subHeading('1.8 SUPERVISORY AWARENESS TIMELINE');
      const tw = [1.0, 3.0, 1.3, 1.7];
      this.tableRow(['Date', 'Event', 'Jurisdiction', 'Status'], tw, { headerRow: true, bold: [true, true, true, true] });
      for (const t of s1.timeline) {
        this.tableRow([t.dateDisplay, t.event, t.jurisdiction, t.status], tw, { bold: [false, false, false, true] });
      }
    }

    // 1.9 Versioning Rule
    this.y += 0.15;
    this.subHeading('1.9 VERSIONING RULE');
    this.para('This Regulatory Awareness Record supersedes prior awareness summaries for forward-looking supervisory purposes only. Earlier records remain authoritative for their respective as-of dates and are not amended or restated.');
  }

  // =========================================================================
  // SECTION 2: SAA
  // =========================================================================
  private section2() {
    const s2 = this.rec.section2;

    this.newPage();
    this.secTitle('SECTION 2');
    this.pdf.setFontSize(CFG.fs.secTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SUPERVISORY APPLICABILITY & ATTESTATION', CFG.margin, this.y);
    this.y += 0.22;
    this.pdf.text('(SAA)', CFG.margin, this.y);
    this.y += 0.25;
    this.italicPara('How it applies to this company');
    this.y += 0.2;

    // 2.1 Purpose
    this.subHeading('2.1 PURPOSE');
    this.para('This section maps the supervisory awareness documented in Section 1 Regulatory Awareness Record to the Company\'s specific services, partner relationships, and operational exposure.');
    this.y += 0.1;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'bold');
    this.para('Section 1 documents what supervisory signals existed. This section documents how those signals apply to this company.');
    this.pdf.setFont('helvetica', 'normal');

    // 2.2 Declared Matrix (variant-specific)
    this.y += 0.15;
    const matrices: [string, ServiceMatrixRow[] | undefined][] = [
      ['2.2 DECLARED SERVICES MATRIX', s2.declaredServicesMatrix],
      ['2.2 DECLARED AI CAPABILITIES MATRIX', s2.declaredAICapabilitiesMatrix],
      ['2.2 DECLARED DIGITAL ASSET ACTIVITIES MATRIX', s2.declaredDigitalAssetActivitiesMatrix],
    ];

    for (const [title, matrix] of matrices) {
      if (!matrix) continue;
      this.subHeading(title);
      const mw = [2.8, 0.7, 0.9, 2.6];
      this.tableRow(['Service Domain', 'Performed', 'Not Performed', 'Regulatory Nexus'], mw, { headerRow: true, bold: [true, true, true, true], fontSize: CFG.fs.tiny });
      for (const row of matrix) {
        this.tableRow(
          [row.service, row.performed ? '[X]' : '[  ]', row.performed ? '[  ]' : '[X]', row.regulatoryNexus],
          mw,
          { fontSize: CFG.fs.tiny },
        );
      }
      this.y += 0.15;
    }

    // 2.3 Partner Bank Linkage
    if (s2.partnerBankLinkage && s2.partnerBankLinkage.length > 0) {
      this.subHeading('2.3 DECLARED PARTNER BANK LINKAGE');
      const bw = [2.0, 1.2, 2.0, 1.8];
      this.tableRow(['Sponsor Bank', 'Relationship Type', 'Primary Services Enabled', 'Effective Date'], bw, { headerRow: true, bold: [true, true, true, true], fontSize: CFG.fs.tiny });
      for (const bank of s2.partnerBankLinkage) {
        this.tableRow([bank.bankName, bank.relationshipType, bank.servicesEnabled, bank.effectiveDate], bw, { fontSize: CFG.fs.tiny });
      }

      // Enforcement flags
      if (s2.enforcementFlags.length > 0) {
        this.y += 0.1;
        this.pdf.setFontSize(CFG.fs.body);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text('ENFORCEMENT FLAG', CFG.margin, this.y);
        this.y += 0.18;
        for (const flag of s2.enforcementFlags) {
          this.checkbox(flag, true);
        }
        this.y += 0.05;
        this.italicPara('Where enforcement exists, applicability may vary by service enabled and responsibility allocation.');
      }
    }

    // 2.4 Supervisory Exposure Attestation
    if (s2.supervisoryExposure.length > 0) {
      this.y += 0.15;
      this.subHeading('2.4 SUPERVISORY EXPOSURE ATTESTATION');
      this.pdf.setFontSize(CFG.fs.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Services in Scope', CFG.margin, this.y);
      this.y += 0.2;
      for (const svc of s2.supervisoryExposure) {
        this.checkbox(`${svc.service}    ${svc.scale}`, svc.checked);
      }

      this.y += 0.1;
      this.pdf.setFontSize(CFG.fs.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Responsibility Allocation Acknowledgment', CFG.margin, this.y);
      this.y += 0.2;
      for (const ra of s2.responsibilityAllocation) {
        this.checkbox(ra, true);
      }
    }

    // 2.5 Posture Acknowledgment
    this.y += 0.15;
    this.subHeading('2.5 SUPERVISORY POSTURE ACKNOWLEDGMENT');
    for (const ack of s2.postureAcknowledgment) {
      this.checkbox(ack, true);
    }

    if (s2.escalatedDomainApplicability.length > 0) {
      this.y += 0.1;
      this.pdf.setFontSize(CFG.fs.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('ESCALATED DOMAIN \u2014 DIRECT APPLICABILITY', CFG.margin, this.y);
      this.y += 0.2;
      const aw = [3.0, 1.8, 2.2];
      this.tableRow(['ESCALATED Domain', 'Direct Applicability', 'SAR Reference'], aw, { headerRow: true, bold: [true, true, true] });
      for (const ed of s2.escalatedDomainApplicability) {
        this.tableRow([ed.domain, ed.directApplicability || 'Yes', ed.sarReference], aw);
      }
    }

    // 2.6 Attestation & Certification
    this.y += 0.15;
    this.subHeading('2.6 ATTESTATION & CERTIFICATION');
    this.para('I certify that the declarations in this section accurately reflect the Company\'s services, partner relationships, and supervisory exposure as of the record date.');
    this.y += 0.1;
    this.para('This attestation documents that supervisory judgment was exercised over the Company\'s regulatory exposure. It does not certify compliance, legal sufficiency, or control effectiveness.');
    this.y += 0.1;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'bolditalic');
    const scopeText = 'This attestation applies solely to services and partner relationships declared herein and does not extend to undeclared or future services, based on supervisory awareness as of the record date and subject to the limitations described herein.';
    const scopeLines = this.pdf.splitTextToSize(scopeText, CFG.cw);
    for (const l of scopeLines) { this.check(CFG.lh); this.pdf.text(l, CFG.margin, this.y); this.y += CFG.lh; }
    this.pdf.setFont('helvetica', 'normal');
    this.y += 0.2;

    const att = s2.attestation;
    const aw2 = [1.5, CFG.cw - 1.5];
    this.tableRow(['Signature:', `/s/ ${att.supervisoryOwnerName}`], aw2, { bold: [true, false] });
    this.tableRow(['Printed Name:', att.supervisoryOwnerName], aw2, { bold: [true, false] });
    this.tableRow(['Title:', att.supervisoryOwnerRole], aw2, { bold: [true, false] });
    this.tableRow(['Attestation Date:', fmtDate(att.attestationDate)], aw2, { bold: [true, false] });
  }

  // =========================================================================
  // SECTION 3: SAR
  // =========================================================================
  private section3() {
    const s3 = this.rec.section3;

    this.newPage();
    this.secTitle('SECTION 3');
    this.pdf.setFontSize(CFG.fs.secTitle);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('SUPERVISORY ACTION REGISTER', CFG.margin, this.y);
    this.y += 0.22;
    this.pdf.text('(SAR)', CFG.margin, this.y);
    this.y += 0.25;
    this.italicPara('What was done \u2014 append-only log');
    this.y += 0.2;

    // 3.1 Purpose
    this.subHeading('3.1 PURPOSE');
    this.para('This section documents the specific actions taken in response to ESCALATED supervisory domains. It provides drill-down evidence that supervisory awareness was translated into operational decisions.');
    this.y += 0.1;
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.setFontSize(CFG.fs.body);
    const examinerText = 'When an examiner, sponsor bank, or investor asks "Show me what you did about this," this section provides the answer.';
    const eLines = this.pdf.splitTextToSize(examinerText, CFG.cw);
    for (const l of eLines) { this.check(CFG.lh); this.pdf.text(l, CFG.margin, this.y); this.y += CFG.lh; }
    this.pdf.setFont('helvetica', 'normal');
    this.y += 0.1;
    this.italicPara('Examiners do not require remediation \u2014 they require judgment. Documenting "No Action \u2014 Reviewed" is a valid supervisory response where posture was evaluated and no change was warranted.');
    this.y += 0.1;

    const isW = CFG.cw / 2;
    this.tableRow(['This Section IS', 'This Section IS NOT'], [isW, isW], { headerRow: true, bold: [true, true] });
    this.tableRow(['Evidence of supervisory judgment on escalated domains', 'A task management or workflow system'], [isW, isW]);
    this.tableRow(['A map from supervisory awareness to operational response', 'A compliance checklist or audit trail'], [isW, isW]);
    this.tableRow(['Pointers to supporting documentation', 'A replacement for internal controls testing'], [isW, isW]);
    this.tableRow(['Append-only once entries are created', 'A risk rating or compliance certification'], [isW, isW]);

    // Per-domain sections
    for (let i = 0; i < s3.domainSections.length; i++) {
      const ds = s3.domainSections[i];
      this.y += 0.2;
      this.subHeading(`3.${i + 2} ${ds.displayLabel.toUpperCase()}`);

      const sw = [1.5, CFG.cw - 1.5];
      this.tableRow(['Status:', ds.status], sw, { bold: [true, true] });
      this.y += 0.2;
      this.pdf.setFontSize(CFG.fs.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Supervisory Rationale:', CFG.margin, this.y);
      this.y += 0.2;
      for (const r of ds.rationale) this.bullet(r);

      // Impacted Services
      if (ds.impactedServices.length > 0) {
        this.y += 0.25;
        this.pdf.setFontSize(CFG.fs.body);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text('Impacted Services', CFG.margin, this.y);
        this.y += 0.2;
        const isw = [2.8, 2.2, 2.0];
        this.tableRow(['Service', 'Operational Scale', 'Applicability'], isw, { headerRow: true, bold: [true, true, true] });
        for (const svc of ds.impactedServices) {
          this.tableRow([svc.service, svc.operationalScale, svc.applicability], isw);
        }
      }

      // Impacted Partners
      if (ds.impactedPartners && ds.impactedPartners.length > 0) {
        this.y += 0.25;
        this.pdf.setFontSize(CFG.fs.body);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text('Impacted Partners', CFG.margin, this.y);
        this.y += 0.2;
        const ipw = [2.2, 2.5, 2.3];
        this.tableRow(['Partner Bank', 'Services Enabled', 'Enforcement Flag'], ipw, { headerRow: true, bold: [true, true, true] });
        for (const p of ds.impactedPartners) {
          this.tableRow([p.bankName, p.servicesEnabled, p.enforcementFlag], ipw);
        }
      }

      // Actions Taken (hidden if empty)
      if (ds.actions.length > 0) {
        this.y += 0.25;
        this.pdf.setFontSize(CFG.fs.body);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text('Actions Taken', CFG.margin, this.y);
        this.y += 0.2;
        const atw = [0.9, 1.0, 4.0, 1.1];
        this.tableRow(['Date', 'Action Type', 'Description', 'Evidence Ref'], atw, { headerRow: true, bold: [true, true, true, true] });
        for (const a of ds.actions) {
          this.tableRow([a.date, a.actionType, a.description, a.evidenceRef], atw);
        }
      }

      // Reasonableness Statement
      this.y += 0.25;
      this.pdf.setFontSize(CFG.fs.body);
      this.pdf.setFont('helvetica', 'bold');
      this.pdf.text('Reasonableness Statement', CFG.margin, this.y);
      this.y += 0.2;
      this.italicPara(ds.reasonablenessStatement);
    }

    // Evidence Index
    this.y += 0.25;
    const eiNum = s3.domainSections.length + 2;
    this.subHeading(`3.${eiNum} EVIDENCE INDEX`);
    this.para('Central index of supporting documentation. Enables rapid retrieval if an examiner requests drill-down evidence.');
    this.y += 0.05;
    this.italicPara('Evidence references identify the existence, custodian, and location of supporting materials. Supporting materials are maintained in the Company\'s own systems of record and are not required to be uploaded to this system.');
    this.y += 0.05;
    this.italicPara('Nothing in this record requires centralization of privileged or confidential materials.');
    this.y += 0.1;

    const filledEvidence = s3.evidenceIndex.filter((ev: any) => ev.description);
    if (filledEvidence.length > 0) {
      const eiw = [0.8, 2.5, 0.9, 2.8];
      this.tableRow(['Ref', 'Document Description', 'Date', 'Location / Custodian'], eiw, { headerRow: true, bold: [true, true, true, true] });
      for (const ev of filledEvidence) {
        this.tableRow([ev.ref, ev.description, ev.date, ev.locationCustodian], eiw);
      }
    }

    // Register Integrity
    this.y += 0.25;
    const riNum = eiNum + 1;
    this.subHeading(`3.${riNum} REGISTER INTEGRITY`);
    const ri = s3.registerIntegrity;
    const riw = [1.8, CFG.cw - 1.8];
    this.tableRow(['Register Created:', fmtDate(ri.registerCreated)], riw, { bold: [true, false] });
    this.tableRow(['Last Entry Added:', fmtDate(ri.lastEntryAdded)], riw, { bold: [true, false] });
    this.tableRow(['Register Owner:', ri.registerOwner], riw, { bold: [true, false] });
    this.y += 0.2;
    this.italicPara('This section is append-only. New entries may be added as supervisory actions are taken, but existing entries should not be modified or deleted.');
    this.y += 0.1;
    this.italicPara('Entries are recorded contemporaneously or as soon as practicable following the supervisory action.');

    // Acknowledgment
    this.y += 0.25;
    const akNum = riNum + 1;
    this.subHeading(`3.${akNum} ACKNOWLEDGMENT`);
    this.para('I acknowledge that the actions documented in this section reflect supervisory decisions made in response to ESCALATED domains. This provides evidence of judgment exercised, not certification of compliance or control effectiveness.');
    this.y += 0.15;
    const akw = [1.5, CFG.cw - 1.5];
    const ack = s3.acknowledgment;
    this.tableRow(['Signature:', `/s/ ${ack.supervisoryOwnerName}`], akw, { bold: [true, false] });
    this.tableRow(['Printed Name:', ack.supervisoryOwnerName], akw, { bold: [true, false] });
    this.tableRow(['Title:', ack.supervisoryOwnerRole], akw, { bold: [true, false] });
    this.tableRow(['Date:', fmtDate(ack.date)], akw, { bold: [true, false] });
  }

  // =========================================================================
  // BACK MATTER
  // =========================================================================
  private backMatter() {
    this.newPage();
    this.secTitle('HOW THIS INTEGRATES WITH ENTERPRISE RISK MANAGEMENT');
    this.para('This Digital Regulatory Supervision Record operates alongside \u2014 and does not replace \u2014 the Company\'s enterprise risk assessment, control testing, and issue management frameworks.');
    this.y += 0.15;
    const ew = [2.0, 2.5, 2.5];
    this.tableRow(['DRSR Component', 'Purpose in This Record', 'Where It Integrates in the Risk Stack'], ew, { headerRow: true, bold: [true, true, true] });
    this.tableRow(['Regulatory Awareness Record (RAR)', 'Supervisory signals and developments known as of the record date', 'Enterprise Risk Assessment inputs; Emerging Risk Identification'], ew);
    this.tableRow(['Supervisory Applicability & Attestation (SAA)', 'How supervisory expectations apply to the Company', 'Risk appetite interpretation; Regulatory risk ownership'], ew);
    this.tableRow(['Supervisory Action Register (SAR)', 'Actions and decisions resulting from supervisory awareness', 'Issue management; Management action tracking; Board reporting'], ew);

    // Record Integrity & Limitations
    this.newPage();
    this.secTitle('RECORD INTEGRITY & LIMITATIONS');
    const riw = [1.8, CFG.cw - 1.8];
    this.tableRow(['Record ID:', this.rec.recordId], riw, { bold: [true, false] });
    this.tableRow(['Date Generated:', fmtDate(this.rec.generatedAt)], riw, { bold: [true, false] });
    this.tableRow(['Methodology:', 'Supervisory signal analysis based on publicly observable regulatory and enforcement sources; point-in-time record'], riw, { bold: [true, false] });
    this.tableRow(['Format:', 'Section 1 (RAR): Immutable | Section 2 (SAA): Attested | Section 3 (SAR): Append-only'], riw, { bold: [true, false] });

    this.y += 0.25;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('Limitations', CFG.margin, this.y);
    this.y += 0.2;
    this.bullet('Relies solely on publicly available regulatory and enforcement sources');
    this.bullet(`Reflects supervisory awareness as of stated dates only`);
    this.bullet('Does not assess compliance or legal sufficiency');
    this.bullet('Does not replace advice of internal or external counsel');
    this.bullet('Does not certify controls, policies, or operational outcomes');

    this.y += 0.2;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('POINT-IN-TIME DESIGN', CFG.margin, this.y);
    this.y += 0.2;
    this.pdf.setFont('helvetica', 'bolditalic');
    const pitText = 'This record proves what was known and decided at the time\u2014not reconstructed after the fact. Future regulatory developments, operational changes, or inconsistent future use do not negate the supervisory awareness documented herein.';
    const pitLines = this.pdf.splitTextToSize(pitText, CFG.cw);
    for (const l of pitLines) { this.check(CFG.lh); this.pdf.text(l, CFG.margin, this.y); this.y += CFG.lh; }
    this.pdf.setFont('helvetica', 'normal');

    this.y += 0.2;
    this.italicPara('Where any content in this record was initially generated or drafted with automated assistance, supervisory review and judgment were exercised prior to attestation. Supervisory ownership and decision-making authority remain solely with the designated supervisory owner.', 0, CFG.fs.small);

    this.y += 0.4;
    this.pdf.setFontSize(CFG.fs.heading);
    this.pdf.setFont('helvetica', 'bold');
    this.pdf.text('END OF RECORD', CFG.pw / 2, this.y, { align: 'center' });
    this.y += 0.3;
    this.pdf.setFontSize(CFG.fs.body);
    this.pdf.setFont('helvetica', 'normal');
    this.pdf.text(`\u00A9 ${new Date(this.rec.recordDate).getFullYear()} DigitalRegIntel`, CFG.pw / 2, this.y, { align: 'center' });
  }

  // =========================================================================
  // GENERATE
  // =========================================================================
  public generate(): Buffer {
    this.coverPage();
    this.section1();
    this.section2();
    this.section3();
    this.backMatter();
    this.footer();

    const ab = this.pdf.output('arraybuffer');
    return Buffer.from(ab);
  }
}

// ============================================================================
// EXPORT
// ============================================================================

async function loadLogo(): Promise<string | null> {
  try {
    const p = path.join(process.cwd(), 'public', 'images', 'scorecard', 'scorecard-logo.png');
    if (fs.existsSync(p)) {
      return `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
    }
  } catch { /* ignore */ }
  return null;
}

export async function generateDRSRv2PDF(record: DRSRRecord): Promise<Buffer> {
  const logo = await loadLogo();
  return new DRSRV2PDF(record, logo).generate();
}
