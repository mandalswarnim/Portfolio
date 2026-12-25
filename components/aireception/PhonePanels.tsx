import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { MuteIcon, PhoneIcon, SpeakerIcon } from "./icons";
import { BUSINESSES } from "./script";
import { formatTime, type Call } from "./useCall";

// The screens inside the phone. TryMe.tsx picks one by call phase.

/** Before a call: choose a business, then press call. */
export function IdlePanel({ call }: { call: Call }) {
  const { biz, setBizId, customName, setCustomName, company, start, voiceOn, toggleVoice, controlRef } = call;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col px-6 pt-6 pb-8"
    >
      <p className="text-xs uppercase tracking-widest text-subtle mb-3">1 · Choose a business</p>
      <div className="grid grid-cols-2 gap-2 mb-6">
        {BUSINESSES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBizId(b.id)}
            aria-pressed={b.id === biz.id}
            className={`rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
              b.id === biz.id
                ? "border-primary bg-primary/5 text-foreground"
                : "border-divider text-muted hover:border-foreground/30"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      <label htmlFor="tryme-name" className="text-xs uppercase tracking-widest text-subtle mb-3">
        2 · Or use your business name
      </label>
      <input
        id="tryme-name"
        value={customName}
        onChange={(e) => setCustomName(e.target.value.slice(0, 40))}
        placeholder={biz.defaultName}
        className="rounded-xl border border-divider bg-surface px-4 py-3 text-sm text-foreground placeholder:text-subtle focus:border-primary"
      />

      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <p className="text-sm text-muted mb-1">You&apos;re the customer. Call</p>
        <p className="font-serif text-2xl font-bold text-foreground mb-8 px-2 leading-tight">{company}</p>
        <button
          ref={controlRef("call")}
          type="button"
          onClick={start}
          className="group relative flex h-20 w-20 items-center justify-center rounded-full bg-status-nominal text-white shadow-lg transition-transform hover:scale-105"
          aria-label={`Try me: call ${company}`}
        >
          <span className="absolute inset-0 rounded-full bg-status-nominal/40 motion-safe:animate-ping" />
          <PhoneIcon className="relative w-8 h-8" />
        </button>
        <p className="mt-4 text-sm font-medium text-foreground">Try me</p>
        <button type="button" onClick={toggleVoice} className="mt-3 text-xs text-subtle hover:text-foreground">
          Voice {voiceOn ? "on" : "off"} — tap to {voiceOn ? "mute" : "unmute"}
        </button>
      </div>
    </motion.div>
  );
}

export function RingingPanel({ company }: { company: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col items-center justify-center text-center px-6"
    >
      <div className="relative mb-8 flex h-28 w-28 items-center justify-center">
        {[0, 0.5, 1].map((d) => (
          <motion.span
            key={d}
            className="absolute inset-0 rounded-full border-2 border-primary/40"
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, delay: d }}
          />
        ))}
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface border border-divider font-serif text-3xl font-bold text-primary">
          {company[0]?.toUpperCase()}
        </span>
      </div>
      <p className="font-serif text-2xl font-bold text-foreground mb-2">{company}</p>
      <p className="text-sm text-muted">Calling… no one&apos;s free to answer</p>
    </motion.div>
  );
}

/** The conversation. Stays up after the call ends, with the reply bar swapped for the next actions. */
export function LivePanel({ call }: { call: Call }) {
  const { company, phase, seconds, messages, typing, voiceOn, toggleVoiceInCall } = call;

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col min-h-0">
      <div className="flex items-center gap-3 px-5 py-3 border-b border-divider">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface border border-divider font-serif font-bold text-primary">
          {company[0]?.toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{company}</p>
          <p className="flex items-center gap-1.5 text-xs text-subtle">
            <span
              className={`h-1.5 w-1.5 rounded-full ${phase === "live" ? "bg-status-nominal animate-pulse" : "bg-subtle"}`}
            />
            {phase === "live" ? `AI receptionist · ${formatTime(seconds)}` : `Call ended · ${formatTime(seconds)}`}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleVoiceInCall}
          className="rounded-full border border-divider p-2 text-muted hover:text-foreground"
          aria-label={voiceOn ? "Mute voice" : "Unmute voice"}
        >
          {voiceOn ? <SpeakerIcon className="w-4 h-4" /> : <MuteIcon className="w-4 h-4" />}
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3" aria-live="polite">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex ${m.role === "caller" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "caller" ? "bg-primary text-white rounded-br-md" : "bg-surface text-foreground rounded-bl-md"
              }`}
            >
              <span className="sr-only">{m.role === "ai" ? "Receptionist: " : "You: "}</span>
              {m.text}
            </div>
          </motion.div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <span className="sr-only">Receptionist is replying…</span>
            <div aria-hidden className="flex items-end gap-[3px] rounded-2xl rounded-bl-md bg-surface px-4 py-3 h-9">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-primary/60"
                  animate={{ height: [4, 14, 6, 12, 4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {phase === "live" ? <ReplyBar call={call} /> : <EndedBar call={call} />}
    </motion.div>
  );
}

function ReplyBar({ call }: { call: Call }) {
  const { step, typing, chips, input, setInput, send, hangUp, controlRef } = call;
  return (
    <div className="border-t border-divider px-4 pt-3 pb-4 space-y-3">
      <div className="flex flex-wrap gap-2 min-h-[34px]">
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => send(c)}
            className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
          >
            {c}
          </button>
        ))}
        {chips.length > 0 && step !== "confirm" && (
          <button
            type="button"
            onClick={() => send("Am I talking to a real person?")}
            className="rounded-full border border-divider px-3 py-1.5 text-xs text-muted hover:text-foreground transition-colors"
          >
            Are you a real person?
          </button>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          ref={controlRef("input")}
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, 160))}
          placeholder="Or type your own reply…"
          // readOnly, not disabled: a disabled input drops keyboard focus mid-call.
          readOnly={typing || step === "closing"}
          aria-disabled={typing || step === "closing"}
          className="flex-1 min-w-0 rounded-full border border-divider bg-surface px-4 py-2.5 text-sm text-foreground placeholder:text-subtle focus:border-primary aria-disabled:opacity-60"
          aria-label="Your reply"
        />
        <button
          type="button"
          onClick={() => hangUp(false)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-status-critical text-white hover:opacity-90"
          aria-label="End call"
        >
          <PhoneIcon className="w-4 h-4 rotate-[135deg]" />
        </button>
      </form>
    </div>
  );
}

function EndedBar({ call }: { call: Call }) {
  const { reset, controlRef } = call;
  return (
    <div className="border-t border-divider px-4 py-4 flex gap-2">
      <button
        ref={controlRef("retry")}
        type="button"
        onClick={reset}
        className="flex-1 rounded-full border border-divider py-2.5 text-sm font-medium text-foreground hover:border-foreground/40"
      >
        Try another call
      </button>
      <a
        href="#enquire"
        className="flex-1 rounded-full bg-foreground py-2.5 text-center text-sm font-medium text-background hover:bg-foreground/80"
      >
        Get this for my line
      </a>
    </div>
  );
}
