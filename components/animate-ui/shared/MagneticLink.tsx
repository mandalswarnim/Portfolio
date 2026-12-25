"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

// Follow the pointer only over the link. CSS eases the offset back to rest on exit.
function follow(event: PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType !== "mouse" ||
    !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches
  )
    return;
  const link = event.currentTarget;
  const { left, top, width, height } = link.getBoundingClientRect();
  const x = ((event.clientX - left) / width - 0.5) * 6;
  const y = ((event.clientY - top) / height - 0.5) * 4;
  link.style.setProperty("--pull", `${x}px ${y}px`);
}

function reset(event: PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.removeProperty("--pull");
}

export default function MagneticLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className: string;
}) {
  return (
    <Link
      href={href}
      className={`motion-magnetic ${className}`}
      onPointerMove={follow}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
    </Link>
  );
}
