import "server-only";

import { SENSITIVE_URL_PARAM_KEYS } from "@/lib/security/url-privacy";
import { isKnownUrlShortener } from "./shorteners";
import { URL_PREPROCESSING_VERSION, type PreprocessedUrl } from "./types";

const REDIRECT_PARAM_KEYS = new Set([
  "redirect",
  "redirect_uri",
  "next",
  "url",
  "target",
  "return",
  "return_to",
  "dest",
]);

function isIpLiteral(hostname: string): boolean {
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) return true;
  if (hostname.startsWith("[") && hostname.endsWith("]")) return true;
  return false;
}

function hasMixedScripts(hostname: string): boolean {
  const hasLatin = /[A-Za-z]/.test(hostname);
  const hasNonLatin = /[^\x00-\x7F]/.test(hostname);
  return hasLatin && hasNonLatin;
}

/**
 * Deterministic static URL parser, normaliser, and structural feature extractor.
 * NEVER performs outbound network requests, DNS resolution, or redirect following.
 */
export function preprocessUrl(
  originalUrl: string,
  canonicalInput: string,
): PreprocessedUrl {
  const start = performance.now();
  const parsed = new URL(canonicalInput);
  const hostname = parsed.hostname.toLowerCase();
  const scheme = parsed.protocol === "http:" ? "http" : "https";

  const labels = hostname.split(".").filter(Boolean);
  const subdomainCount = Math.max(0, labels.length - 2);
  const pathSegments = parsed.pathname.split("/").filter(Boolean);

  const sensitiveQueryParams: string[] = [];
  let hasRedirectParam = false;

  const redactedUrlObj = new URL(parsed.toString());
  for (const [key, val] of parsed.searchParams.entries()) {
    const lowerKey = key.toLowerCase();
    if (REDIRECT_PARAM_KEYS.has(lowerKey)) {
      hasRedirectParam = true;
    }
    if (SENSITIVE_URL_PARAM_KEYS.has(lowerKey) || /@/.test(val)) {
      sensitiveQueryParams.push(key);
      redactedUrlObj.searchParams.set(key, "[REDACTED]");
    }
  }

  const hasPunycode = labels.some((l) => l.startsWith("xn--"));
  const hasNonAsciiHostname = /[^\x00-\x7F]/.test(originalUrl);
  const hasMixedScriptLabels = hasMixedScripts(originalUrl);
  const isKnownShortener = isKnownUrlShortener(hostname);
  const isUnencryptedHttp = scheme === "http";
  const hasUnusualPort =
    parsed.port !== "" && parsed.port !== "80" && parsed.port !== "443";

  const warnings: string[] = [];
  if (isUnencryptedHttp) warnings.push("UNENCRYPTED_HTTP_SCHEME");
  if (sensitiveQueryParams.length > 0)
    warnings.push("SENSITIVE_QUERY_PARAMS_DETECTED");
  if (isKnownShortener) warnings.push("URL_SHORTENER_DETECTED");
  if (hasPunycode || hasMixedScriptLabels)
    warnings.push("IDN_OR_PUNYCODE_PRESENT");

  return {
    version: URL_PREPROCESSING_VERSION,
    originalUrl,
    canonicalUrl: parsed.toString(),
    privacyRedactedUrl: redactedUrlObj.toString(),
    hostname,
    sensitiveQueryParams,
    features: {
      scheme,
      isUnencryptedHttp,
      hostnameLength: hostname.length,
      subdomainCount,
      urlLength: parsed.toString().length,
      pathDepth: pathSegments.length,
      queryParamCount: Array.from(parsed.searchParams.keys()).length,
      hasFragment: parsed.hash.length > 0,
      isIpAddressHost: isIpLiteral(hostname),
      hasUnusualPort,
      hasEncodedChars: /%[0-9A-Fa-f]{2}/.test(parsed.pathname + parsed.search),
      hasPunycode,
      hasNonAsciiHostname,
      hasMixedScriptLabels,
      hasRedirectParam,
      isKnownShortener,
    },
    warnings,
    processingTimeMs: Number((performance.now() - start).toFixed(2)),
  };
}
