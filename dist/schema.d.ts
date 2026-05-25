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
    title?: string | {
        default?: string;
        template?: string;
        absolute?: string;
    };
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
    robots?: string | {
        index?: boolean;
        follow?: boolean;
        googleBot?: string | {
            index?: boolean;
            follow?: boolean;
        };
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
export declare const DEFAULT_UTM_KEYS: readonly ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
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
export declare const DEFAULT_METADATA_CHECKLIST_OPTIONS: Required<MetadataChecklistOptions>;
export declare const DEFAULT_UTM_COOKIE_OPTIONS: Required<UtmCookieOptions>;
export declare const NEXT_UTM_MIDDLEWARE_NOTES: string[];
export declare function buildLocalBusinessSchema(input: LocalBusinessSchemaInput): SchemaObject;
export declare function serializeJsonLd(schema: SchemaObject, spaces?: number): string;
export declare function createLocalBusinessJsonLdProps(input: LocalBusinessSchemaInput, options?: {
    id?: string;
    key?: string;
    nonce?: string;
    pretty?: boolean;
    suppressHydrationWarning?: boolean;
}): JsonLdScriptProps;
export declare function LocalBusinessJsonLd(props: LocalBusinessJsonLdProps): ReactCompatibleScriptDescriptor;
export declare function buildLocalServiceMetadata(input: LocalServiceMetadataInput): NextMetadataLike;
export declare function checkNextLocalPageMetadata(metadata: NextMetadataLike, options?: MetadataChecklistOptions & {
    service?: string;
    area?: string;
    businessName?: string;
}): MetadataChecklistResult;
export declare function getTitleText(title: NextMetadataLike["title"]): string;
export declare function readUtmParams(input: string | URL, options?: UtmCaptureOptions): UtmCaptureResult;
export declare function stringifyUtmCookieValue(params: Record<string, string>): string;
export declare function buildUtmCookieHeader(params: Record<string, string>, options?: UtmCookieOptions): string | undefined;
export declare function createUtmMiddlewarePlan(input: string | URL, options?: UtmCaptureOptions): UtmMiddlewarePlan;
export declare function slugify(value: string): string;
//# sourceMappingURL=schema.d.ts.map