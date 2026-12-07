import { isPrivateOrLocalHostname } from "@/lib/validation/forms";

/**
 * Checks whether a URL is a public http/https URL safe to display (never auto-navigated).
 */
export function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      !isPrivateOrLocalHostname(parsed.hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Defangs a URL for safe non-clickable display (e.g., example[.]com/path).
 */
export function defangDisplayUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.host.replaceAll(".", "[.]");
    return parsed.pathname === "/" ? host : `${host}${parsed.pathname}`;
  } catch {
    return rawUrl.replaceAll(".", "[.]");
  }
}
