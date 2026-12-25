"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "@/components/animate-ui/editorial/portrait.module.css";
import usePointerDrift from "@/components/animate-ui/editorial/usePointerDrift";
import useSequence from "@/components/animate-ui/editorial/useSequence";
import { SRC, startAsciiPortrait } from "@/components/hero/asciiPortrait";

/**
 * Home hero portrait: a short clip of Swarnim turning to camera, played once
 * and held on its last frame, rendered live as glowing ASCII on a canvas. A "decode lens" follows the cursor (or drifts on its own
 * on touch screens) and reveals the real footage underneath. Characters
 * scramble into place on load, with the odd scanline glitch. Visitors who
 * prefer reduced motion get the plain still.
 *
 * The card settles in with CSS (portrait.module.css) and leans a few pixels
 * toward the mouse. The border light and scan bar make one pass with the intro,
 * then rest: only the ASCII itself keeps moving.
 *
 * This file is the markup and wiring; hero/asciiPortrait.ts runs the live layers.
 */

// Not the shared useReducedMotion: its server value is `true`, which would hold the canvas back until after hydration.
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/**
 * `active` is false while the card is hidden behind another chapter's card (it stays
 * on screen at opacity 0 there), so the draw loop and the clip stop rather than
 * rendering frames nobody can see.
 */
