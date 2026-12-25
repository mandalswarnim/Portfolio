import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import {
  BUSINESSES,
  greeting,
  greetingVoice,
  respond,
  suggestions,
  voiceBusiness,
  type Captured,
  type Step,
} from "./script";
import { useVoice } from "./useVoice";
import type { Clip } from "./voice";

type Phase = "idle" | "ringing" | "live" | "ended";
type Message = { role: "ai" | "caller"; text: string };
type Control = "input" | "retry" | "call";

export type Call = ReturnType<typeof useCall>;

/**
 * State and flow of one simulated call: idle → ringing → live → ended → idle.
 * What the receptionist says next is decided by respond() in script.ts.
 */
export function useCall() {
  const [bizId, setBizId] = useState(BUSINESSES[0].id);
  const [customName, setCustomName] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState<Step>("name");
  const [messages, setMessages] = useState<Message[]>([]);
  const [captured, setCaptured] = useState<Captured>({});
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [seconds, setSeconds] = useState(0);

  const biz = BUSINESSES.find((b) => b.id === bizId) ?? BUSINESSES[0];
  const company = customName.trim() || biz.defaultName;
  const bizVoice = voiceBusiness(biz, company);

  const inputRef = useRef<HTMLElement | null>(null);
  // The panels swap as the call moves on, so focus would fall to <body>. This names the
  // control that should take focus when it next mounts (a callback ref does the focusing).
  const focusNext = useRef<Control | null>(null);
  const controlRef = (name: Control) => (el: HTMLElement | null) => {
    if (name === "input") inputRef.current = el;
    if (el && focusNext.current === name) {
      focusNext.current = null;
      el.focus({ preventScroll: true });
    }
  };

  // Every delay in the call goes through later(), so hanging up or leaving cancels them all.
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const { voiceOn, speak, stopVoice, prepareVoice, toggleVoice, toggleVoiceInCall } = useVoice(later);

  useEffect(() => {
    if (phase !== "live") return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const aiSay = (text: string, clips: Clip[], then?: (spoken: boolean) => void) => {
    setTyping(true);
    later(
      () => {
        setTyping(false);
        setMessages((m) => [...m, { role: "ai", text }]);
        speak(clips, then);
      },
      700 + Math.min(text.length * 6, 900),
    );
  };

  const start = () => {
    track("demo_started", { business: bizId, custom: customName.trim() ? "yes" : "no" });
    timers.current.forEach(clearTimeout);
    setMessages([]);
    setCaptured({});
    setStep("name");
    setSeconds(0);
    setPhase("ringing");
    focusNext.current = "input";
    const greetClips = greetingVoice(bizVoice);
    prepareVoice(greetClips[0]);
    later(() => {
      setPhase("live");
      aiSay(greeting(company), greetClips);
    }, 2200);
  };

  const hangUp = (completed: boolean) => {
    timers.current.forEach(clearTimeout);
    setTyping(false);
    if (!completed) stopVoice();
    setPhase("ended");
    focusNext.current = "retry";
    if (completed) track("demo_completed", { business: bizId });
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing || phase !== "live" || step === "closing") return;
    setInput("");
    // Suggestion chips disappear once used; keep keyboard focus in the reply box.
    inputRef.current?.focus({ preventScroll: true });
    setMessages((m) => [...m, { role: "caller", text }]);
    const turn = respond(step, text, captured, company, bizVoice);
    if (turn.update) setCaptured((c) => ({ ...c, ...turn.update }));
    setStep(turn.next);
    aiSay(
      turn.reply,
      turn.voice,
      // Hang up once the goodbye has been spoken, or after a reading pause when muted.
      turn.next === "closing" ? (spoken) => later(() => hangUp(true), spoken ? 900 : 3800) : undefined,
    );
  };

  const reset = () => {
    stopVoice();
    focusNext.current = "call";
    setPhase("idle");
    setMessages([]);
    setCaptured({});
  };

  return {
    // Business being called
    biz,
    setBizId,
    customName,
    setCustomName,
    company,
    // Progress
    phase,
    step,
    messages,
    captured,
    typing,
    seconds,
    chips: phase === "live" && !typing && step !== "closing" ? suggestions(step, biz, captured) : [],
    completed: phase === "ended" && step === "closing",
    // Reply box
    input,
    setInput,
    // Actions
    start,
    send,
    hangUp,
    reset,
    voiceOn,
    toggleVoice,
    toggleVoiceInCall,
    /** Ref for a control that takes focus when its panel appears. */
    controlRef,
  };
}

export const formatTime = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
