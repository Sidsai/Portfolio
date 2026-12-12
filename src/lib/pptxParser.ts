import JSZip from 'jszip';

export interface ParsedSlide {
  slideNumber: number;
  title: string;
  lines: string[];
}

export async function parsePptxFile(file: File): Promise<ParsedSlide[]> {
  try {
    const buffer = await file.arrayBuffer();
    const zip = await JSZip.loadAsync(buffer);

    const slidePaths = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const numA = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] ?? '0', 10);
        const numB = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] ?? '0', 10);
        return numA - numB;
      });

    if (slidePaths.length === 0) return [];

    const parser = new DOMParser();
    const slides: ParsedSlide[] = [];

    for (let i = 0; i < slidePaths.length; i++) {
      const xmlText = await zip.files[slidePaths[i]].async('string');
      const doc = parser.parseFromString(xmlText, 'application/xml');

      // Extract paragraphs (<a:p>) and text runs (<a:t>)
      const paragraphs = Array.from(doc.getElementsByTagName('a:p'));
      const rawLines: string[] = [];

      for (const p of paragraphs) {
        const texts = Array.from(p.getElementsByTagName('a:t'))
          .map((node) => node.textContent ?? '')
          .join('')
          .trim();
        if (texts) rawLines.push(texts);
      }

      const uniqueLines = rawLines.filter((line, idx) => line !== rawLines[idx - 1]);
      const title = uniqueLines[0] ?? `Slide ${i + 1}`;
      const bodyLines = uniqueLines.slice(1);

      slides.push({
        slideNumber: i + 1,
        title,
        lines: bodyLines,
      });
    }

    return slides;
  } catch {
    return [];
  }
}
