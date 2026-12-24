import Link from "next/link";
import type { ReactNode } from "react";

/** `next/link` for on-site paths; a new-tab `<a>` for absolute URLs. */
export default function SmartLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return /^https?:\/\//.test(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
      {typeof children === "string" && children.endsWith("↗") ? (
        <>
          {children.slice(0, -1)}
          <span className="motion-external" aria-hidden>
            ↗
          </span>
        </>
      ) : (
        children
      )}
    </a>
  ) : (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
