"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import BookingButton from "@/components/BookingButton";
import Honeypot from "@/components/Honeypot";
import styles from "@/components/animate-ui/editorial/contact.module.css";
import Sequence from "@/components/animate-ui/editorial/Sequence";
import { Enter, MaskLines, Step } from "@/components/animate-ui/editorial/Step";
import Chapters from "@/components/home/Chapters";
import {
  arrow,
  btnAccent,
  btnDark,
  btnOutlineDark,
  btnOutlineLight,
  CHARCOAL,
  CREAM,
  display,
  Eyebrow,
  PageHero,
} from "@/components/PageSections";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "@/lib/site";
import { inputClass, labelClass, useEnquiryForm } from "@/lib/contact-client";

const contactLinks = [
  {
    label: "Email",
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    label: "Phone",
    value: "+44 7585 345010",
    href: "tel:+447585345010",
  },
  {
    label: "Location",
    value: "London, United Kingdom",
    href: null,
  },
  {
    label: "GitHub",
    value: "github.com/mandalswarnim",
    href: GITHUB_URL,
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/swarnim-mandal",
    href: LINKEDIN_URL,
  },
];

export default function Contact() {
  const { form, status, error, handleChange, handleSubmit } = useEnquiryForm(
    { name: "", email: "", subject: "", message: "", website: "" },
    "contact",
    ({ name, email, subject, message }) => ({ name, email, subject, message }),
  );

  // The hook empties the fields after a successful send. Resetting the form as well
  // tells the browser they are untouched, before it can paint them :user-invalid.
  const formRef = useRef<HTMLFormElement>(null);
  useLayoutEffect(() => {
    if (status === "success") formRef.current?.reset();
  }, [status]);

  return (
    <Chapters initial={CREAM}>
      <PageHero
        eyebrow="Contact · Replies within 24 hours"
        lines={["Let’s work", "together"]}
        lead={
          <Enter as="span" delay={0.3} className="block">
            Open to junior and graduate software, backend and AI engineering roles, freelance projects, and AI
            Receptionist enquiries. I typically respond within 24 hours.
          </Enter>
        }
      >
        <Enter delay={0.38} className="flex">
          <a href={`mailto:${CONTACT_EMAIL}`} className={btnDark}>
            {CONTACT_EMAIL} {arrow}
          </a>
        </Enter>
        <Enter delay={0.44} className="flex empty:hidden">
          <BookingButton source="contact" label="Book a 20-minute call" className={btnOutlineDark} />
        </Enter>
      </PageHero>

      {/* ── Body ─────────────────────────────────────────── */}
      <section data-bg={CREAM} className="pb-28">
        <div className="mx-auto max-w-6xl px-6">
          {/* On screen at load the block rises once; further down, the sequences take over. */}
          <Enter delay={0.3} className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            {/* Left: contact details */}
            <Sequence>
              <div className="border-t border-charcoal/15">
                {contactLinks.map((item, i) => (
                  <Step key={item.label} i={i} className="flex flex-col gap-1.5 border-b border-charcoal/15 py-6">
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-subtle">{item.label}</span>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="break-words text-lg font-semibold text-charcoal transition-colors hover:text-primary"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <span className="text-lg font-semibold text-charcoal">{item.value}</span>
                    )}
                  </Step>
                ))}
              </div>
            </Sequence>

            {/* Right: form */}
            <Sequence>
              <Step i={1}>
                <form
                  ref={formRef}
                  aria-busy={status === "sending"}
                  onSubmit={handleSubmit}
                  className="relative space-y-5 rounded-[2rem] border border-charcoal/10 bg-white p-8 shadow-[0_24px_48px_-32px_rgba(30,30,30,0.35)] md:p-10"
                >
                  <h2 className={`${display} mb-2 text-3xl text-charcoal`}>Send a message</h2>
                  <Honeypot id="website" value={form.website} onChange={handleChange} />
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className={styles.field}>
                      <label htmlFor="name" className={labelClass}>
                        Name
                      </label>
                      <div className={styles.control}>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          autoComplete="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          maxLength={100}
                          placeholder="Your name"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="email" className={labelClass}>
                        Email
                      </label>
                      <div className={styles.control}>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={handleChange}
                          required
                          placeholder="your@email.com"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="subject" className={labelClass}>
                      Subject
                    </label>
                    <div className={styles.control}>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        required
                        maxLength={200}
                        placeholder="What's this about?"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="message" className={labelClass}>
                      Message
                    </label>
                    <div className={styles.control}>
                      <textarea
                        id="message"
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        required
                        maxLength={5000}
                        rows={7}
                        placeholder="Tell me about your project or idea..."
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button type="submit" disabled={status === "sending"} className={`${btnDark} disabled:opacity-50`}>
                      {status === "sending" ? "Sending…" : "Send message"}
                    </button>

                    <p role="status" aria-live="polite" className="text-sm">
                      {status === "success" && (
                        <span className={`text-primary ${styles.message}`}>
                          Message sent — I&apos;ll be in touch soon.
                        </span>
                      )}
                      {status === "error" && <span className={`text-status-critical ${styles.message}`}>{error}</span>}
                    </p>
                  </div>
                </form>
              </Step>
            </Sequence>
          </Enter>
        </div>
      </section>

      {/* ── Closing ──────────────────────────────────────── */}
      <section data-bg={CHARCOAL} className="py-28">
        <div className="mx-auto max-w-6xl px-6">
          <Sequence>
            <Step>
              <Eyebrow light>Prefer to look around first?</Eyebrow>
            </Step>
            <h2 className={`mb-10 ${display} text-5xl text-white md:text-7xl`}>
              <MaskLines lines={["See what", "I’ve built"]} i={1} />
            </h2>
            <Step i={3} className="flex flex-wrap gap-3">
              <Link href="/work" className={btnAccent}>
                View my work {arrow}
              </Link>
              <Link href="/ai-receptionist" className={btnOutlineLight}>
                Try the AI Receptionist
              </Link>
            </Step>
          </Sequence>
        </div>
      </section>
    </Chapters>
  );
}
