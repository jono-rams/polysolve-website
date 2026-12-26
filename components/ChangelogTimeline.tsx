"use client";

import {
  Fragment,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { ChangelogEntry } from "@/lib/changelog";
import { cn } from "@/lib/utils";

type FilterMode = "all" | "major-minor";

type ChangelogTimelineProps = {
  entries: ChangelogEntry[];
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatReleaseDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return DATE_FORMATTER.format(parsed);
}

/**
 * Renders inline backtick code spans cleanly without dangerouslySetInnerHTML.
 */
function renderInlineCode(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="break-words rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.875em] text-foreground [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function ReleaseLinks({
  entry,
  className,
}: {
  entry: ChangelogEntry;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 type-sm text-muted-foreground",
        className
      )}
    >
      {entry.docsVersion && (
        <Link
          href={`/docs/${entry.docsVersion}`}
          className="underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
        >
          Docs
        </Link>
      )}
      <a
        href={entry.giteaUrl}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
      >
        Release
      </a>
      <a
        href={entry.pypiUrl}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4 transition-colors duration-150 hover:text-foreground"
      >
        PyPI
      </a>
    </div>
  );
}

/**
 * Editorial release timeline for PolySolve versions.
 * Uses the shared max-w-6xl container, a URL-synced segmented radio filter,
 * and native `<details>` disclosures for metadata-only patch releases.
 */
export function ChangelogTimeline({ entries }: ChangelogTimelineProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const filterGroupName = useId();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("filter") === "major") {
      setFilter("major-minor");
    }
  }, []);

  const handleFilterChange = (next: FilterMode) => {
    setFilter(next);
    const url = new URL(window.location.href);
    if (next === "major-minor") {
      url.searchParams.set("filter", "major");
    } else {
      url.searchParams.delete("filter");
    }
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  };

  const visibleEntries = useMemo(() => {
    if (filter === "major-minor") {
      return entries.filter((entry) => entry.isMajorOrMinor);
    }
    return entries;
  }, [entries, filter]);

  return (
    <div className="mx-auto max-w-6xl px-6 pb-20 pt-24 md:pt-28">
      <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-foreground">
          Changelog
        </h1>

        <fieldset className="shrink-0">
          <legend className="sr-only">Filter releases</legend>
          <div className="inline-flex rounded-md bg-secondary p-1">
            <label
              className={cn(
                "cursor-pointer rounded-sm px-3.5 py-1.5 type-sm font-medium transition-[background-color,color,box-shadow] duration-150",
                filter === "all"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <input
                type="radio"
                name={filterGroupName}
                value="all"
                checked={filter === "all"}
                onChange={() => handleFilterChange("all")}
                className="sr-only"
              />
              All releases
            </label>
            <label
              className={cn(
                "cursor-pointer rounded-sm px-3.5 py-1.5 type-sm font-medium transition-[background-color,color,box-shadow] duration-150",
                filter === "major-minor"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <input
                type="radio"
                name={filterGroupName}
                value="major-minor"
                checked={filter === "major-minor"}
                onChange={() => handleFilterChange("major-minor")}
                className="sr-only"
              />
              Major &amp; minor
            </label>
          </div>
        </fieldset>
      </div>

      <ol className="divide-y divide-border">
        {visibleEntries.map((entry) => {
          if (entry.isCompactPatch) {
            return (
              <li key={entry.tag} className="py-5">
                <details className="changelog-patch-details">
                  <summary className="grid cursor-pointer grid-cols-1 gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:grid-cols-[13rem_1fr] md:gap-8">
                    <span className="flex items-center gap-1.5 font-mono type-body font-semibold text-foreground tabular-nums">
                      <ChevronDown
                        className="changelog-chevron h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span>{entry.tag}</span>
                    </span>
                    <span className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <span className="type-body text-muted-foreground">
                        {renderInlineCode(entry.summary)}
                      </span>
                      <time
                        dateTime={entry.date}
                        className="shrink-0 type-sm text-muted-foreground tabular-nums"
                      >
                        {formatReleaseDate(entry.date)}
                      </time>
                    </span>
                  </summary>

                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[13rem_1fr] md:gap-8">
                    <div aria-hidden="true" className="hidden md:block" />
                    <div className="space-y-3">
                      {entry.items.length > 1 && (
                        <ul className="list-disc space-y-2 pl-5 type-body text-muted-foreground">
                          {entry.items.map((item, idx) => (
                            <li key={idx}>
                              {item.category === "Breaking" && (
                                <strong className="font-semibold text-destructive">
                                  Breaking:{" "}
                                </strong>
                              )}
                              {renderInlineCode(item.text)}
                            </li>
                          ))}
                        </ul>
                      )}
                      <ReleaseLinks entry={entry} />
                    </div>
                  </div>
                </details>
              </li>
            );
          }

          return (
            <li
              key={entry.tag}
              id={entry.tag}
              className="grid scroll-mt-24 grid-cols-1 gap-4 py-8 md:grid-cols-[13rem_1fr] md:gap-8"
            >
              <div>
                <h2 className="type-heading font-mono text-foreground tabular-nums">
                  {entry.tag}
                </h2>
                <time
                  dateTime={entry.date}
                  className="mt-1 block type-sm text-muted-foreground tabular-nums"
                >
                  {formatReleaseDate(entry.date)}
                </time>
                <ReleaseLinks entry={entry} className="mt-2.5" />
              </div>

              <ul className="list-disc space-y-2.5 pl-5 type-body text-foreground/90">
                {entry.items.map((item, idx) => (
                  <li key={idx}>
                    {item.category === "Breaking" && (
                      <strong className="font-semibold text-destructive">
                        Breaking:{" "}
                      </strong>
                    )}
                    {renderInlineCode(item.text)}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
