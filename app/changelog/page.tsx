import type { Metadata } from "next";
import { ChangelogTimeline } from "@/components/ChangelogTimeline";
import { getChangelogEntries } from "@/lib/changelog";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Changelog | PolySolve",
  description: "Version history and release notes for the PolySolve Python library.",
};

/**
 * Server-rendered changelog page backed by Gitea Releases with static fallback.
 */
export default async function ChangelogPage() {
  const { entries } = await getChangelogEntries();

  return <ChangelogTimeline entries={entries} />;
}
