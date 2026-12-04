"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { docsSections } from "@/lib/docs-navigation";
import {
  buildDocsHref,
  DOC_VERSIONS,
  DEFAULT_DOCS_VERSION,
  isDocsVersion,
  parseDocsPathname,
} from "@/lib/docs-versions";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";

function DocsVersionSelect() {
  const pathname = usePathname();
  const router = useRouter();
  const { version: currentVersion, slug: currentSlug } =
    parseDocsPathname(pathname);

  const onChangeVersion = (nextVersion: string) => {
    const safeNextVersion = isDocsVersion(nextVersion)
      ? nextVersion
      : DEFAULT_DOCS_VERSION;
    router.push(buildDocsHref(safeNextVersion, currentSlug ?? "introduction"));
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor="docs-version"
        className="type-sm font-medium text-muted-foreground"
      >
        Version
      </label>
      <select
        id="docs-version"
        value={currentVersion}
        onChange={(e) => onChangeVersion(e.target.value)}
        className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 font-mono type-sm text-foreground outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        {[...DOC_VERSIONS].reverse().map((v) => (
          <option key={v} value={v} className="bg-card text-foreground">
            {v}
          </option>
        ))}
      </select>
    </div>
  );
}

function DocsSidebarNav() {
  const pathname = usePathname();
  const { version, slug: currentSlug } = parseDocsPathname(pathname);

  return (
    <nav aria-label="Documentation sections" className="flex flex-col gap-0.5">
      {docsSections.map((section) => {
        const isActive = currentSlug === section.slug;
        return (
          <Link
            key={section.slug}
            href={buildDocsHref(version, section.slug)}
            className={cn(
              "rounded-md border-l-2 px-3 py-2 type-sm font-medium transition-[background-color,color,border-color] duration-150",
              isActive
                ? "border-primary bg-accent text-accent-foreground"
                : "border-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
            )}
          >
            {section.title}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Shared documentation layout with sticky versioned sidebar navigation
 * and unified typography rules for all versioned routes.
 */
export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsSheetOpen(false);
  }, [pathname]);

  return (
    <div className="mx-auto max-w-6xl px-6 pt-24 pb-20">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[240px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block">
          <div className="sticky top-24 space-y-6 border-r border-border pr-6">
            <DocsVersionSelect />
            <DocsSidebarNav />
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0">
          {/* Mobile Docs Controls */}
          <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 md:hidden">
            <DocsVersionSelect />
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-fit">
                  <Menu className="h-4 w-4" />
                  Documentation menu
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px]">
                <SheetHeader className="sr-only">
                  <SheetTitle>Documentation menu</SheetTitle>
                </SheetHeader>
                <div className="pt-8">
                  <DocsSidebarNav />
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <article className="docs-content">{children}</article>
        </div>
      </div>
    </div>
  );
}
