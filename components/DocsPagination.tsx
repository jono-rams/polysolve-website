"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { docsSections } from "@/lib/docs-navigation";
import { buildDocsHref, parseDocsPathname } from "@/lib/docs-versions";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Previous and next page navigation bar for documentation pages.
 */
export function DocsPagination() {
  const pathname = usePathname();
  const { version, slug } = parseDocsPathname(pathname);
  const currentIndex = docsSections.findIndex((section) => section.slug === slug);

  if (currentIndex === -1) {
    return null;
  }

  const prevSection = docsSections[currentIndex - 1];
  const nextSection = docsSections[currentIndex + 1];

  return (
    <nav
      aria-label="Documentation pagination"
      className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
    >
      <div>
        {prevSection && (
          <Link
            href={buildDocsHref(version, prevSection.slug)}
            data-pagination-link="true"
            className="inline-flex items-center gap-2 rounded-md py-1.5 type-sm font-medium text-foreground no-underline transition-colors duration-150 hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            <span>{prevSection.title}</span>
          </Link>
        )}
      </div>
      <div>
        {nextSection && (
          <Link
            href={buildDocsHref(version, nextSection.slug)}
            data-pagination-link="true"
            className="inline-flex items-center gap-2 rounded-md py-1.5 type-sm font-medium text-foreground no-underline transition-colors duration-150 hover:text-primary"
          >
            <span>{nextSection.title}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}
      </div>
    </nav>
  );
}
