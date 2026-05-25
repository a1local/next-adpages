export type SchemaValue = string | number | boolean | null | SchemaObject | SchemaValue[];

export interface SchemaObject {
  [key: string]: SchemaValue | undefined;
}

export interface PostalAddressInput {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
}

export interface NamedSchemaEntity {
  name: string;
  url?: string;
  sameAs?: string;
}

export type AreaServedInput = string | NamedSchemaEntity;
export type ServiceSchemaInput = string | NamedSchemaEntity;

export interface LocalBusinessSchemaInput {
  name: string;
  businessType?: string;
  url?: string;
  telephone?: string;
  email?: string;
  description?: string;
  priceRange?: string;
  logo?: string;
  image?: string | string[];
  sameAs?: string[];
  openingHours?: string[];
  address?: PostalAddressInput;
  areaServed?: AreaServedInput[];
  services?: ServiceSchemaInput[];
}

export interface JsonLdScriptProps {
  id?: string;
  key?: string;
  type: "application/ld+json";
  dangerouslySetInnerHTML: {
    __html: string;
  };
  nonce?: string;
  suppressHydrationWarning?: boolean;
}

export interface LocalBusinessJsonLdProps extends LocalBusinessSchemaInput {
  id?: string;
  nonce?: string;
  pretty?: boolean;
  suppressHydrationWarning?: boolean;
}

export interface ReactCompatibleScriptDescriptor {
  tagName: "script";
  props: JsonLdScriptProps;
}

export type MetadataStatus = "pass" | "warn" | "fail";

export interface MetadataChecklistItem {
  id: string;
  label: string;
  status: MetadataStatus;
  message: string;
  value?: string;
}

export interface MetadataChecklistResult {
  ok: boolean;
  score: number;
  items: MetadataChecklistItem[];
  missing: string[];
  warnings: string[];
}

export interface MetadataChecklistOptions {
  minTitleLength?: number;
  maxTitleLength?: number;
  minDescriptionLength?: number;
  maxDescriptionLength?: number;
  requireCanonical?: boolean;
  requireOpenGraph?: boolean;
  requireLocalSignal?: boolean;
  requireIndexable?: boolean;
}

export interface OpenGraphImageLike {
  url?: string | URL;
  alt?: string;
  width?: number;
  height?: number;
}

export interface NextMetadataLike {
  title?: string | { default?: string; template?: string; absolute?: string };
  description?: string;
  alternates?: {
    canonical?: string | URL;
  };
  openGraph?: {
    title?: string;
    description?: string;
    url?: string | URL;
    images?: string | URL | OpenGraphImageLike | Array<string | URL | OpenGraphImageLike>;
  };
  robots?:
    | string
    | {
        index?: boolean;
        follow?: boolean;
        googleBot?: string | { index?: boolean; follow?: boolean };
      };
}

export interface LocalServiceMetadataInput {
  businessName: string;
  service: string;
  area: string;
  baseUrl: string;
  path?: string;
  titleTemplate?: string;
  descriptionTemplate?: string;
  ogImage?: string;
  robots?: NextMetadataLike["robots"];
}

export const DEFAULT_UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content"
] as const;

export type UTMParamKey = (typeof DEFAULT_UTM_KEYS)[number];

export interface UtmCookieOptions {
  name?: string;
  maxAgeSeconds?: number;
  path?: string;
  sameSite?: "Strict" | "Lax" | "None";
  secure?: boolean;
}

export interface UtmCaptureOptions {
  keys?: readonly string[];
  cookie?: UtmCookieOptions;
}

export interface UtmCaptureResult {
  params: Record<string, string>;
  hasCampaign: boolean;
}

export interface UtmMiddlewarePlan extends UtmCaptureResult {
  cookieName: string;
  setCookieHeader?: string;
  notes: string[];
}

export const DEFAULT_METADATA_CHECKLIST_OPTIONS: Required<MetadataChecklistOptions> = {
  minTitleLength: 20,
  maxTitleLength: 65,
  minDescriptionLength: 70,
  maxDescriptionLength: 165,
  requireCanonical: true,
  requireOpenGraph: true,
  requireLocalSignal: true,
  requireIndexable: true
};

