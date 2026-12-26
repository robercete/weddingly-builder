interface TravelGuidePdfSection {
  title: string;
  content?: string | null;
}

export async function downloadTravelGuidePdf(
  title: string,
  sections: TravelGuidePdfSection[],
  language: 'en' | 'es',
) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ format: 'a4', unit: 'pt' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 48;
  let y = 58;

  const writeText = (
    text: string,
    fontSize: number,
    fontStyle: 'normal' | 'bold',
    color: [number, number, number],
    spacingAfter: number,
  ) => {
    pdf.setFont('helvetica', fontStyle);
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);

    const normalizedText = text
      .replace(/≈/g, language === 'es' ? 'aprox.' : 'approx.')
      .replace(/−/g, '-');
    const lines = pdf.splitTextToSize(normalizedText, pageWidth - margin * 2);
    const lineSpacing = fontSize * 1.4;
    for (const line of lines) {
      if (y + lineSpacing > pageHeight - margin) {
        pdf.addPage();
        y = margin;
      }

      pdf.text(line, margin, y);
      y += lineSpacing;
    }

    y += spacingAfter;
  };

  pdf.setProperties({
    title,
    subject:
      language === 'es' ? 'Guía de viaje de boda' : 'Wedding travel guide',
  });
  writeText(title, 24, 'bold', [28, 93, 121], 24);

  for (const section of sections) {
    if (y + 40 > pageHeight - margin) {
      pdf.addPage();
      y = margin;
    }

    writeText(section.title, 15, 'bold', [28, 93, 121], 6);
    pdf.setDrawColor(198, 161, 91);
    pdf.line(margin, y - 14, pageWidth - margin, y - 14);

    if (section.content?.trim()) {
      writeText(section.content, 11, 'normal', [55, 65, 81], 18);
    }
  }

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(105, 118, 83);
    pdf.text(
      `${language === 'es' ? 'Página' : 'Page'} ${page} / ${pageCount}`,
      pageWidth - margin,
      pageHeight - 24,
      { align: 'right' },
    );
  }

  const filename =
    title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'travel-guide';
  pdf.save(`${filename}-${language}.pdf`);
}
