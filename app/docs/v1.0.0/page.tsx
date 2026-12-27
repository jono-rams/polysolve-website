import { redirect } from "next/navigation";

export default function DocsVersionRootPage() {
  redirect("/docs/v1.0.0/introduction");
}
