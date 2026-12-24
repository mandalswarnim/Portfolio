"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

import { distance, duration, ease } from "./tokens";
import useReveal from "./useReveal";

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  direction?: "up" | "down" | "left" | "right";
  className?: string;
}

export default function FadeIn({ children, delay = 0, direction = "up", className = "" }: FadeInProps) {
  const reveal = useReveal();
  const axis = direction === "up" || direction === "down" ? "y" : "x";
  const offset = direction === "down" || direction === "right" ? -distance.reveal : distance.reveal;

  return (
    <motion.div
      {...reveal}
      variants={{
        hidden: { opacity: 0, [axis]: offset },
        visible: { opacity: 1, x: 0, y: 0, transition: { duration: duration.reveal, delay, ease } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
