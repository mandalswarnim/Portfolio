"use client";

import { motion } from "framer-motion";
import { ReactNode, useEffect, useState } from "react";

// True until the first page has mounted. The server never runs effects, so it always
// renders the first-load (visible) state and the HTML never ships with opacity: 0.
let firstLoad = true;

/**
 * Soft fade + rise applied to every client-side route change (mounted via app/template.tsx).
 * The first page shows immediately, so its content can paint before JavaScript loads.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const [animate] = useState(() => !firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);

  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
