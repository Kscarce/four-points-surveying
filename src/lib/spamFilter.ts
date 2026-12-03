import type { QuoteRequest } from "./quoteSchema";

// Catches the kind of junk that gets past the honeypot field because
// it comes from a real (if automated) browser filling out the form
// properly - usually a cold-outreach pitch ("get your business name
// printed on branded bags", website/SEO services, follower-buying,
// etc.) stuffed into the notes or address field rather than an actual
// survey request. This is a heuristic, not a hard wall, so a flagged
// submission is quarantined for a human to glance at (see
// getSpamQuoteRequests / the admin Spam page) rather than silently
// discarded - a legitimate customer who trips it isn't lost, just
// held for review instead of going straight to Matt's inbox.
const SPAM_KEYWORDS = [
  "seo",
  "backlink",
  "guest post",
  "link building",
  "website traffic",
  "boost your website",
  "web design service",
  "digital marketing",
  "marketing service",
  "advertising service",
  "advertise your business",
  "promotional product",
  "promotional item",
  "branded bag",
  "custom bag",
  "printed bag",
  "tote bag",
  "business name on",
  "logo printed",
  "social media follower",
  "instagram follower",
  "tiktok follower",
  "grow your following",
  "crypto",
  "bitcoin",
  "investment opportunity",
  "business loan",
  "funding available",
  "loan approved",
  "unsubscribe",
  "this is not spam",
];

const URL_PATTERN = /(https?:\/\/|www\.)\S+/i;

export function detectSpam(data: QuoteRequest): { isSpam: boolean; reason?: string } {
  const haystack = [data.name, data.propertyAddress, data.notes, data.timeline]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (URL_PATTERN.test(haystack)) {
    return { isSpam: true, reason: "Contains a link" };
  }

  const hit = SPAM_KEYWORDS.find((keyword) => haystack.includes(keyword));
  if (hit) {
    return { isSpam: true, reason: `Matched keyword: "${hit}"` };
  }

  return { isSpam: false };
}
