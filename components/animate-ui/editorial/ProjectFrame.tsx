import Image from "next/image";
import { Shot, Step, zoomHost } from "./Step";
import styles from "./project.module.css";

/** Put on the element holding both a project's links and its <ProjectFrame>: using a link also lights the frame. */
export const projectScope = styles.project;
/** Project card on a light chapter: hover and keyboard focus share a firmer outline and stronger tags. */
export const projectCard = styles.card;
export const projectTag = styles.tag;

/**
 * Project screenshot in browser chrome, for dark chapters. Place inside a
 * <Sequence>: the frame rises at beat `i`, then the image unveils within it.
 */
export default function ProjectFrame({
  src,
  alt,
  url,
  note,
  sizes,
  i = 0,
}: {
  src: string;
  alt: string;
  url: string;
  note?: string;
  sizes: string;
  i?: number;
}) {
  return (
    <Step i={i}>
      <div
        className={`${styles.frame} ${zoomHost} overflow-hidden rounded-2xl border bg-white/5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]`}
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-3 truncate font-mono text-[11px] text-white/80">{url}</span>
          {note && (
            <span className="ml-auto shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80">
              {note}
            </span>
          )}
        </div>
        <div className={`${styles.media} relative aspect-[16/10] overflow-hidden`}>
          <Shot i={i + 2}>
            <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
          </Shot>
        </div>
      </div>
    </Step>
  );
}
