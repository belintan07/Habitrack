import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const COLORS = ["#C8102E", "#D4AF37", "#F5E6D3", "#E11D3B", "#F1D279"];

export default function ConfettiBurst({ triggerKey }) {
  const pieces = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 70 + (i % 4) * 32;
    return {
      id: `${triggerKey}-${i}`,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist - 40,
      rot: (i % 2 === 0 ? 1 : -1) * (160 + i * 18),
      color: COLORS[i % COLORS.length]
    };
  });

  return (
    <AnimatePresence>
      {triggerKey > 0 && (
        <div
          key={triggerKey}
          aria-hidden="true"
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden"
        >
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
              animate={{ opacity: 0, x: p.x, y: p.y, scale: 0.45, rotate: p.rot }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: p.color }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
