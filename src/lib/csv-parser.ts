import Papa from "papaparse";
import { generateFingerprint } from "./utils";

export interface ParsedConnection {
  firstName: string;
  lastName: string;
  emailAddress?: string;
  company?: string;
  position?: string;
  connectedOn?: Date;
  linkedinUrl?: string;
  fingerprint: string;
}

export interface ParseResult {
  connections: ParsedConnection[];
  errors: string[];
  totalRows: number;
}

const FIELD_MAPPINGS: Record<string, keyof ParsedConnection> = {
  "first name": "firstName",
  "last name": "lastName",
  "email address": "emailAddress",
  "company": "company",
  "position": "position",
  "connected on": "connectedOn",
  "profile url": "linkedinUrl",
  "url": "linkedinUrl",
};

function normalizeHeaders(row: Record<string, string>): Record<string, string> {
  const normalized: Record<string, string> = {};
  for (const [key, value] of Object.entries(row)) {
    const mappedKey = FIELD_MAPPINGS[key.toLowerCase().trim()];
    if (mappedKey) {
      normalized[mappedKey as string] = value;
    }
  }
  return normalized;
}

function parseDate(dateStr: string): Date | undefined {
  if (!dateStr) return undefined;
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? undefined : parsed;
}

export function parseLinkedInCSV(csvContent: string): ParseResult {
  const errors: string[] = [];
  const connections: ParsedConnection[] = [];

  const result = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (result.errors.length > 0) {
    errors.push(...result.errors.map((e) => e.message));
  }

  for (const [index, row] of result.data.entries()) {
    const normalized = normalizeHeaders(row);

    const firstName = (normalized.firstName || "").trim();
    const lastName = (normalized.lastName || "").trim();

    if (!firstName && !lastName) {
      errors.push(`Row ${index + 2}: Missing first name and last name, skipped`);
      continue;
    }

    const connection: ParsedConnection = {
      firstName: firstName || "Unknown",
      lastName: lastName || "",
      emailAddress: normalized.emailAddress?.trim() || undefined,
      company: normalized.company?.trim() || undefined,
      position: normalized.position?.trim() || undefined,
      connectedOn: parseDate(normalized.connectedOn as string),
      linkedinUrl: normalized.linkedinUrl?.trim() || undefined,
      fingerprint: generateFingerprint(
        firstName || "Unknown",
        lastName || "",
        normalized.linkedinUrl?.trim(),
        normalized.emailAddress?.trim()
      ),
    };

    connections.push(connection);
  }

  return {
    connections,
    errors,
    totalRows: result.data.length,
  };
}
