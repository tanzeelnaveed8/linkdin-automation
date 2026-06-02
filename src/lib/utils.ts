import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatRelativeTime(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.[0] ?? "";
  const last = lastName?.[0] ?? "";
  return (first + last).toUpperCase();
}

export function slugify(str: string): string {
  return str.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export function generateFingerprint(
  firstName: string,
  lastName: string,
  linkedinUrl?: string,
  email?: string
): string {
  const normalized = [
    firstName.toLowerCase().trim(),
    lastName.toLowerCase().trim(),
    (linkedinUrl || email || "").toLowerCase().trim(),
  ]
    .join("|")
    .replace(/\s+/g, "");
  return btoa(normalized).replace(/[^a-zA-Z0-9]/g, "").slice(0, 32);
}

export function parseContactStatus(status: string) {
  const map: Record<string, string> = {
    NOT_CONTACTED: "Not Contacted",
    CONTACTED: "Contacted",
    REPLIED: "Replied",
    FOLLOW_UP_NEEDED: "Follow-up Needed",
    CONVERTED: "Converted",
    ARCHIVED: "Archived",
  };
  return map[status] ?? status;
}
