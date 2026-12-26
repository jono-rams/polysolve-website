"use client";

import { Heart } from "lucide-react";
import { DONATE_URL } from "@/lib/site-config";
import { trackDonateClick } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type DonateLinkProps = {
  location: "header" | "footer";
  className?: string;
  showIcon?: boolean;
  label?: string;
};

/**
 * External Gumroad donation link with GA4 click attribution.
 */
export function DonateLink({
  location,
  className,
  showIcon = false,
  label = "Donate",
}: DonateLinkProps) {
  return (
    <a
      href={DONATE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackDonateClick(location)}
      className={cn(className)}
    >
      {showIcon && <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </a>
  );
}
