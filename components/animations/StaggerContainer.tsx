"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

import { stagger } from "./tokens";
import useReveal from "./useReveal";

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export default function StaggerContainer({ children, className = "", staggerDelay = stagger }: StaggerContainerProps) {
  const reveal = useReveal();
  return (
    <motion.div
      {...reveal}
      variants={{ visible: { transition: { staggerChildren: staggerDelay } } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
