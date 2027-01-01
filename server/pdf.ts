import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import type { StructuredReport } from './engines/types.js';

const DEVANAGARI_FONT_PATHS = [
  '/usr/share/fonts/truetype/freefont/FreeSans.ttf',
  '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf',
];

const DEVANAGARI_BOLD_PATHS = [
  '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf',
  '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf',
];

function findFont(candidates: string[]): string | null {
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export async function generateReportPdfBuffer(report: StructuredReport): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: {
        Title: `${report.engineName} — ${report.title}`,
        Author: 'Arsha Vidya AI Wisdom Platform',
        Subject: `Traditional Knowledge Reading Report (${report.depth})`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const regularFont = findFont(DEVANAGARI_FONT_PATHS);
    const boldFont = findFont(DEVANAGARI_BOLD_PATHS);

    if (regularFont) doc.registerFont('Body', regularFont);
    if (boldFont) doc.registerFont('Heading', boldFont);

    const fBody = regularFont ? 'Body' : 'Helvetica';
    const fHead = boldFont ? 'Heading' : 'Helvetica-Bold';

    // Header band
    doc.rect(0, 0, doc.page.width, 92).fill('#0d1229');
    doc
      .fillColor('#e8c86a')
      .font(fHead)
      .fontSize(11)
      .text('ARSHA VIDYA  •  AI WISDOM & TRADITIONAL KNOWLEDGE PLATFORM', 48, 26);
    doc
      .fillColor('#f7f4ec')
      .font(fHead)
      .fontSize(19)
      .text(report.engineName, 48, 44, { width: doc.page.width - 96 });
    doc
      .fillColor('#cbd5e1')
      .font(fBody)
      .fontSize(9.5)
      .text(
        `Engine v${report.engineVersion}  |  Depth: ${report.depth.toUpperCase()}  |  Mode: ${report.aiModeLabel}  |  ${new Date(
          report.generatedAt
        ).toUTCString()}`,
        48,
        70,
        { width: doc.page.width - 96 }
      );

    doc.y = 114;

    const addSection = (num: number, heading: string, content: string | string[]) => {
      if (doc.y > doc.page.height - 110) doc.addPage();
      doc
        .fillColor('#1b1033')
        .font(fHead)
        .fontSize(12)
        .text(`${num}. ${heading}`, { underline: false });
      doc
        .moveTo(48, doc.y + 2)
        .lineTo(doc.page.width - 48, doc.y + 2)
        .lineWidth(0.7)
        .strokeColor('#d4af37')
        .stroke();
      doc.moveDown(0.35);

      doc.fillColor('#1e293b').font(fBody).fontSize(10);
      if (Array.isArray(content)) {
        if (content.length === 0) {
          doc.text('None noted for this reading.', { lineGap: 3 });
        } else {
          for (const item of content) {
            if (doc.y > doc.page.height - 68) doc.addPage();
            doc.text(`• ${item}`, { indent: 8, lineGap: 2.5 });
          }
        }
      } else {
        doc.text(content || 'Not provided.', { lineGap: 3 });
      }
      doc.moveDown(0.75);
    };

    const s = report.sections;
    addSection(1, 'User Input Summary', s.userInputSummary);
    addSection(2, 'Image or Data Analysis', s.imageOrDataAnalysis);
    addSection(3, 'Traditional Interpretation', s.traditionalInterpretation);
    addSection(4, 'Positive Indicators', s.positiveIndicators);
    addSection(5, 'Areas Requiring Attention', s.areasRequiringAttention);
    addSection(6, 'Career and Personal Life Themes', s.careerAndPersonalLifeThemes);
    addSection(7, 'Relationship Themes', s.relationshipThemes);
    addSection(8, 'Future-Oriented Traditional Reading', s.futureOrientedTraditionalReading);
    addSection(9, 'Limitations and Uncertainty', s.limitationsAndUncertainty);

    // Section 10: Reference Sources with URLs
    if (doc.y > doc.page.height - 120) doc.addPage();
    doc.fillColor('#1b1033').font(fHead).fontSize(12).text('10. Reference Sources');
    doc
      .moveTo(48, doc.y + 2)
      .lineTo(doc.page.width - 48, doc.y + 2)
      .lineWidth(0.7)
      .strokeColor('#d4af37')
      .stroke();
    doc.moveDown(0.35);

    for (const ref of s.referenceSources) {
      if (doc.y > doc.page.height - 72) doc.addPage();
      doc
        .fillColor('#0f172a')
        .font(fHead)
        .fontSize(9.5)
        .text(`${ref.title} — ${ref.author} (${ref.publication})`);
      doc
        .fillColor('#334155')
        .font(fBody)
        .fontSize(8.5)
        .text(`Tradition: ${ref.tradition}  |  Status: ${ref.verificationStatus}`);
      if (ref.url) {
        doc.fillColor('#1d4ed8').font(fBody).fontSize(8.5).text(ref.url, { link: ref.url });
      }
      doc.moveDown(0.35);
    }

    doc.end();
  });
}
