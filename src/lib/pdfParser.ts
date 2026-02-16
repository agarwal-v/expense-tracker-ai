import { ParsedTransaction, PdfImportResult } from "@/types";
import { categorizeTransaction } from "./categorizer";
import { detectCardName } from "./cardDetector";

async function extractTextFromPdf(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    pages.push(text);
  }

  return pages.join("\n");
}

const MONTH_NAMES: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04",
  may: "05", jun: "06", jul: "07", aug: "08",
  sep: "09", oct: "10", nov: "11", dec: "12",
};

function parseDate(dateStr: string): string | null {
  // MM/DD/YYYY or MM/DD/YY
  let match = dateStr.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (match) {
    const month = match[1].padStart(2, "0");
    const day = match[2].padStart(2, "0");
    let year = match[3];
    if (year.length === 2) {
      year = (parseInt(year) > 50 ? "19" : "20") + year;
    }
    return `${year}-${month}-${day}`;
  }

  // MM/DD (no year - assume current or previous year)
  match = dateStr.match(/^(\d{1,2})[/-](\d{1,2})$/);
  if (match) {
    const month = match[1].padStart(2, "0");
    const day = match[2].padStart(2, "0");
    const now = new Date();
    let year = now.getFullYear();
    // If the month is ahead of the current month, it's likely from the previous year
    if (parseInt(month) > now.getMonth() + 1) {
      year -= 1;
    }
    return `${year}-${month}-${day}`;
  }

  // Month DD, YYYY
  match = dateStr.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),?\s*(\d{4})?$/i
  );
  if (match) {
    const month = MONTH_NAMES[match[1].slice(0, 3).toLowerCase()];
    const day = match[2].padStart(2, "0");
    let year = match[3] || "";
    if (!year) {
      const now = new Date();
      const y = now.getFullYear();
      year = parseInt(month) > now.getMonth() + 1 ? String(y - 1) : String(y);
    }
    return `${year}-${month}-${day}`;
  }

  return null;
}

function parseTransactionLines(text: string): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = [];

  // Log extracted text for debugging
  console.log("=== Extracted PDF text (first 2000 chars) ===");
  console.log(text.substring(0, 2000));
  console.log("=== End of extracted text ===");

  // Strategy 1: Scan for patterns like "date description $amount" or "date description amount"
  // across the whole text using multiple regex patterns

  const patterns = [
    // MM/DD/YYYY or MM/DD/YY ... description ... $amount or amount
    /(\d{1,2}\/\d{1,2}\/\d{2,4})\s+([\w\s&'.,#*-]+?)\s+[-]?\$?([\d,]+\.\d{2})/g,
    // MM/DD ... description ... $amount (no year)
    /(\d{1,2}\/\d{1,2})\s+([\w\s&'.,#*-]+?)\s+[-]?\$?([\d,]+\.\d{2})/g,
    // MM-DD-YYYY ... description ... amount
    /(\d{1,2}-\d{1,2}-\d{2,4})\s+([\w\s&'.,#*-]+?)\s+[-]?\$?([\d,]+\.\d{2})/g,
    // Month DD, YYYY or Month DD ... description ... amount
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s*\d{0,4})\s+([\w\s&'.,#*-]+?)\s+[-]?\$?([\d,]+\.\d{2})/gi,
  ];

  const seen = new Set<string>();

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const date = parseDate(match[1].trim());
      if (!date) continue;

      const description = match[2].trim().replace(/\s+/g, " ");
      const amount = parseFloat(match[3].replace(/,/g, ""));

      // Skip very small amounts, empty descriptions, or descriptions that look like headers
      if (amount <= 0 || description.length < 2) continue;
      if (/^(page|date|amount|description|total|balance|payment|credit)/i.test(description)) continue;

      // Skip foreign currency conversion detail lines
      if (/\b(dirham|exchg rate|exchange rate|euro|pound|yen|peso|rupee|won|yuan|baht|krona|franc)\b/i.test(description)) continue;
      // Skip lines that look like exchange rate math (e.g. "815.00 X 0.109")
      if (/\d+\.\d+\s*x\s*\d+\.\d+/i.test(description)) continue;

      // Deduplicate by date+description+amount
      const key = `${date}|${description}|${amount}`;
      if (seen.has(key)) continue;
      seen.add(key);

      transactions.push({
        date,
        description,
        amount,
        category: categorizeTransaction(description),
        included: true,
      });
    }
  }

  // Strategy 2: If still nothing, try splitting by lines and looking for any amount
  if (transactions.length === 0) {
    const lines = text.split(/\n/);
    for (const line of lines) {
      // Find all date-like and amount-like tokens in each line
      const dateMatch = line.match(/(\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?)/);
      const amountMatch = line.match(/\$?([\d,]+\.\d{2})/);

      if (dateMatch && amountMatch) {
        const date = parseDate(dateMatch[1]);
        if (!date) continue;

        const amount = parseFloat(amountMatch[1].replace(/,/g, ""));
        if (amount <= 0) continue;

        // Extract description: text between date and amount
        const dateIdx = line.indexOf(dateMatch[0]);
        const amountIdx = line.indexOf(amountMatch[0]);

        let description = "";
        if (amountIdx > dateIdx) {
          description = line
            .substring(dateIdx + dateMatch[0].length, amountIdx)
            .trim()
            .replace(/\s+/g, " ");
        }

        if (description.length < 2) continue;
        if (/^(page|date|amount|description|total|balance)/i.test(description)) continue;
        if (/\b(dirham|exchg rate|exchange rate|euro|pound|yen|peso|rupee|won|yuan|baht|krona|franc)\b/i.test(description)) continue;
        if (/\d+\.\d+\s*x\s*\d+\.\d+/i.test(description)) continue;

        const key = `${date}|${description}|${amount}`;
        if (seen.has(key)) continue;
        seen.add(key);

        transactions.push({
          date,
          description,
          amount,
          category: categorizeTransaction(description),
          included: true,
        });
      }
    }
  }

  console.log(`Found ${transactions.length} transactions`);
  return transactions;
}

export async function parsePdf(file: File): Promise<PdfImportResult> {
  const text = await extractTextFromPdf(file);
  const cardName = detectCardName(text);
  const transactions = parseTransactionLines(text);

  return { transactions, cardName };
}
