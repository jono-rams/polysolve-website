import Link from "next/link";
import { DonateLink } from "@/components/DonateLink";

/**
 * Minimal site footer with package, documentation, and source links.
 */
const Footer = () => {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 type-sm text-muted-foreground">
          <span className="font-semibold text-foreground">PolySolve</span>
          <span>MIT License</span>
          <span>© {new Date().getFullYear()} Jonathan Rampersad</span>
        </div>

        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
        >
          <Link
            href="/docs"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Documentation
          </Link>
          <Link
            href="/changelog"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Changelog
          </Link>
          <Link
            href="/demo"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Live solver
          </Link>
          <a
            href="https://github.com/jono-rams/polysolve"
            target="_blank"
            rel="noreferrer"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            GitHub
          </a>
          <a
            href="https://pypi.org/project/polysolve/"
            target="_blank"
            rel="noreferrer"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            PyPI
          </a>
          <a
            href="https://github.com/jono-rams/polysolve-website"
            target="_blank"
            rel="noreferrer"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Website source
          </a>
          <DonateLink
            location="footer"
            className="type-sm font-medium text-primary transition-colors duration-150 hover:text-primary/80"
          />
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