export const DEFAULT_UTM_COOKIE_OPTIONS: Required<UtmCookieOptions> = {
  name: "adpages_utm",
  maxAgeSeconds: 60 * 60 * 24 * 90,
  path: "/",
  sameSite: "Lax",
  secure: true
};

export const NEXT_UTM_MIDDLEWARE_NOTES = [
  "Use this package in middleware.ts without importing Next-specific types.",
  "Call createUtmMiddlewarePlan(request.url), then append plan.setCookieHeader to the response when present.",
  "For App Router server components, read the cookie with next/headers and pass it to forms or analytics events."
];

const DEFAULT_BUSINESS_TYPE = "LocalBusiness";

export function buildLocalBusinessSchema(input: LocalBusinessSchemaInput): SchemaObject {
  const schema: SchemaObject = {
    "@context": "https://schema.org",
    "@type": input.businessType || DEFAULT_BUSINESS_TYPE,
    name: input.name
  };

  addIfPresent(schema, "url", input.url);
  addIfPresent(schema, "telephone", input.telephone);
  addIfPresent(schema, "email", input.email);
  addIfPresent(schema, "description", input.description);
  addIfPresent(schema, "priceRange", input.priceRange);
  addIfPresent(schema, "logo", input.logo);
  addIfPresent(schema, "image", input.image);

  if (input.sameAs?.length) {
    schema.sameAs = input.sameAs;
  }

  if (input.openingHours?.length) {
    schema.openingHours = input.openingHours;
  }

  if (input.address && hasDefinedValue(input.address)) {
    schema.address = {
      "@type": "PostalAddress",
      ...stripUndefined(input.address)
    };
  }

  if (input.areaServed?.length) {
    schema.areaServed = input.areaServed.map(toPlaceSchema);
  }

  if (input.services?.length) {
    schema.makesOffer = input.services.map((service) => ({
      "@type": "Offer",
      itemOffered: toServiceSchema(service)
    }));
  }

  return schema;
}

export function serializeJsonLd(schema: SchemaObject, spaces = 0): string {
  return JSON.stringify(schema, escapeUnsafeJson, spaces);
}

export function createLocalBusinessJsonLdProps(
  input: LocalBusinessSchemaInput,
  options: {
    id?: string;
    key?: string;
    nonce?: string;
    pretty?: boolean;
    suppressHydrationWarning?: boolean;
  } = {}
): JsonLdScriptProps {
  return {
    id: options.id,
    key: options.key,
    type: "application/ld+json",
    nonce: options.nonce,
    suppressHydrationWarning: options.suppressHydrationWarning,
    dangerouslySetInnerHTML: {
      __html: serializeJsonLd(buildLocalBusinessSchema(input), options.pretty ? 2 : 0)
    }
  };
}

export function LocalBusinessJsonLd(props: LocalBusinessJsonLdProps): ReactCompatibleScriptDescriptor {
  const {
    id,
    nonce,
    pretty,
    suppressHydrationWarning,
    businessType,
    url,
    telephone,
    email,
    description,
    priceRange,
    logo,
    image,
    sameAs,
    openingHours,
    address,
    areaServed,
    services,
    name
  } = props;

  return {
    tagName: "script",
    props: createLocalBusinessJsonLdProps(
      {
        name,
        businessType,
        url,
        telephone,
        email,
        description,
        priceRange,
        logo,
        image,
        sameAs,
        openingHours,
        address,
        areaServed,
        services
      },
      {
        id,
        nonce,
        pretty,
        suppressHydrationWarning
      }
    )
  };
}

export function buildLocalServiceMetadata(input: LocalServiceMetadataInput): NextMetadataLike {
  const path = input.path || `/${slugify(input.service)}/${slugify(input.area)}/`;
  const canonical = new URL(path, ensureTrailingSlash(input.baseUrl)).toString();
  const titleTemplate = input.titleTemplate || "{service} in {area} | {businessName}";
  const descriptionTemplate =
    input.descriptionTemplate ||
    "{businessName} provides {service} for homes and businesses in {area}. Get a fast local quote and clear next steps.";

  const title = fillTemplate(titleTemplate, input);
  const description = fillTemplate(descriptionTemplate, input);

  return {
    title,
    description,
    alternates: {
      canonical
    },
    openGraph: {
      title,
      description,
      url: canonical,
      images: input.ogImage
    },
    robots: input.robots || {
      index: true,
      follow: true
    }
  };
}

