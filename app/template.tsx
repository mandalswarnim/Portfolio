import type { ReactNode } from "react";
import PageTransition from "@/components/animations/PageTransition";

// Next remounts this template for top-level segments. PageTransition also
// observes nested changes such as /blog → /blog/[slug] inside the same template.
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
