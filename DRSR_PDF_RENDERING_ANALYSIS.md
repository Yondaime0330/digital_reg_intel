# DRSR PDF Rendering — Complete Analysis

## Executive Summary

The DRSR PDF rendering is **critical** for the product — it's the immutable, sealed artifact that proves regulatory supervision. Unlike the current scorecard PDF (client-side HTML→Canvas), DRSR requires **server-side generation** with strict formatting, headers/footers, and professional typography.

---

## 1. Spec Requirements (Section 5)

### 1.1 General Requirements

| Requirement | Specification |
|------------|--------------|
| **Format** | PDF only |
| **Page size** | US Letter (8.5" x 11") |
| **Margins** | 1" all sides |
| **Font** | Professional serif, 11pt body |
| **Headers** | Every page: `[Company Name] DRSR-2025-00001` |
| **Footers** | Every page: `Page X of Y | Generated: 2025-01-15 | Logic v1.0.0` |

### 1.2 Required Sections (from Baseline Template)

Based on spec structure, the PDF must include:

1. **Cover Page**
   - Company name
   - Record ID (DRSR-2025-00001)
   - Record date
   - Generated date
   - Logic version

2. **Important Notice** (Disclaimer)
   - Does not provide legal advice
   - Does not constitute compliance certification
   - Does not replace internal compliance functions

3. **Exposure Profile**
   - Table format
   - Domains with indicators (standard/elevated)
   - Primary drivers per domain
   - Footnote: "*Exposure indicators reflect..."

4. **Timeline** (Chronological Awareness Log)
   - Sorted by date
   - Event title, jurisdiction, status
   - Source URL
   - [NEW] markers for quarterly updates

5. **Calendar** (12-Month Forward View)
   - Month-by-month format
   - Date, event, domain
   - Action window
   - Triggered entries (quarterly)

6. **Pattern Synthesis**
   - Cross-jurisdictional patterns (2-3 paragraphs)
   - Supervisory assessment
   - Observational only (no prescriptive language)

7. **Appendix B: Intake Responses**
   - All 20 intake questions
   - Responses as submitted
   - Immutable snapshot

---

## 2. Current Implementation vs. DRSR Requirements

### 2.1 Current Approach (Scorecard)

**Location:** `src/components/scorecard/report.tsx`

**Method:**
- ✅ Client-side generation
- ✅ Uses `jsPDF` + `html2canvas`
- ✅ HTML → Canvas → PDF
- ✅ A4 page size (not US Letter)
- ✅ No consistent headers/footers
- ✅ No professional serif font requirement

**Code Pattern:**
```typescript
const canvas = await html2canvas(reportElement, { scale: 2 });
const pdf = new jsPDF('p', 'mm', 'a4'); // ❌ Wrong page size
pdf.addImage(canvas, 'PNG', 0, 0, width, height);
pdf.save(fileName);
```

### 2.2 DRSR Requirements

**Method:**
- ❌ **Server-side generation** (immutability + sealing)
- ✅ Can use jsPDF (but server-side)
- ❌ Cannot use html2canvas (no DOM on server)
- ✅ US Letter page size (8.5" x 11")
- ✅ Headers/footers on every page
- ✅ Professional serif font (11pt)

**Key Differences:**

| Aspect | Scorecard (Current) | DRSR (Required) |
|--------|-------------------|------------------|
| **Location** | Client-side | Server-side |
| **Method** | HTML → Canvas → PDF | Direct PDF generation |
| **Page Size** | A4 | US Letter |
| **Headers/Footers** | Optional | Required (every page) |
| **Font** | System default | Professional serif, 11pt |
| **Storage** | Download only | Store + signed URL |
| **Immutability** | Regenerated | Sealed with hash |

---

## 3. Implementation Options

### Option 1: jsPDF (Server-Side) ⭐ **RECOMMENDED**

**Pros:**
- ✅ Already in dependencies (`jspdf@3.0.1`)
- ✅ Works server-side (Node.js)
- ✅ Good control over layout
- ✅ Supports headers/footers
- ✅ Can add custom fonts

**Cons:**
- ⚠️ Manual layout (no HTML/CSS)
- ⚠️ Text wrapping requires calculation
- ⚠️ Table generation is manual
- ⚠️ Limited typography control