export function checkNextLocalPageMetadata(
  metadata: NextMetadataLike,
  options: MetadataChecklistOptions & {
    service?: string;
    area?: string;
    businessName?: string;
  } = {}
): MetadataChecklistResult {
  const opts = { ...DEFAULT_METADATA_CHECKLIST_OPTIONS, ...options };
  const items: MetadataChecklistItem[] = [];
  const title = getTitleText(metadata.title);
  const description = metadata.description || "";
  const canonical = stringifyValue(metadata.alternates?.canonical);
  const openGraphTitle = metadata.openGraph?.title || "";
  const openGraphDescription = metadata.openGraph?.description || "";
  const openGraphUrl = stringifyValue(metadata.openGraph?.url);
  const localSignals = [options.service, options.area, options.businessName].filter(Boolean) as string[];
  const combinedText = `${title} ${description}`.toLowerCase();

  items.push(lengthItem("title", "Title", title, opts.minTitleLength, opts.maxTitleLength));
  items.push(
    lengthItem(
      "description",
      "Description",
      description,
      opts.minDescriptionLength,
      opts.maxDescriptionLength
    )
  );

  if (opts.requireCanonical) {
    items.push({
      id: "canonical",
      label: "Canonical URL",
      status: canonical ? "pass" : "fail",
      message: canonical ? "Canonical URL is present." : "Add alternates.canonical for this page.",
      value: canonical
    });
  }

  if (opts.requireOpenGraph) {
    items.push({
      id: "openGraph",
      label: "Open Graph metadata",
      status: openGraphTitle && openGraphDescription && openGraphUrl ? "pass" : "warn",
      message:
        openGraphTitle && openGraphDescription && openGraphUrl
          ? "Open Graph title, description, and URL are present."
          : "Add openGraph.title, openGraph.description, and openGraph.url for richer previews."
    });
  }

  if (opts.requireLocalSignal && localSignals.length) {
    const missingSignals = localSignals.filter((signal) => !combinedText.includes(signal.toLowerCase()));
    items.push({
      id: "localSignals",
      label: "Local service signal",
      status: missingSignals.length === 0 ? "pass" : "fail",
      message:
        missingSignals.length === 0
          ? "Title or description includes the configured local service signals."
          : `Mention ${missingSignals.join(", ")} in the title or description.`,
      value: localSignals.join(", ")
    });
  }

  if (opts.requireIndexable) {
    const robots = getIndexableState(metadata.robots);
    items.push({
      id: "robots",
      label: "Indexability",
      status: robots.indexable ? "pass" : "fail",
      message: robots.message
    });
  }

  const missing = items.filter((item) => item.status === "fail").map((item) => item.id);
  const warnings = items.filter((item) => item.status === "warn").map((item) => item.id);
  const passCount = items.filter((item) => item.status === "pass").length;

  return {
    ok: missing.length === 0,
    score: items.length ? Math.round((passCount / items.length) * 100) : 100,
    items,
    missing,
    warnings
  };
}

export function getTitleText(title: NextMetadataLike["title"]): string {
  if (!title) {
    return "";
  }

  if (typeof title === "string") {
    return title;
  }

  return title.absolute || title.default || title.template || "";
}

export function readUtmParams(input: string | URL, options: UtmCaptureOptions = {}): UtmCaptureResult {
  const url = typeof input === "string" ? new URL(input, "https://local.invalid") : input;
  const keys = options.keys || DEFAULT_UTM_KEYS;
  const params: Record<string, string> = {};

  for (const key of keys) {
    const value = url.searchParams.get(key);

    if (value) {
      params[key] = value;
    }
  }

  return {
    params,
    hasCampaign: Object.keys(params).length > 0
  };
}

export function stringifyUtmCookieValue(params: Record<string, string>): string {
  return encodeURIComponent(JSON.stringify(params));
}

