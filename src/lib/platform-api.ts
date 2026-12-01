/**
 * Reads of the nwPlus platform's public API, the anonymous read model the
 * websites use (the platform repo's `docs/public-api.md`). `next.config.ts`
 * picks the host: staging for dev builds, api.nwplus.io for production.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** This site's season. Every read passes its own year, so the site keeps its
 * data when a later nwHacks becomes the brand's active hackathon. */
export const HACKATHON = { slug: "nwhacks", year: 2027 } as const;

export interface PublicFaq {
  id: string;
  question: string;
  /** Markdown, exactly as organizers typed it. */
  answer: string;
  category: string;
}

interface PublicContent {
  faqs: PublicFaq[];
}

interface PublicConfig {
  /** ISO 8601, or null until organizers set it. */
  applicationDeadline: string | null;
}

/** `null` when the season does not exist yet (the API answers 404). */
const read = async <T>(resource: "config" | "content"): Promise<T | null> => {
  const url = `${API_URL}/public/hackathons/${HACKATHON.slug}/${resource}?year=${HACKATHON.year}`;
  const response = await fetch(url, {
    headers: { accept: "application/json" },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GET ${url}: ${response.status}`);
  return (await response.json()) as T;
};

/** This season's FAQs in organizer order; empty before the season exists. */
export const getFaqs = async (): Promise<PublicFaq[]> =>
  (await read<PublicContent>("content"))?.faqs ?? [];

export const toDeadlineMs = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
};

/** When applications close, in epoch millis; `null` when unset or unparseable. */
export const getApplicationDeadline = async (): Promise<number | null> =>
  toDeadlineMs((await read<PublicConfig>("config"))?.applicationDeadline);