**Implementation:**
```typescript
import { jsPDF } from 'jspdf';

function generateDRSRPDF(drsr: DRSRRecord): Buffer {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: 'letter' // 8.5" x 11"
  });
  
  // Set margins (1" = 72 points)
  const margin = 1;
  const pageWidth = 8.5;
  const pageHeight = 11;
  const contentWidth = pageWidth - (2 * margin);
  
  // Add header to every page
  pdf.setFont('helvetica', 'normal', 10);
  pdf.text(`${drsr.company_name}`, margin, 0.75);
  pdf.text(`${drsr.record_id_display}`, pageWidth - margin, 0.75, { align: 'right' });
  
  // Add footer to every page
  const addFooter = (pageNum: number, totalPages: number) => {
    const footerY = pageHeight - 0.5;
    pdf.setFont('helvetica', 'normal', 9);
    pdf.text(
      `Page ${pageNum} of ${totalPages} | Generated: ${formatDate(drsr.generated_at)} | Logic ${drsr.logic_version}`,
      pageWidth / 2,
      footerY,
      { align: 'center' }
    );
  };
  
  // Generate sections...
  // (See detailed implementation below)
  
  return pdf.output('arraybuffer');
}
```

### Option 2: PDFKit

**Pros:**
- ✅ More control over typography
- ✅ Better text layout
- ✅ Stream-based (memory efficient)
- ✅ Good for complex layouts

**Cons:**
- ❌ Not in dependencies (need to add)
- ❌ More verbose API
- ❌ Steeper learning curve

### Option 3: Puppeteer (HTML → PDF)

**Pros:**
- ✅ Can use HTML/CSS (easier styling)
- ✅ Professional output
- ✅ Good for complex layouts

**Cons:**
- ❌ Requires headless Chrome (heavy)
- ❌ Slower generation
- ❌ More infrastructure (Docker/Chrome)
- ❌ Overkill for structured documents

### Option 4: React-PDF / @react-pdf/renderer

**Pros:**
- ✅ React component approach
- ✅ Good typography control
- ✅ Server-side rendering

**Cons:**
- ❌ Not in dependencies
- ❌ Different paradigm (React components)
- ❌ Learning curve

---

## 4. Recommended Implementation: jsPDF Server-Side

### 4.1 Architecture

```
┌─────────────────────────────────────────────────────────┐
│ Record Generation Flow (Section 4.1)                    │
└─────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│ 1-6. Logic Passes (Applicability, Scope, Timeline...)  │
│     Output: drsr_record with all data                  │
│     - Compute record_hash (from data, not PDF)         │
│     - Mark record as complete                          │
└─────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│ 7. SEAL RECORD                                          │
│    - Record is now immutable                            │
│    - Hash stored in drsr_record.record_hash            │
│    - PDF generated on-demand when user downloads        │
└─────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│ User Clicks "Download PDF" Button                       │
│    GET /api/drsr/[id]/download-pdf                      │
│    - Load drsr_record                                   │
│    - Generate PDF using jsPDF (on-demand)              │
│    - Return PDF as download response                    │
└─────────────────────────────────────────────────────────┘
```

### 4.2 API Route Structure

```typescript
// src/app/api/drsr/[id]/download-pdf/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';
import { generateDRSRPDF } from '@/lib/drsr/pdf-generator';
import crypto from 'crypto';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToMongoDB();
    
    const drsr = await DRSR.findById(params.id);
    if (!drsr) {
      return NextResponse.json({ error: 'DRSR not found' }, { status: 404 });
    }
    
    // Generate PDF on-demand
    const pdfBuffer = await generateDRSRPDF(drsr);
    
    // Compute hash for record integrity (store in DB if not already set)
    const hash = crypto.createHash('sha256').update(pdfBuffer).digest('hex');
    
    // Update record hash if not already set (immutability seal)
    if (!drsr.record_hash) {
      drsr.record_hash = hash;
      await drsr.save();
    }
    
    // Return PDF as download
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${drsr.record_id_display}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
    
  } catch (error: any) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { error: error.message || 'PDF generation failed' },
      { status: 500 }
    );
  }
}
```

### 4.3 PDF Generator Implementation

