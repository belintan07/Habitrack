import React from "react";
import { Check, X, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const PALETTE = [
  { name: "Elite Red", token: "eliteRed", hex: "#C8102E", role: "Primary actions, streak fills, diagonal 7 spine", text: "text-cream" },
  { name: "Deep Red", token: "deepRed", hex: "#8B0A1E", role: "Gradients, active hover states, depth bars", text: "text-cream" },
  { name: "Cream", token: "cream", hex: "#F5E6D3", role: "Primary display & body ink on dark", text: "text-charcoal" },
  { name: "Charcoal", token: "charcoal", hex: "#0D0D0F", role: "Default dark performance canvas", text: "text-cream" },
  { name: "Championship Gold", token: "gold", hex: "#D4AF37", role: "7-day streak badge, levels, achievements", text: "text-charcoal" }
];

const ICONS = [
  { file: "icon-16.png", size: "16×16" },
  { file: "icon-32.png", size: "32×32" },
  { file: "icon-180.png", size: "180×180 (iOS)" },
  { file: "icon-192.png", size: "192×192" },
  { file: "icon-512.png", size: "512×512" },
  { file: "icon-maskable-512.png", size: "512×512 Maskable" }
];

export default function BrandGuidePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/settings"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Settings</span>
        </Link>
        <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-eliteRed">
          Original Identity System
        </div>
        <h1 className="font-display-num text-5xl sm:text-6xl leading-[0.95] text-[var(--text)] tracking-[0.03em] mt-1">
          HABITRACK <span className="text-gold">BRAND GUIDE</span>
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-2 max-w-2xl">
          An original geometric numeral “7” formed by ascending habit-streak bars and an abstract flexed-athlete silhouette. Zero third-party names, faces, club crests, or sponsor logos.
        </p>
      </div>

      {/* Primary Lockups */}
      <section aria-label="Logo variants" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-3xl border border-[var(--border)] bg-charcoal p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
            logo-full.svg · Primary Horizontal Lockup
          </div>
          <img
            src="/brand/logo-full.svg"
            alt="HABITRACK full logo lockup"
            className="w-full max-w-lg h-auto my-2"
          />
          <div className="text-xs text-cream/65">Minimum width: 140px · Clear space: 1× width of a single streak bar.</div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-3xl border border-[var(--border)] bg-charcoal p-5 flex flex-col items-center justify-center gap-3">
            <img src="/brand/logo-mark.svg" alt="HABITRACK logo mark" className="w-24 h-24" />
            <span className="text-[11px] font-semibold text-cream/80">logo-mark.svg</span>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-paper p-5 flex flex-col items-center justify-center gap-3 text-charcoal">
            <img
              src="/brand/logo-mono.svg"
              alt="HABITRACK monochrome logo"
              className="w-24 h-24"
            />
            <span className="text-[11px] font-semibold text-charcoal/80">logo-mono.svg</span>
          </div>
          <div className="col-span-2 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img src="/brand/favicon.svg" alt="HABITRACK favicon" className="w-10 h-10 rounded-lg" />
              <div>
                <div className="text-sm font-bold text-[var(--text)]">favicon.svg</div>
                <div className="text-xs text-[var(--text-muted)]">Simplified 3-bar geometry for 16–32px clarity.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Merged Profile Sub-Logo Showcase (JPG Static + Animated GIF + Animated SVG) */}
      <section
        aria-label="Merged profile sub-logo"
        className="rounded-3xl border border-gold/40 bg-gradient-to-br from-charcoal via-[#1C080C] to-charcoal p-6 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
              Profile Sub-Logo · Inspired Style Only
            </div>
            <div className="font-display-num text-3xl sm:text-4xl text-cream tracking-wide mt-0.5">
              MERGED &ldquo;H&rdquo; TRACKER + &ldquo;7&rdquo; ATHLETE EMBLEM
            </div>
            <p className="text-xs text-cream/75 mt-1 max-w-2xl leading-relaxed">
              Combines the ascending pill-bar habit graph with the deep red, cream, gold, and bold &ldquo;7&rdquo; silhouette style — using an anonymous geometric figure with zero celebrity name, photo, club crest, &ldquo;CR7&rdquo;, or sponsor marks. Standard JPEG (.jpg) is static-only and cannot animate, so animated GIF and SVG files are also included.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              file: "/brand/profile-sub-logo.gif",
              name: "profile-sub-logo.gif",
              badge: "Animated GIF (Looping)",
              note: "16-frame 256×256 looping badge with crimson halo, sheen sweep & orbiting gold arc."
            },
            {
              file: "/brand/profile-sub-logo.jpg",
              name: "profile-sub-logo.jpg",
              badge: "Static JPG (640×640)",
              note: "High-res static JPEG for platforms requiring .jpg (JPEG format does not support animation)."
            },
            {
              file: "/brand/profile-sub-logo-animated.svg",
              name: "profile-sub-logo-animated.svg",
              badge: "Animated Vector SVG",
              note: "Infinite-scale 60fps SVG honoring prefers-reduced-motion."
            }
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-cream/15 bg-charcoal/80 p-5 flex flex-col items-center text-center gap-3"
            >
              <img
                src={item.file}
                alt={item.badge}
                className="w-32 h-32 rounded-full object-cover border-2 border-gold/50 shadow-gold bg-charcoal"
              />
              <span className="px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold text-[10px] font-bold uppercase tracking-wider">
                {item.badge}
              </span>
              <div className="text-xs font-bold text-cream">{item.name}</div>
              <p className="text-[11px] text-cream/70 leading-relaxed">{item.note}</p>
              <a
                href={item.file}
                download={item.name}
                className="mt-auto px-4 py-2 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-xs font-bold transition-colors touch-target inline-flex items-center justify-center"
              >
                Download
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Color Palette */}
      <section aria-label="Color palette" className="flex flex-col gap-3">
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
          Performance Palette
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PALETTE.map((c) => (
            <div
              key={c.token}
              className="rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
            >
              <div
                className={`h-24 p-4 flex flex-col justify-between ${c.text}`}
                style={{ backgroundColor: c.hex }}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">
                  {c.token}
                </span>
                <span className="font-display-num text-2xl tracking-wider tabular-nums">
                  {c.hex}
                </span>
              </div>
              <div className="p-3.5">
                <div className="text-sm font-bold text-[var(--text)]">{c.name}</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5 leading-snug">{c.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography Specimens */}
      <section
        aria-label="Typography specimens"
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold mb-2">
            Display · Bebas Neue / Oswald
          </div>
          <div className="font-display-num text-5xl leading-none text-[var(--text)] tracking-wide">
            IRON WEEK 07
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-2">
            Hero titles, poster numerals, section stamps, and KPI readouts.
          </p>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed mb-2">
            Body / UI · Inter
          </div>
          <div className="text-base font-semibold text-[var(--text)] leading-snug">
            Built for daily athletic consistency across phone, tablet, and desktop.
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-2">
            400/500/600/700 weights for checklists, forms, and accessible UI copy.
          </p>
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold mb-2">
            Data · tabular-nums
          </div>
          <div className="font-display-num text-4xl text-gold tabular-nums tracking-wider">
            01:30 · 78.4 KG · 142%
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-2">
            Aligned columns so rest timers, counters, and metric tables never jitter.
          </p>
        </div>
      </section>

      {/* Icon Suite, OG Image & Splash */}
      <section aria-label="Exported PNG assets" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
            Open Graph Social Preview (1200×630)
          </div>
          <img
            src="/brand/og-image.png"
            alt="HABITRACK Open Graph social share preview"
            loading="lazy"
            className="w-full h-auto rounded-2xl border border-[var(--border)]"
          />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
            {ICONS.map((ic) => (
              <div
                key={ic.file}
                className="rounded-xl border border-[var(--border)] bg-charcoal p-2.5 flex flex-col items-center gap-2 text-center"
              >
                <img
                  src={`/brand/${ic.file}`}
                  alt={ic.size}
                  loading="lazy"
                  className="w-10 h-10 object-contain rounded"
                />
                <span className="text-[10px] font-semibold text-cream/75 leading-tight">
                  {ic.size}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col items-center gap-3">
          <div className="self-start text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
            Mobile Splash Screen (1080×1920)
          </div>
          <img
            src="/brand/splash-screen.png"
            alt="HABITRACK mobile splash screen"
            loading="lazy"
            className="h-80 w-auto rounded-2xl border border-[var(--border)] shadow-cardDark"
          />
        </div>
      </section>

      {/* Dos & Don'ts */}
      <section aria-label="Usage guidelines" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-emerald-500/35 bg-[var(--surface)] p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 mb-3">
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Do</span>
          </div>
          <ul className="space-y-2 text-xs text-[var(--text-muted)] leading-relaxed list-disc pl-5">
            <li>Place full lockups on Charcoal (#0D0D0F) or Deep Red gradients with crisp cream contrast.</li>
            <li>Keep `icon-maskable-512.png` centered inside the 66% Android adaptive safe zone.</li>
            <li>Preserve 1× bar-width clear space around the emblem and wordmark.</li>
          </ul>
        </div>
        <div className="rounded-3xl border border-eliteRed/40 bg-[var(--surface)] p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-eliteRed mb-3">
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Don&apos;t</span>
          </div>
          <ul className="space-y-2 text-xs text-[var(--text-muted)] leading-relaxed list-disc pl-5">
            <li>Stretch, skew, rotate, or recolor the mark outside the approved palette.</li>
            <li>Add heavy drop shadows or busy photo backgrounds behind `logo-full.svg`.</li>
            <li>Pair the emblem with third-party club crests, real-athlete photos, or sponsor marks.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
