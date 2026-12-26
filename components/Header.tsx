"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Github, Menu, Moon, Package, Sun } from "lucide-react";
import { DonateLink } from "@/components/DonateLink";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Documentation", href: "/docs" },
  { label: "Live solver", href: "/demo" },
  { label: "Benchmarks", href: "/docs/benchmarks" },
  { label: "Changelog", href: "/changelog" },
];

/**
 * Single-line fixed site navigation bar with accessible current-page indication
 * and clean surface separation on scroll.
 */
const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isHome = pathname === "/";
  const showSolidBar = isScrolled || !isHome;

  const isItemActive = (href: string): boolean => {
    if (href === "/docs") {
      return Boolean(
        pathname?.startsWith("/docs") && !pathname.endsWith("/benchmarks")
      );
    }
    return Boolean(pathname?.startsWith(href));
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 w-full transition-[background-color,border-color,backdrop-filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        showSolidBar
          ? "border-b border-border bg-background/95 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-6">
        <div className="flex items-center gap-9">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src="/logo.png"
              alt="PolySolve logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
              priority
            />
            <span className="text-[1.25rem] font-bold tracking-[-0.03em]">
              PolySolve
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative py-1.5 type-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
                    active
                      ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1">
          <DonateLink
            location="header"
            showIcon
            className="hidden h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 type-sm font-medium text-foreground transition-colors duration-150 hover:border-foreground/30 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex mr-1"
          />
          <Button asChild variant="ghost" size="icon">
            <a
              href="https://github.com/jono-rams/polysolve"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="PolySolve on GitHub"
            >
              <Github className="h-[18px] w-[18px]" />
            </a>
          </Button>
          <Button asChild variant="ghost" size="icon">
            <a
              href="https://pypi.org/project/polysolve/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="PolySolve on PyPI"
            >
              <Package className="h-[18px] w-[18px]" />
            </a>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`
                : "Toggle color theme"
            }
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="h-[18px] w-[18px]" />
            ) : (
              <Moon className="h-[18px] w-[18px]" />
            )}
          </Button>

          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[260px]">
                <SheetHeader className="sr-only">
                  <SheetTitle>Main Menu</SheetTitle>
                </SheetHeader>
                <nav
                  aria-label="Mobile navigation"
                  className="mt-10 flex flex-col gap-1 px-2"
                >
                  {NAV_ITEMS.map((item) => {
                    const active = isItemActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "rounded-md px-3 py-2.5 type-body font-medium transition-colors duration-150",
                          active
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground hover:bg-secondary"
                        )}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <DonateLink
                    location="header"
                    showIcon
                    className="mt-2 flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2.5 type-body font-medium text-foreground transition-colors duration-150 hover:bg-secondary"
                  />
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