```typescript
// src/lib/drsr/pdf-generator.ts

import { jsPDF } from 'jspdf';
import { IDRSR } from '@/models/DRSR';

interface PDFConfig {
  margin: number; // inches
  pageWidth: number; // inches (8.5)
  pageHeight: number; // inches (11)
  contentWidth: number;
  fontSize: number; // 11pt = 0.153 inches
  lineHeight: number;
  fontFamily: string;
}

const config: PDFConfig = {
  margin: 1,
  pageWidth: 8.5,
  pageHeight: 11,
  contentWidth: 6.5, // 8.5 - 2 margins
  fontSize: 11,
  lineHeight: 1.2,
  fontFamily: 'helvetica' // jsPDF default (serif requires custom font)
};

export async function generateDRSRPDF(drsr: IDRSR): Promise<Buffer> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'in',
    format: 'letter'
  });
  
  let currentY = config.margin;
  let pageNum = 1;
  const totalPages = estimatePages(drsr); // Calculate based on content
  
  // Helper: Add new page with header/footer
  const addPage = () => {
    pdf.addPage();
    pageNum++;
    currentY = config.margin;
    addHeader(pdf, drsr, pageNum);
  };
  
  // Helper: Check if need new page
  const checkPageBreak = (requiredHeight: number) => {
    if (currentY + requiredHeight > config.pageHeight - config.margin) {
      addFooter(pdf, pageNum, totalPages);
      addPage();
    }
  };
  
  // Cover Page
  addCoverPage(pdf, drsr);
  addFooter(pdf, pageNum, totalPages);
  addPage();
  
  // Important Notice
  addImportantNotice(pdf, drsr, currentY);
  currentY += 1.5;
  checkPageBreak(0.5);
  addPage();
  
  // Exposure Profile
  addExposureProfile(pdf, drsr, currentY);
  currentY += calculateTableHeight(drsr.exposure_profile);
  checkPageBreak(0.5);
  addPage();
  
  // Timeline
  addTimeline(pdf, drsr, currentY);
  // ... continue for all sections
  
  // Final footer
  addFooter(pdf, pageNum, totalPages);
  
  return Buffer.from(pdf.output('arraybuffer'));
}

function addHeader(pdf: jsPDF, drsr: IDRSR, pageNum: number) {
  pdf.setFontSize(10);
  pdf.text(drsr.company_name, config.margin, 0.75);
  pdf.text(
    drsr.record_id_display,
    config.pageWidth - config.margin,
    0.75,
    { align: 'right' }
  );
}

function addFooter(pdf: jsPDF, pageNum: number, totalPages: number) {
  const footerY = config.pageHeight - 0.5;
  pdf.setFontSize(9);
  pdf.text(
    `Page ${pageNum} of ${totalPages} | Generated: ${formatDate(new Date())} | Logic v1.0.0`,
    config.pageWidth / 2,
    footerY,
    { align: 'center' }
  );
}

function addCoverPage(pdf: jsPDF, drsr: IDRSR) {
  // Center content
  const centerX = config.pageWidth / 2;
  let y = 3; // Start 3" from top
  
  pdf.setFontSize(24);
  pdf.text('Digital Regulatory', centerX, y, { align: 'center' });
  y += 0.3;
  pdf.text('Supervision Record', centerX, y, { align: 'center' });
  
  y += 0.8;
  pdf.setFontSize(14);
  pdf.text(drsr.company_name, centerX, y, { align: 'center' });
  
  y += 0.5;
  pdf.setFontSize(12);
  pdf.text(`Record ID: ${drsr.record_id_display}`, centerX, y, { align: 'center' });
  
  y += 0.3;
  pdf.text(`Record Date: ${formatDate(drsr.record_date)}`, centerX, y, { align: 'center' });
  
  y += 0.3;
  pdf.text(`Generated: ${formatDate(drsr.generated_at)}`, centerX, y, { align: 'center' });
}

function addExposureProfile(pdf: jsPDF, drsr: IDRSR, startY: number) {
  let y = startY;
  
  // Section title
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Exposure Profile', config.margin, y);
  y += 0.3;
  
  // Table headers
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Domain', config.margin, y);
  pdf.text('Indicator', config.margin + 2, y);
  pdf.text('Primary Drivers', config.margin + 3.5, y);
  y += 0.2;
  
  // Draw line
  pdf.setLineWidth(0.01);
  pdf.line(config.margin, y, config.pageWidth - config.margin, y);
  y += 0.15;
  
  // Table rows
  pdf.setFont('helvetica', 'normal');
  for (const [domain, profile] of Object.entries(drsr.exposure_profile)) {
    checkPageBreak(0.3);
    
    pdf.setFontSize(10);
    pdf.text(domain, config.margin, y);
    pdf.text(profile.indicator, config.margin + 2, y);
    
    // Wrap drivers text
    const drivers = profile.primary_drivers.join(', ');
    const driversLines = pdf.splitTextToSize(drivers, 3); // 3" width
    pdf.text(driversLines, config.margin + 3.5, y);
    
    y += driversLines.length * 0.15 + 0.1;
  }
  
  // Footnote
  y += 0.2;
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'italic');
  pdf.text(
    '*Exposure indicators reflect the intersection of declared operating characteristics and observed regulatory activity.',
    config.margin,
    y,
    { maxWidth: config.contentWidth }
  );
}

function addTimeline(pdf: jsPDF, drsr: IDRSR, startY: number) {
  let y = startY;
  
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Regulatory Awareness Timeline', config.margin, y);
  y += 0.3;
  
  pdf.setFontSize(config.fontSize);
  pdf.setFont('helvetica', 'normal');
  
  for (const entry of drsr.timeline_entries) {
    checkPageBreak(0.4);
    
    // Date
    pdf.setFont('helvetica', 'bold');
    pdf.text(formatDate(entry.date), config.margin, y);
    
    // Event title
    pdf.setFont('helvetica', 'normal');
    const titleLines = pdf.splitTextToSize(entry.event, config.contentWidth - 0.5);
    pdf.text(titleLines, config.margin + 0.5, y);
    y += titleLines.length * 0.15;
    
    // Jurisdiction and status
    pdf.setFontSize(9);
    pdf.text(`${entry.jurisdiction} | ${entry.status}`, config.margin + 0.5, y);
    y += 0.2;
    
    // Source URL (small, blue if supported)
    pdf.setFontSize(8);
    pdf.setTextColor(0, 0, 255);
    pdf.text(entry.source, config.margin + 0.5, y, { maxWidth: config.contentWidth - 0.5 });
    pdf.setTextColor(0, 0, 0);
    y += 0.25;
  }
}

// ... Additional section functions (Calendar, Pattern Synthesis, Appendix B)
```

