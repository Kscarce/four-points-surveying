"use client";

import { useState } from "react";
import type { StoredQuoteRequest } from "@/lib/quoteSchema";

export default function AdminSpamList({
  initialQuotes,
}: {
  initialQuotes: StoredQuoteRequest[];
}) {
  const [quotes, setQuotes] = useState(initialQuotes);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<Record<string, string>>({});

  async function handleDelete(quoteId: string) {
    setDeletingId(quoteId);
    setDeleteError((prev) => ({ ...prev, [quoteId]: "" }));
    try {
      const res = await fetch(`/api/admin/quotes/${quoteId}`, { method: "DELETE" });
      if (!res.ok) {
        const result = await res.json().catch(() => null);
        throw new Error(result?.error ?? "Couldn't delete that.");
      }
      setQuotes((prev) => prev.filter((q) => q.quoteId !== quoteId));
      setConfirmingDeleteId(null);
    } catch (err) {
      setDeleteError((prev) => ({
        ...prev,
        [quoteId]: err instanceof Error && err.message ? err.message : "Couldn't delete that.",
      }));
    } finally {
      setDeletingId(null);
    }
  }

  if (quotes.length === 0) {
    return <p className="text-sm text-foreground-muted">Nothing flagged right now.</p>;
  }

  return (
    <ul className="space-y-6">
      {quotes.map((quote) => {
        const isConfirmingDelete = confirmingDeleteId === quote.quoteId;
        const isDeleting = deletingId === quote.quoteId;
        return (
          <li key={quote.quoteId} className="relative border border-border p-5">
            <button
              type="button"
              onClick={() => setConfirmingDeleteId(quote.quoteId)}
              aria-label="Delete this submission"
              title="Delete this submission"
              className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-red-50 hover:text-red-600"
            >
              &times;
            </button>
            <div>
              <p className="font-medium text-foreground">{quote.name}</p>
              <p className="text-sm text-foreground-muted">{quote.propertyAddress}</p>
              <p className="mt-1 text-xs text-foreground-muted">
                {quote.phone} &middot; {quote.email}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">{quote.timestamp}</p>
              {quote.notes && (
                <p className="mt-2 max-w-xl text-sm text-foreground-muted">&ldquo;{quote.notes}&rdquo;</p>
              )}
            </div>
            {isConfirmingDelete && (
              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-3">
                <p className="text-sm text-foreground">Delete this submission? This can&apos;t be undone.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(quote.quoteId)}
                    disabled={isDeleting}
                    className="rounded-sm bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                  >
                    {isDeleting ? "Deleting..." : "Yes, delete"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDeleteId(null)}
                    disabled={isDeleting}
                    className="rounded-sm border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-brand-tint disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {deleteError[quote.quoteId] && (
              <p className="mt-2 text-sm text-red-600">{deleteError[quote.quoteId]}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
