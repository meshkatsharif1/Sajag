export const URL_PREPROCESSING_VERSION = "url-preproc-1.0.0";

export interface UrlStructuralFeatures {
  scheme: "http" | "https";
  isUnencryptedHttp: boolean;
  hostnameLength: number;
  subdomainCount: number;
  urlLength: number;
  pathDepth: number;
  queryParamCount: number;
  hasFragment: boolean;
  isIpAddressHost: boolean;
  hasUnusualPort: boolean;
  hasEncodedChars: boolean;
  hasPunycode: boolean;
  hasNonAsciiHostname: boolean;
  hasMixedScriptLabels: boolean;
  hasRedirectParam: boolean;
  isKnownShortener: boolean;
}

export interface PreprocessedUrl {
  version: string;
  originalUrl: string;
  canonicalUrl: string;
  privacyRedactedUrl: string;
  hostname: string;
  sensitiveQueryParams: string[];
  features: UrlStructuralFeatures;
  warnings: string[];
  processingTimeMs: number;
}
