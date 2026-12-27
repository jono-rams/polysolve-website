import { redirect } from "next/navigation";

export default function DocsVersionRootPage() {
  redirect("/docs/v0.9.0/introduction");
}

