"use client";

import { AnimatePresence } from "framer-motion";
import CapturePanel from "./CapturePanel";
import { IdlePanel, LivePanel, RingingPanel } from "./PhonePanels";
import { formatTime, useCall } from "./useCall";

/**
 * "Try me" call simulator: a phone the visitor can call, beside what the business receives.
 * script.ts decides the dialogue, voice.ts lists the recorded clips, useCall.ts runs the
 * call and useVoice.ts plays the audio.
 */
export default function TryMe() {
  const call = useCall();
  const { phase } = call;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
      {/* ── Phone ─────────────────────────────────────────── */}
      <div className="relative mx-auto w-full max-w-[420px]">
        <div className="rounded-[2.75rem] bg-foreground p-2.5 shadow-[0_30px_80px_-30px_rgba(28,22,18,0.55)]">
          <div className="relative rounded-[2.25rem] bg-background overflow-hidden h-[640px] flex flex-col">
            {/* Status bar */}
            <div className="flex items-center justify-between px-7 pt-3 pb-1 text-[11px] font-medium text-foreground">
              <span>{phase === "live" ? formatTime(call.seconds) : "9:41"}</span>
              <span className="h-5 w-24 rounded-full bg-foreground" aria-hidden />
              <span className="tracking-widest">●●●</span>
            </div>

            <AnimatePresence mode="wait">
              {phase === "idle" && <IdlePanel key="idle" call={call} />}
              {phase === "ringing" && <RingingPanel key="ringing" company={call.company} />}
              {(phase === "live" || phase === "ended") && <LivePanel key="live" call={call} />}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ── What the business sees ────────────────────────── */}
      <CapturePanel call={call} />
    </div>
  );
}
