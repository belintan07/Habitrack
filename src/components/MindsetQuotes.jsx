import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, Shuffle } from "lucide-react";

const MINDSET_CARDS = [
  {
    id: "victory",
    image: "/images/mindset-victory.jpg",
    alt: "Original minimalist athletic illustration of a victorious back-view stride on a warm cream background",
    tag: "Consistency",
    quote: "Show up on the ordinary days. The trophy is only the receipt for months nobody watched.",
    author: "HABITRACK · Daily Standard"
  },
  {
    id: "focus",
    image: "/images/mindset-focus.jpg",
    alt: "Original minimalist editorial illustration of an athlete recovering between sets on a warm cream background",
    tag: "Discipline",
    quote: "Breath steady, ego quiet, next rep earned. Fatigue fades faster than regret.",
    author: "HABITRACK · Recovery Mindset"
  },
  {
    id: "noise",
    image: "/images/mindset-noise.jpg",
    alt: "Original minimalist poster illustration of a faceless athlete cupping hands to ears in a plain crimson top on a warm cream background",
    tag: "Focus",
    quote: "Turn down the noise outside until the only voice left is the promise you made to yourself.",
    author: "HABITRACK · Iron Week"
  }
];

const EXTRA_QUOTES = [
  "One missed day is an accident; skipping the comeback is a choice.",
  "You do not rise to your goals — you repeat what you protect every morning.",
  "Discipline feels heavy before the session and light for the rest of the day."
];

const gridVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } }
};

export default function MindsetQuotes() {
  const [spotIdx, setSpotIdx] = useState(0);
  const [spin, setSpin] = useState(0);

  const cycleSpotlight = () => {
    setSpotIdx((prev) => (prev + 1) % EXTRA_QUOTES.length);
    setSpin((s) => s + 180);
  };

  return (
    <motion.section
      id="mindset-wall"
      aria-label="Daily mindset quotes on light background"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-[#141212]/12 bg-[#FBF7F2] text-[#141212] p-5 sm:p-7 shadow-cardDark"
    >
      {/* Header on crisp light cream paper */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B10D28]">
            Mindset Wall · Light Editorial
          </div>
          <div className="font-display-num text-3xl sm:text-4xl leading-none tracking-wide text-[#141212] mt-1">
            TRAIN THE MIND FIRST
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={cycleSpotlight}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#141212] hover:bg-[#B10D28] text-[#FBF7F2] text-xs font-bold transition-colors touch-target"
        >
          <motion.span
            animate={{ rotate: spin }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="inline-flex"
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.span>
          <span>Next Quote</span>
        </motion.button>
      </div>

      {/* Featured Spotlight Strip */}
      <div className="mb-5 rounded-2xl border border-[#141212]/10 bg-white px-5 py-4 flex items-start gap-3 overflow-hidden min-h-[60px]">
        <Quote className="w-5 h-5 text-[#B10D28] shrink-0 mt-0.5" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <motion.p
            key={spotIdx}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="text-sm sm:text-base font-semibold text-[#141212] leading-relaxed"
          >
            &ldquo;{EXTRA_QUOTES[spotIdx]}&rdquo;
          </motion.p>
        </AnimatePresence>
      </div>

      {/* 3 Illustrated Light-BG Quote Cards */}
      <motion.div
        variants={gridVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {MINDSET_CARDS.map((card) => (
          <motion.article
            key={card.id}
            variants={cardVariants}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            className="group rounded-2xl overflow-hidden border border-[#141212]/12 bg-white flex flex-col shadow-sm hover:shadow-xl transition-shadow"
          >
            <div className="aspect-[3/4] bg-[#FBF7F2] overflow-hidden border-b border-[#141212]/10">
              <img
                src={card.image}
                alt={card.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>

            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#B10D28]/10 text-[#B10D28] text-[10px] font-bold uppercase tracking-[0.14em]">
                  {card.tag}
                </span>
                <p className="text-sm font-semibold text-[#141212] leading-relaxed mt-2.5">
                  &ldquo;{card.quote}&rdquo;
                </p>
              </div>
              <div className="pt-2.5 border-t border-[#141212]/10 text-[11px] font-bold uppercase tracking-[0.1em] text-[#7E630C]">
                {card.author}
              </div>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </motion.section>
  );
}
