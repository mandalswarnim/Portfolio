"use client";

import { track } from "@vercel/analytics";
import type { ReactNode } from "react";
import SmartLink from "@/components/SmartLink";
import { withUtm } from "@/lib/links";

/**
 * A project link (demo, code or story) that records a `product_clicked` event and
 * UTM-tags links to my own product sites. `placement` names where on the site it sits.
 */
export default function TrackedLink({
  href,
  product,
  placement,
  target,
  className,
  children,
}: {
  href: string;
  product: string;
  placement: string;
  target: "demo" | "code" | "story";
  className?: string;
  children: ReactNode;
}) {
  return (
    <SmartLink
      href={withUtm(href, placement)}
      className={className}
      onClick={() => track("product_clicked", { product, placement, target })}
    >
      {children}
    </SmartLink>
  );
}
