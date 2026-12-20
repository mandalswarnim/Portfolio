"use client";

import { track } from "@vercel/analytics";

export const PLAN_EVENT = "aireception:plan";

/** Pre-selects a tier in the enquiry form, then scrolls to it. */
export default function PlanButton({
  plan,
  className,
  children,
}: {
  plan: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        track("plan_selected", { plan });
        window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: plan }));
        document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth" });
        // Put keyboard users at the pre-selected plan instead of back on the pricing card.
        document.getElementById("rx-plan")?.focus({ preventScroll: true });
      }}
    >
      {children}
    </button>
  );
}
