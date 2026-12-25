"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import AthenaMark from "@/components/AthenaMark";
import ScrollProgress from "@/components/ScrollProgress";
import { isDark, useChapterBg } from "@/components/home/chapterStore";
import { duration, ease, spring, stagger, useReducedMotion } from "@/components/animations/motion";
import RollingLabel from "@/components/animate-ui/shared/RollingLabel";
import { colors } from "@/lib/theme";

const navItems = [
  { name: "About", href: "/about" },
  { name: "Work", href: "/work" },
  { name: "Services", href: "/services" },
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

function DesktopLinks({ current, dark }: { current?: string; dark: boolean }) {
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const reduced = useReducedMotion();
  const highlight = focus ?? hover ?? current;

  // Animate UI's Highlight pattern: one shared layout surface behind the links.
  // The dot always belongs to the current route, independent of the preview.
  return (
    <ul className="hidden md:flex items-center gap-1 lg:gap-2" onPointerLeave={() => setHover(undefined)}>
      {navItems.map(({ name, href }) => (
        <li key={href} className="relative">
          <Link
            href={href}
            aria-current={current === href ? "page" : undefined}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
                setHover(href);
              }
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) setFocus(href);
            }}
            onBlur={() => setFocus(undefined)}
            className="relative block rounded-full px-3 lg:px-4 py-2 text-sm tracking-wide"
          >
            {highlight === href && (
              <motion.span
                aria-hidden
                key={reduced ? "static" : "travelling"}
                layoutId={reduced ? undefined : "nav-highlight"}
                transition={spring.highlight}
                className={`absolute inset-0 rounded-full ${dark ? "bg-white/10" : "bg-foreground/[0.07]"}`}
              />
            )}
            <span className="relative">{name}</span>
            {current === href && (
              <span
                aria-hidden
                className={`absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${dark ? "bg-accent" : "bg-primary"}`}
              />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Header() {
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const menuOpen = openPath === pathname;
  if (openPath !== null && !menuOpen) setOpenPath(null);
  const current = navItems.find(({ href }) => pathname === href || pathname.startsWith(href + "/"))?.href;
  const chapterBg = useChapterBg();
  const dark = chapterBg !== null && isDark(chapterBg);
  const reduced = useReducedMotion();
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const hire = `motion-cta items-center text-sm font-medium px-5 py-2.5 rounded-full ${dark ? "bg-background text-foreground" : "bg-foreground text-background"}`;
  const quick = { duration: reduced ? 0 : duration.micro, ease };

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setOpenPath(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      toggle.current?.focus();
    };
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [menuOpen]);

  // Swap foreground and background together. Tweening opposite tones would
  // briefly put light lettering on a light header (and vice versa).
  return (
    <motion.header
      layoutRoot
      ref={header}
      style={{ backgroundColor: chapterBg ?? colors.background }}
      className={`fixed top-0 w-full z-50 border-b ${dark ? "border-white/10 text-white" : "border-foreground/10 text-foreground"}`}
    >
      <ScrollProgress />
      <nav aria-label="Main" className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link
          href="/"
          aria-label="Home"
          onClick={() => setOpenPath(null)}
          className={`-mx-1.5 px-1.5 rounded-xl motion-safe:transition-transform motion-safe:duration-200 motion-safe:focus-visible:-rotate-3 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:-rotate-3 motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:scale-105 ${dark ? "bg-background" : ""}`}
        >
          <AthenaMark height={48} priority />
        </Link>
        <DesktopLinks current={current} dark={dark} />
        <Link href="/contact" className={`hidden md:inline-flex ${hire}`}>
          <RollingLabel>Hire me</RollingLabel>
        </Link>
        <button
          ref={toggle}
          type="button"
          className="md:hidden -mr-2.5 p-2.5 rounded-full [@media(scripting:none)]:hidden"
          onClick={() => setOpenPath(menuOpen ? null : pathname)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <svg
            aria-hidden
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            viewBox="0 0 24 24"
          >
            <motion.path initial={false} animate={{ d: menuOpen ? "M5 5L19 19" : "M3 6L21 6" }} transition={quick} />
            <motion.path d="M3 12L21 12" initial={false} animate={{ opacity: menuOpen ? 0 : 1 }} transition={quick} />
            <motion.path initial={false} animate={{ d: menuOpen ? "M5 19L19 5" : "M3 18L21 18" }} transition={quick} />
          </svg>
        </button>
        <noscript>
          <details className="md:hidden">
            <summary>Menu</summary>
            <div className="absolute inset-x-0 top-full bg-background px-6 py-4">
              {navItems.map(({ href, name }) => (
                <a key={href} className="block py-2" href={href}>
                  {name}
                </a>
              ))}
            </div>
          </details>
        </noscript>
      </nav>
      <motion.nav
        aria-label="Mobile"
        id="mobile-menu"
        inert={!menuOpen}
        initial={false}
        animate={menuOpen ? "open" : "closed"}
        variants={{
          open: {
            opacity: 1,
            y: 0,
            visibility: "visible",
            transition: { ...quick, staggerChildren: reduced ? 0 : stagger },
          },
          closed: { opacity: 0, y: reduced ? 0 : -6, transition: quick, transitionEnd: { visibility: "hidden" } },
        }}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto md:hidden bg-inherit border-b border-inherit px-6 pt-2 pb-6 shadow-lg"
      >
        <ul>
          {[...navItems, { name: "Hire me", href: "/contact" }].map(({ name, href }, index) => {
            const cta = index === navItems.length;
            return (
              <motion.li
                key={name}
                variants={{
                  open: { opacity: 1, y: 0, transition: quick },
                  closed: { opacity: 0, y: reduced ? 0 : 6, transition: quick },
                }}
              >
                <Link
                  href={href}
                  aria-current={!cta && current === href ? "page" : undefined}
                  className={
                    cta
                      ? `inline-flex mt-4 ${hire}`
                      : "block py-3 aria-[current=page]:font-semibold aria-[current=page]:underline underline-offset-4"
                  }
                  onClick={() => setOpenPath(null)}
                >
                  {name}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </motion.nav>
    </motion.header>
  );
}