export default function HeroPortrait({ active = true }: { active?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const controls = useRef<{ start: () => void; stop: () => void } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  // Only decides whether the canvas runs. The markup is the same either way and CSS
  // picks the still or the live layers, so there is no hydration mismatch or flash.
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
  const [hovering, setHovering] = useState(false);

  useSequence(ref);
  const drift = usePointerDrift(ref, active);

  useEffect(() => {
    // `reduced` is still the server's value on the first run after hydration.
    if (reduced || window.matchMedia(REDUCED).matches) return;

    const portrait = startAsciiPortrait({
      stage: stageRef.current!,
      canvas: canvasRef.current!,
      video: videoRef.current!,
      ring: ringRef.current!,
      scan: scanRef.current!,
      isActive: () => activeRef.current,
    });
    controls.current = portrait;
    return () => {
      controls.current = null;
      portrait.destroy();
    };
  }, [reduced]);

  useEffect(() => {
    activeRef.current = active;
    if (active) controls.current?.start();
    else controls.current?.stop();
  }, [active]);

  // Video shows only inside the lens; the ASCII canvas shows everywhere else.
  const lensMask = "radial-gradient(circle var(--lr) at var(--lx) var(--ly), #000 55%, transparent 100%)";
  const asciiMask = "radial-gradient(circle var(--lr) at var(--lx) var(--ly), transparent 45%, #000 100%)";

  return (
    <div ref={ref} className={`${styles.parallax} relative max-w-md mx-auto lg:ml-auto`}>
      <motion.div style={drift} className="relative">
        <div className={styles.card}>
          {/* Soft blue glow behind the card */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(closest-side,rgba(45,95,163,0.45),transparent)] blur-2xl"
          />

          {/* Gradient border, turned once by the intro */}
          <div className="relative rounded-2xl p-px overflow-hidden shadow-[0_30px_80px_-24px_rgba(20,40,80,0.7)]">
            <div
              ref={ringRef}
              aria-hidden
              className="absolute -inset-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,#5AA0FF_60deg,transparent_120deg,transparent_200deg,#2D5FA3_260deg,transparent_320deg)]"
            />

            <div
              ref={stageRef}
              onPointerEnter={() => setHovering(true)}
              onPointerLeave={() => setHovering(false)}
              className="relative aspect-[4/5] rounded-[15px] overflow-hidden bg-[#06080C] cursor-crosshair"
              style={{ ["--lx" as string]: "50%", ["--ly" as string]: "40%", ["--lr" as string]: "0px" }}
            >
              {/* Reduced motion: the plain still. Lazy, so it is never fetched while display: none. */}
              <Image
                src={`${SRC}.jpg`}
                alt="Swarnim Mandal"
                fill
                loading="lazy"
                sizes="(min-width: 640px) 448px, 100vw"
                className="hidden object-cover motion-reduce:block"
              />

              <div className="motion-reduce:hidden">
                {/* Real footage (revealed through the lens) */}
                <video
                  ref={videoRef}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ maskImage: lensMask, WebkitMaskImage: lensMask }}
                  poster={`${SRC}-start.jpg`}
                  muted
                  playsInline
                  // Fetched once the card is on screen (see hero/asciiPortrait.ts), not during
                  // the initial page load: the page renders two copies, one of them display:none.
                  preload="none"
                  aria-label="Swarnim Mandal"
                >
                  <source src={`${SRC}.mp4`} type="video/mp4" />
                </video>

                <canvas
                  ref={canvasRef}
                  aria-hidden
                  className="absolute inset-0 h-full w-full [filter:drop-shadow(0_0_6px_rgba(90,160,255,0.45))]"
                  style={{ maskImage: asciiMask, WebkitMaskImage: asciiMask }}
                />

                {/* Lens ring */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute rounded-full border border-[#5AA0FF]/50 shadow-[0_0_24px_rgba(90,160,255,0.35)]"
                  style={{
                    left: "var(--lx)",
                    top: "var(--ly)",
                    width: "calc(var(--lr) * 1.5)",
                    height: "calc(var(--lr) * 1.5)",
                    transform: "translate(-50%, -50%)",
                  }}
                />

                {/* Scanlines + scan bar, parked above the frame until the intro sweeps it down once */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(0,0,0,0.28)_0px,rgba(0,0,0,0.28)_1px,transparent_1px,transparent_3px)]"
                />
                <div
                  ref={scanRef}
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-transparent via-[#5AA0FF]/10 to-transparent [translate:0_-120%]"
                />
              </div>

              {/* HUD */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 font-mono text-[10px] tracking-widest text-[#8EC1FF]/80"
              >
                {/* Corner brackets */}
                <span className="absolute left-3 top-3 h-4 w-4 border-l border-t border-[#8EC1FF]/60" />
                <span className="absolute right-3 top-3 h-4 w-4 border-r border-t border-[#8EC1FF]/60" />
                <span className="absolute left-3 bottom-3 h-4 w-4 border-l border-b border-[#8EC1FF]/60" />
                <span className="absolute right-3 bottom-3 h-4 w-4 border-r border-b border-[#8EC1FF]/60" />

                <div className="absolute left-6 top-5 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D5E] shadow-[0_0_8px_#FF4D5E]" />
                  SM//01
                </div>
                <div className="motion-reduce:hidden">
                  <div
                    className={`absolute right-6 top-5 transition-opacity duration-500 ${hovering ? "opacity-0" : "opacity-80"} hidden [@media(hover:hover)]:block`}
                  >
                    HOVER TO DECODE
                  </div>
                  <div className="absolute right-6 top-5 opacity-80 [@media(hover:hover)]:hidden">TAP TO REPLAY</div>
                </div>

                <div className="absolute left-6 bottom-5">
                  <span className={styles.tagMask}>
                    <span className={`${styles.tag} text-[11px] text-white/90`}>
                      <span className="text-[#5AA0FF]">&gt; </span>
                      AI / SOFTWARE ENGINEER
                      <span className="ml-0.5 inline-block w-[0.6em] bg-[#5AA0FF] text-transparent">_</span>
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`${styles.badge} absolute -bottom-4 -right-4 bg-background border border-divider rounded-xl px-4 py-3 shadow-sm`}
        >
          <p className="text-xs text-subtle">Based in</p>
          <p className="text-sm font-medium text-foreground">London, United Kingdom</p>
        </div>
      </motion.div>
    </div>
  );
}
