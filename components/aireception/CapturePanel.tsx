import { AnimatePresence, motion } from "framer-motion";
import { summary, URGENCY_LABEL, type Captured, type Urgency } from "./script";
import { formatTime, type Call } from "./useCall";

const URGENCY_STYLE: Record<Urgency, string> = {
  low: "bg-status-nominal/10 text-foreground",
  medium: "bg-primary/10 text-primary",
  high: "bg-status-warning/10 text-foreground",
  urgent: "bg-status-critical/10 text-status-critical",
};

const FIELDS: { key: keyof Captured; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "company", label: "Company" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "message", label: "Message" },
  { key: "urgency", label: "Urgency" },
];

/** What the business sees: details filling in during the call, then the summary email. */
export default function CapturePanel({ call }: { call: Call }) {
  const { phase, captured, company, completed, messages, seconds } = call;
  return (
    <div className="space-y-5 lg:sticky lg:top-28">
      <div className="rounded-2xl border border-divider bg-background overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-divider bg-surface">
          <p className="text-sm font-medium text-foreground">Live capture</p>
          <span className="text-[10px] uppercase tracking-widest text-subtle">
            {phase === "live" ? "Recording details" : completed ? "Complete" : "Waiting for a call"}
          </span>
        </div>
        <dl className="divide-y divide-divider">
          {FIELDS.map(({ key, label }) => {
            const asked = key in captured;
            const value = captured[key];
            return (
              <div key={key} className="flex items-start gap-4 px-5 py-3 text-sm">
                <dt className="w-20 shrink-0 text-subtle">{label}</dt>
                <dd className="flex-1 min-w-0 flex items-start justify-between gap-3">
                  <AnimatePresence mode="wait">
                    {asked ? (
                      <motion.span
                        key={String(value)}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`break-words ${value ? "text-foreground font-medium" : "text-subtle italic"}`}
                      >
                        {key === "urgency" && value ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${URGENCY_STYLE[value as Urgency]}`}
                          >
                            {URGENCY_LABEL[value as Urgency]}
                          </span>
                        ) : (
                          (value as string) || "Not given"
                        )}
                      </motion.span>
                    ) : (
                      <span className="h-4 w-24 rounded bg-surface" aria-hidden />
                    )}
                  </AnimatePresence>
                  {asked && (
                    <span className="text-status-nominal" aria-hidden>
                      ✓
                    </span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="rounded-2xl border border-divider bg-background overflow-hidden"
          >
            <div className="flex items-center gap-2 px-5 py-3 border-b border-divider bg-surface">
              <span className="h-2 w-2 rounded-full bg-status-nominal" />
              <p className="text-sm font-medium text-foreground">Email delivered to the business</p>
              <span className="ml-auto text-xs text-subtle">just now</span>
            </div>
            <div className="p-5 text-sm">
              <p className="text-xs text-subtle mb-1">Subject</p>
              <p className="font-medium text-foreground mb-4">
                {captured.urgency === "urgent" ? "[URGENT] " : ""}New message from {captured.name}
              </p>
              <p className="text-muted leading-relaxed">{summary(captured, company)}</p>
              <p className="mt-4 pt-3 border-t border-divider text-xs text-subtle">
                Full transcript attached · {messages.length} turns · {formatTime(seconds)}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!completed && (
        <p className="text-sm text-muted leading-relaxed px-1">
          This is what lands with you. As the caller talks, the receptionist pulls out each detail. When the call ends,
          you get a summary email and the transcript, with the most urgent calls flagged at the top.
        </p>
      )}
      <p className="text-xs text-subtle px-1">
        A scripted simulation that runs in your browser. The live receptionist holds the same conversation by phone,
        using natural speech.
      </p>
    </div>
  );
}
