import Link from "next/link";
import Image from "next/image";

/**
 * Site footer with package links, documentation links, and license notice.
 */
const Footer = () => {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/logo.png"
            alt="PolySolve mark"
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
          />
          <div>
            <p className="type-sm font-semibold text-foreground">PolySolve</p>
            <p className="type-sm text-muted-foreground">
              MIT License · © {new Date().getFullYear()} Jonathan Rampersad
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer links"
          className="flex flex-wrap items-center gap-x-7 gap-y-2"
        >
          <a
            href="https://github.com/jono-rams/polysolve"
            target="_blank"
            rel="noreferrer"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Package GitHub
          </a>
          <a
            href="https://pypi.org/project/polysolve/"
            target="_blank"
            rel="noreferrer"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            PyPI
          </a>
          <Link
            href="/docs"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Documentation
          </Link>
          <Link
            href="/demo"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Live solver
          </Link>
          <a
            href="https://github.com/jono-rams/polysolve-website"
            target="_blank"
            rel="noreferrer"
            className="type-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
          >
            Website source
          </a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