### 4.4 Font Considerations

**Issue:** jsPDF default fonts are sans-serif (helvetica, times). Spec requires "professional serif."

**Solutions:**

1. **Use Times (built-in):**
   ```typescript
   pdf.setFont('times', 'normal');
   ```
   - ✅ No additional setup
   - ✅ Professional appearance
   - ⚠️ Limited weight options

2. **Add Custom Serif Font:**
   - Download serif font (e.g., Merriweather, Lora)
   - Convert to base64
   - Add to jsPDF
   - More control, but more setup

**Recommendation:** Start with Times, upgrade to custom font if needed.

---

## 5. Download Strategy

### 5.1 On-Demand Generation

**Approach:** Generate PDF when user clicks download button, return as direct download.

**Benefits:**
- ✅ No storage costs
- ✅ No storage infrastructure needed
- ✅ Always up-to-date (regenerated from current data)
- ✅ Simpler architecture
- ✅ No URL management

**Considerations:**
- ⚠️ Generation time (typically 2-5 seconds)
- ⚠️ Server CPU usage on each download
- ⚠️ Cannot pre-generate (but that's fine for immutable records)

### 5.2 Implementation

**Client-Side (Download Button):**
```typescript
// In DRSRView component
const handleDownloadPDF = async () => {
  try {
    const response = await fetch(`/api/drsr/${drsrId}/download-pdf`);
    
    if (!response.ok) {
      throw new Error('Failed to generate PDF');
    }
    
    // Get PDF blob
    const blob = await response.blob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${drsr.record_id_display}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('PDF downloaded successfully');
  } catch (error) {
    console.error('Download error:', error);
    toast.error('Failed to download PDF');
  }
};
```

**Server-Side (API Route):**
- Returns PDF buffer directly as download
- Sets proper headers for file download
- Computes hash for record integrity (stores in DB)

---

## 6. Hash Computation & Immutability

### 6.1 Hash Calculation

```typescript
import crypto from 'crypto';

function computeRecordHash(pdfBuffer: Buffer, logicVersion: string): string {
  // Hash PDF content + logic version for auditability
  const combined = Buffer.concat([
    pdfBuffer,
    Buffer.from(logicVersion, 'utf-8')
  ]);
  
  return crypto.createHash('sha256').update(combined).digest('hex');
}
```

### 6.2 Immutability Enforcement

```typescript
// In DRSR model - prevent modifications after record is sealed
DRSRSchema.pre('save', function(next) {
  // If record_hash exists, record is sealed and immutable
  if (this.isModified() && this.record_hash && !this.isNew) {
    // Allow only updating record_hash if it wasn't set before
    const allowedFields = ['record_hash'];
    const modifiedFields = Object.keys(this.getChanges());
    const hasOnlyAllowedChanges = modifiedFields.every(field => 
      allowedFields.includes(field) || !this.record_hash
    );
    
    if (!hasOnlyAllowedChanges) {
      return next(new Error('Record is immutable after sealing'));
    }
  }
  next();
});
```

---

## 7. Implementation Checklist

### Phase 1: Core PDF Generation
- [ ] Create `src/lib/drsr/pdf-generator.ts`
- [ ] Implement jsPDF setup (US Letter, margins)
- [ ] Add header/footer functions
- [ ] Implement cover page
- [ ] Implement Important Notice section
- [ ] Test basic PDF generation

### Phase 2: Content Sections
- [ ] Implement Exposure Profile table
- [ ] Implement Timeline section
- [ ] Implement Calendar section
- [ ] Implement Pattern Synthesis
- [ ] Implement Appendix B (intake responses)

### Phase 3: API & Download
- [ ] Create `/api/drsr/[id]/download-pdf` route
- [ ] Return PDF as download response
- [ ] Add download button to DRSRView component
- [ ] Add hash computation (store in DB on record creation)
- [ ] Handle loading states during PDF generation

### Phase 4: Typography & Polish
- [ ] Add professional serif font (Times or custom)
- [ ] Fine-tune spacing and layout
- [ ] Test page breaks
- [ ] Verify all sections render correctly
- [ ] Test with long content (many events)

### Phase 5: Quarterly Updates
- [ ] Handle [NEW] markers in timeline
- [ ] Handle triggered calendar entries
- [ ] Profile continuity section
- [ ] Version history

---

## 8. Challenges & Solutions

### Challenge 1: Text Wrapping
**Problem:** Long text needs to wrap within content width.

**Solution:** Use `pdf.splitTextToSize(text, maxWidth)`

### Challenge 2: Page Breaks
**Problem:** Sections shouldn't break awkwardly.

**Solution:** Track `currentY`, check `pageHeight - margin` before adding content.

### Challenge 3: Table Generation
**Problem:** jsPDF doesn't have built-in tables.

**Solution:** Manual positioning with `pdf.text()` and `pdf.line()`.

### Challenge 4: Multi-page Headers/Footers
**Problem:** Headers/footers on every page.

**Solution:** Use `pdf.addPage()` hook or manual tracking.

### Challenge 5: Font Loading
**Problem:** Custom serif fonts require base64 encoding.

**Solution:** Start with Times, add custom font later if needed.

---

## 9. Testing Strategy

### Unit Tests
- Test each section generator independently
- Test page break logic
- Test text wrapping
- Test hash computation

### Integration Tests
- Test full PDF generation flow
- Test with various data sizes (few events vs. many events)
- Test quarterly update PDF
- Verify PDF structure (sections, headers, footers)

### Visual Tests
- Manually review PDF output
- Compare against Baseline Template
- Check typography and spacing
- Verify professional appearance

---

## 10. Performance Considerations

### Generation Time
- **Target:** < 5 seconds for baseline DRSR
- **Optimization:** 
  - Cache font loading
  - Optimize table rendering
  - Pre-compute text wrapping where possible

### PDF Size
- **Typical Size:** 500KB - 2MB
- **Download Time:** ~1-3 seconds on good connection
- **User Experience:** Show loading spinner during generation

### Caching
- No storage needed (on-demand generation)
- Browser will cache downloaded file
- Consider client-side caching if user downloads multiple times

---

## 11. Next Steps

1. **Immediate:** Create basic PDF generator with cover page + one section
2. **Short-term:** Implement all sections
3. **Medium-term:** Integrate into record generation flow
4. **Long-term:** Add custom fonts, optimize performance

---

## 12. Dependencies

**Already Installed:**
- ✅ `jspdf@3.0.1`

**No Additional Dependencies Needed:**
- ✅ No storage SDKs required
- ✅ No file system libraries needed
- ✅ Simple on-demand generation

**Optional:**
- Custom serif font files (if not using Times)

---

**Status:** Ready for implementation  
**Priority:** HIGH (Phase 2 - Core Product)  
**Estimated Effort:** 2-3 weeks for full implementation

