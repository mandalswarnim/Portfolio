import Link from "next/link";
import AthenaMark from "@/components/AthenaMark";
import StaggerContainer from "@/components/animations/StaggerContainer";
import StaggerItem from "@/components/animations/StaggerItem";
import SmartLink from "@/components/SmartLink";
import styles from "@/components/animations/Footer.module.css";
import { GITHUB_URL, LINKEDIN_URL } from "@/lib/site";

const connectLinks = [
  { name: "Email", href: "/contact" },
  { name: "GitHub", href: GITHUB_URL },
  { name: "LinkedIn", href: LINKEDIN_URL },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={`${styles.footer} border-t border-divider bg-background`}>
      <StaggerContainer className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          <StaggerItem className="col-span-2 md:col-span-1">
            <div className="mb-4">
              <AthenaMark height={44} />
            </div>
            <p className="text-sm text-muted leading-relaxed max-w-[200px]">AI / software engineer based in London.</p>
          </StaggerItem>

          <StaggerItem>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-subtle mb-5">Navigate</h2>
            <ul className="space-y-3">
              {[
                { name: "Home", href: "/" },
                { name: "About", href: "/about" },
                { name: "Work", href: "/work" },
                { name: "Services", href: "/services" },
                { name: "Blog", href: "/blog" },
              ].map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="text-sm text-muted">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-subtle mb-5">Expertise</h2>
            <ul className="space-y-3 text-sm text-muted">
              <li>AI Applications</li>
              <li>Backend & APIs</li>
              <li>Machine Learning</li>
              <li>Full-Stack Development</li>
            </ul>
          </StaggerItem>

          <StaggerItem>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-subtle mb-5">Connect</h2>
            <ul className="space-y-3">
              {connectLinks.map((item) => (
                <li key={item.name}>
                  <SmartLink href={item.href} className="inline-flex items-center gap-1 text-sm text-muted">
                    {item.name}
                    {item.href.startsWith("http") ? (
                      <span aria-hidden className="motion-external">
                        ↗
                      </span>
                    ) : (
                      <span aria-hidden className="motion-arrow">
                        →
                      </span>
                    )}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </StaggerItem>
        </div>

        <StaggerItem className="border-t border-divider pt-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-subtle">
            © {year} Swarnim Mandal. All rights reserved. · <Link href="/privacy">Privacy</Link>
          </p>
          <p className="text-sm text-subtle">London, United Kingdom</p>
        </StaggerItem>
      </StaggerContainer>
    </footer>
  );
}
