"use client";
import { MotionConfig, motion } from "motion/react";

export default function Template({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        {children}
      </motion.div>
    </MotionConfig>
  );
}