export function buildUtmCookieHeader(
  params: Record<string, string>,
  options: UtmCookieOptions = {}
): string | undefined {
  if (Object.keys(params).length === 0) {
    return undefined;
  }

  const cookie = { ...DEFAULT_UTM_COOKIE_OPTIONS, ...options };
  const parts = [
    `${cookie.name}=${stringifyUtmCookieValue(params)}`,
    `Max-Age=${cookie.maxAgeSeconds}`,
    `Path=${cookie.path}`,
    `SameSite=${cookie.sameSite}`
  ];

  if (cookie.secure) {
    parts.push("Secure");
  }

  return parts.join("; ");
}

export function createUtmMiddlewarePlan(input: string | URL, options: UtmCaptureOptions = {}): UtmMiddlewarePlan {
  const result = readUtmParams(input, options);
  const cookie = { ...DEFAULT_UTM_COOKIE_OPTIONS, ...options.cookie };

  return {
    ...result,
    cookieName: cookie.name,
    setCookieHeader: buildUtmCookieHeader(result.params, cookie),
    notes: NEXT_UTM_MIDDLEWARE_NOTES
  };
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function addIfPresent(target: SchemaObject, key: string, value: SchemaValue | undefined): void {
  if (value !== undefined && value !== null && value !== "") {
    target[key] = value;
  }
}

function stripUndefined(input: object): SchemaObject {
  return Object.fromEntries(
    Object.entries(input as Record<string, unknown>).filter(([, value]) => value !== undefined)
  ) as SchemaObject;
}

function hasDefinedValue(input: object): boolean {
  return Object.values(input as Record<string, unknown>).some((value) => value !== undefined && value !== "");
}

function toPlaceSchema(input: AreaServedInput): SchemaObject {
  if (typeof input === "string") {
    return {
      "@type": "Place",
      name: input
    };
  }

  return {
    "@type": "Place",
    ...stripUndefined(input)
  };
}

function toServiceSchema(input: ServiceSchemaInput): SchemaObject {
  if (typeof input === "string") {
    return {
      "@type": "Service",
      name: input
    };
  }

  return {
    "@type": "Service",
    ...stripUndefined(input)
  };
}

function escapeUnsafeJson(key: string, value: unknown): unknown {
  if (typeof value !== "string") {
    return value;
  }

  return value.replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

function lengthItem(
  id: string,
  label: string,
  value: string,
  minLength: number,
  maxLength: number
): MetadataChecklistItem {
  const length = value.trim().length;

  if (!value) {
    return {
      id,
      label,
      status: "fail",
      message: `${label} is missing.`
    };
  }

  if (length < minLength) {
    return {
      id,
      label,
      status: "warn",
      message: `${label} is short at ${length} characters. Aim for at least ${minLength}.`,
      value
    };
  }

  if (length > maxLength) {
    return {
      id,
      label,
      status: "warn",
      message: `${label} is long at ${length} characters. Keep it near ${maxLength} or less.`,
      value
    };
  }

  return {
    id,
    label,
    status: "pass",
    message: `${label} length is within the target range.`,
    value
  };
}

function stringifyValue(value: string | URL | undefined): string {
  if (!value) {
    return "";
  }

  return typeof value === "string" ? value : value.toString();
}

function fillTemplate(template: string, input: LocalServiceMetadataInput): string {
  return template
    .replaceAll("{businessName}", input.businessName)
    .replaceAll("{service}", input.service)
    .replaceAll("{area}", input.area);
}

function ensureTrailingSlash(value: string): string {
  return value.endsWith("/") ? value : `${value}/`;
}

function getIndexableState(robots: NextMetadataLike["robots"]): { indexable: boolean; message: string } {
  if (!robots) {
    return {
      indexable: true,
      message: "No robots metadata blocks indexing."
    };
  }

  if (typeof robots === "string") {
    const lower = robots.toLowerCase();

    return {
      indexable: !lower.includes("noindex"),
      message: lower.includes("noindex")
        ? "robots metadata includes noindex."
        : "robots metadata does not include noindex."
    };
  }

  if (robots.index === false) {
    return {
      indexable: false,
      message: "robots.index is false."
    };
  }

  if (typeof robots.googleBot === "object" && robots.googleBot.index === false) {
    return {
      indexable: false,
      message: "robots.googleBot.index is false."
    };
  }

  return {
    indexable: true,
    message: "robots metadata allows indexing."
  };
}
