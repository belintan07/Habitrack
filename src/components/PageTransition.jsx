import React from "react";
import { motion } from "framer-motion";

/**
 * Animates only GPU-composited properties: transform, opacity, and filter.
 * Supports three presets: "slide" | "blur" | "curtain", reversing direction on back navigation.
 */
export default function PageTransition({ children, preset = "slide", direction = 1 }) {
  const ease = [0.22, 1, 0.36, 1];

  if (preset === "blur") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 1.03, filter: "blur(8px)" }}
        transition={{ duration: 0.32, ease }}
        className="w-full"
      >
        {children}
      </motion.div>
    );
  }

  if (preset === "curtain") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.28, ease }}
        className="relative w-full"
      >
        {/* Elite Red Curtain Sweep (GPU transform only) */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 1, transformOrigin: direction >= 0 ? "right center" : "left center" }}
          animate={{ scaleX: 0, transformOrigin: direction >= 0 ? "right center" : "left center" }}
          exit={{ scaleX: 1, transformOrigin: direction >= 0 ? "left center" : "right center" }}
          transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-50 pointer-events-none"
          style={{
            background:
              "linear-gradient(120deg, #0D0D0F 0%, #8B0A1E 45%, #C8102E 85%, #D4AF37 100%)"
          }}
        />
        {children}
      </motion.div>
    );
  }

  // Default: Slide & Fade (direction-aware: forward enters from right, back enters from left)
  const shift = direction >= 0 ? 48 : -48;
  return (
    <motion.div
      initial={{ opacity: 0, x: shift }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -shift }}
      transition={{ duration: 0.3, ease }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}
