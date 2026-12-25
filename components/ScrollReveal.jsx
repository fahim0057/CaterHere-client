"use client";
import { motion } from "motion/react";
import { Children } from "react";

export default function ScrollReveal({ children }) {
  return (
    <main>
      {Children.map(children, (section, i) =>
        i === 0 ? (
          section // the hero already has its own animation
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {section}
          </motion.div>
        )
      )}
    </main>
  );
}