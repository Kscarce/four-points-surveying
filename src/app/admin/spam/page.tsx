import Link from "next/link";
import Section from "@/components/Section";
import AdminSpamList from "@/components/AdminSpamList";
import AdminSignOutButton from "@/components/AdminSignOutButton";
import { isSheetsConfigured, getSpamQuoteRequests } from "@/lib/googleSheets";

export const dynamic = "force-dynamic";

export default async function AdminSpamPage() {
  if (!isSheetsConfigured()) {
    return (
      <Section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-semibold text-foreground">Flagged submissions</h1>
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="text-sm text-brand underline underline-offset-2 hover:text-brand-dark"
            >
              Quote requests
            </Link>
            <AdminSignOutButton />
          </div>
        </div>
        <p className="mt-3 text-sm text-foreground-muted">
          Google Sheets isn&apos;t configured on this deployment yet, so there&apos;s nothing to show here.
        </p>
      </Section>
    );
  }

  let quotes: Awaited<ReturnType<typeof getSpamQuoteRequests>> = [];
  let loadError: string | null = null;
  try {
    quotes = await getSpamQuoteRequests();
  } catch (err) {
    console.error("Failed to load flagged quote requests from Google Sheets:", err);
    loadError = "Couldn't load flagged submissions from the Sheet right now. Try refreshing in a moment.";
  }

  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-foreground">Flagged submissions</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="text-sm text-brand underline underline-offset-2 hover:text-brand-dark"
          >
            Quote requests
          </Link>
          <AdminSignOutButton />
        </div>
      </div>
      <p className="mt-2 text-sm text-foreground-muted">
        Form submissions the spam filter caught (ads, link-spam, etc). These never got
        emailed to you - they&apos;re just held here in case something legitimate ever
        gets flagged by mistake. Safe to delete anything that&apos;s actually junk.
      </p>
      {loadError ? (
        <p className="mt-8 text-sm text-red-600">{loadError}</p>
      ) : (
        <div className="mt-8">
          <AdminSpamList initialQuotes={quotes} />
        </div>
      )}
    </Section>
  );
}
