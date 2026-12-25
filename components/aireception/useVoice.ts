import { useCallback, useEffect, useRef, useState } from "react";
import { ALL_CLIPS, clipUrl, type Clip } from "./voice";

/** Pause between sentence clips, so a multi-clip reply flows like natural speech. */
const CLIP_GAP_MS = 140;

/**
 * Start (and immediately pause) a muted clip inside the click gesture, which
 * Safari/iOS require before they allow later, timer-driven play() calls.
 */
function unlockAudio(existing: HTMLAudioElement | null, src: string) {
  const audio = existing ?? new Audio();
  audio.src = src;
  audio.muted = true;
  audio
    .play()
    .then(() => audio.pause())
    .catch(() => {})
    .finally(() => {
      audio.muted = false;
    });
  return audio;
}

/**
 * Plays the receptionist's recorded clips. `later` is the call's own timer, so
 * the gaps between clips are cancelled along with everything else in the call.
 */
export function useVoice(later: (fn: () => void, ms: number) => void) {
  const [voiceOn, setVoiceOn] = useState(true);
  // speak() runs from timers, so it reads the current setting from a ref.
  const voiceOnRef = useRef(voiceOn);
  useEffect(() => {
    voiceOnRef.current = voiceOn;
  }, [voiceOn]);

  // One audio element plays every clip; `playback` identifies the reply being
  // spoken so a stopped reply's queued clips are dropped.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playback = useRef<{ done?: (spoken: boolean) => void } | null>(null);

  /** Stop speaking. With `finish`, still run the reply's completion callback. */
  const stopVoice = useCallback((finish = false) => {
    const current = playback.current;
    playback.current = null;
    audioRef.current?.pause();
    if (finish) current?.done?.(true);
  }, []);

  useEffect(() => () => stopVoice(), [stopVoice]);

  /** Play a reply's clips back to back; `done(spoken)` runs once they finish. */
  const speak = (clips: Clip[], done?: (spoken: boolean) => void) => {
    const audio = audioRef.current;
    playback.current = null;
    if (!voiceOnRef.current || !audio || clips.length === 0) {
      done?.(false);
      return;
    }
    const token = { done };
    playback.current = token;
    let i = 0;
    const next = () => {
      if (playback.current !== token) return;
      if (i >= clips.length) {
        playback.current = null;
        done?.(true);
        return;
      }
      audio.src = clipUrl(clips[i++]);
      audio.onended = () => later(next, CLIP_GAP_MS);
      audio.onerror = next;
      audio.play().catch(() => {
        // Autoplay refused — carry on silently with the transcript.
        if (playback.current !== token) return;
        playback.current = null;
        done?.(false);
      });
    };
    next();
  };

  /** Get audio ready for a new call. Must run inside the click that starts it. */
  const prepareVoice = (firstClip: Clip) => {
    if (!voiceOn) return;
    audioRef.current = unlockAudio(audioRef.current, clipUrl(firstClip));
    // Warm the cache so replies start without a network gap (~0.9 MB in all).
    ALL_CLIPS.forEach((c) => fetch(clipUrl(c)).catch(() => {}));
  };

  /** Mute or unmute before a call. */
  const toggleVoice = () => setVoiceOn((v) => !v);

  /** Mute or unmute during a call; muting cuts the current reply short. */
  const toggleVoiceInCall = () => {
    if (voiceOn) stopVoice(true);
    // A call started muted has no audio element yet; this click is the
    // user gesture Safari needs to create one.
    else if (!audioRef.current) audioRef.current = unlockAudio(null, clipUrl(ALL_CLIPS[0]));
    toggleVoice();
  };

  return { voiceOn, speak, stopVoice, prepareVoice, toggleVoice, toggleVoiceInCall };
}
