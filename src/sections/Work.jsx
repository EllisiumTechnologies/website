import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import GridDistortion from "../components/GridDistortion";

import img1 from "../assets/project1img1.png";
import img2 from "../assets/project1img2.png";
import img4 from "../assets/project2img1.png";
import img5 from "../assets/project2img2.png";
import img6 from "../assets/project3img1.png";
import img7 from "../assets/project3img2.png";

// ─── Project data ──────────────────────────────────────────────────────────
const PROJECTS = [
  {
    number: "01",
    name: "1Earth Properties",
    category: "Modern Real Estate Platform",
    description:
      "A real estate platform built for clarity — property discovery that feels effortless.",
    image: img1,
    detail: img2,
    url: "https://oneearthproperties.co.in/",
  },
  {
    number: "02",
    name: "Auremont",
    category: "Narrative-Driven Real Estate",
    description: "Every development told as a story, not a spec sheet.",
    image: img4,
    detail: img5,
    url: "https://auremont.vercel.app/",
  },
  {
    number: "03",
    name: "Learnkins",
    category: "Interactive Learning Platform",
    description:
      "Where kids learn through play, and progress is something you can actually see.",
    image: img6,
    detail: img7,
    url: "https://learnkins.com/",
  },
];

const EASE = [0.22, 1, 0.36, 1];

// ─── Animation variants ────────────────────────────────────────────────────
const imageVariants = {
  enter: (dir) => ({ opacity: 0, scale: 1.12, x: dir > 0 ? 48 : -48 }),
  center: { opacity: 1, scale: 1, x: 0, transition: { duration: 1, ease: EASE } },
  exit: (dir) => ({
    opacity: 0,
    scale: 1.03,
    x: dir > 0 ? -48 : 48,
    transition: { duration: 0.5, ease: EASE },
  }),
};

const kenBurns = {
  initial: { scale: 1 },
  animate: { scale: 1.09, transition: { duration: 8, ease: "linear" } },
};

const textStagger = {
  enter: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } },
  center: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } },
  exit: {},
};

const fadeUp = {
  enter: { opacity: 0, y: 22 },
  center: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.3 } },
};

// Curtain reveal — a clip-path wipe instead of a per-letter animation
const curtain = {
  enter: { clipPath: "inset(0 0 100% 0)" },
  center: { clipPath: "inset(0 0 0% 0)", transition: { duration: 0.75, ease: EASE } },
  exit: { clipPath: "inset(0 0 0% 0)", opacity: 0, transition: { duration: 0.25 } },
};

// ─── Component ──────────────────────────────────────────────────────────────
const Work = ({ isReady = true }) => {
  const [[index, direction], setSlide] = useState([0, 0]);
  const touchX = useRef(null);
  const reduceMotion = useReducedMotion();
  const total = PROJECTS.length;
  const project = PROJECTS[index];

  const goTo = useCallback(
    (nextIndex) => {
      setSlide(([current]) => {
        const dir = nextIndex > current ? 1 : -1;
        const wrapped = (nextIndex + total) % total;
        return [wrapped, dir];
      });
    },
    [total]
  );

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // Touch swipe
  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(delta) > 50) {
      delta < 0 ? next() : prev();
    }
    touchX.current = null;
  };

  return (
    <section
      id="work"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#1A0A14]"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Background slide (image + Ken Burns + overlay) ── */}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={project.number}
          custom={direction}
          variants={imageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="absolute inset-0"
        >
          <motion.div
            variants={reduceMotion ? {} : kenBurns}
            initial="initial"
            animate="animate"
            className="absolute inset-0"
          >
            <GridDistortion
              imageSrc={project.image}
              grid={70}
              mouse={0.1}
              strength={0.14}
              relaxation={0.9}
              className="h-full w-full object-cover"
            />
          </motion.div>

          {/*
            Legibility fix: a much stronger, taller gradient — nearly opaque
            behind the text zone (bottom ~60% on mobile, left ~55% on desktop)
            and only clearing up in the untouched corner of the photo. This is
            tuned to guarantee contrast regardless of how bright the source
            image is, not just a light tint.
          */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, rgba(10,4,8,0.96) 0%, rgba(10,4,8,0.85) 30%, rgba(10,4,8,0.45) 55%, rgba(10,4,8,0.1) 75%, rgba(10,4,8,0) 100%)",
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none hidden md:block"
            style={{
              background:
                "linear-gradient(to right, rgba(10,4,8,0.85) 0%, rgba(10,4,8,0.55) 30%, rgba(10,4,8,0.1) 55%, rgba(10,4,8,0) 70%)",
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* ── Top bar: eyebrow + numbered index + progress rule ── */}
      <div className="absolute top-0 left-0 right-0 z-20 px-6 md:px-14 pt-6 md:pt-8 flex items-center justify-between">
        <p
          style={{ fontFamily: "PPEditorialNew" }}
          className="text-[0.65rem] md:text-xs uppercase tracking-[0.3em] text-white"
        >
          Featured Work
        </p>
        <p
          style={{ fontFamily: "PPEditorialNew" }}
          className="text-[0.65rem] md:text-xs tracking-[0.2em] text-white"
        >
          {project.number} — {String(total).padStart(2, "0")}
        </p>
      </div>
      <div className="absolute top-14 md:top-16 left-0 right-0 z-20 h-px bg-white/20 mx-6 md:mx-14">
        <motion.div
          className="h-full bg-[#d4607a]"
          initial={false}
          animate={{ width: `${((index + 1) / total) * 100}%` }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </div>

      {/* ── Main text block ── */}
      <div className="absolute inset-0 z-20 flex items-end md:items-center">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={project.number + "-text"}
            custom={direction}
            variants={textStagger}
            initial="enter"
            animate="center"
            exit="exit"
            className="px-6 md:px-14 pb-28 md:pb-0 w-full md:max-w-3xl"
          >
            <motion.p
              variants={fadeUp}
              style={{ fontFamily: "PPEditorialNew" }}
              className="text-white text-xs md:text-sm uppercase tracking-[0.25em] mb-3 md:mb-5"
            >
              {project.category}
            </motion.p>

            <motion.h1
              variants={curtain}
              style={{ fontFamily: "Compacta", textShadow: "0 2px 24px rgba(0,0,0,0.35)" }}
              className="text-white font-extrabold leading-[0.85] text-[clamp(3rem,11vw,8.5rem)] mb-5 md:mb-7"
            >
              {project.name}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              style={{ fontFamily: "PPEditorialNew" }}
              className="text-white/90 text-base md:text-lg max-w-md leading-relaxed mb-6 md:mb-8"
            >
              {project.description}
            </motion.p>

            <motion.a
              variants={fadeUp}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white text-sm md:text-base font-serif border-b border-white/50 pb-1 hover:border-[#d4607a] hover:text-[#d4607a] transition-colors"
            >
              View project
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M1 13L13 1M13 1H4M13 1V10"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.a>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Floating detail image ── */}
      <div className="hidden md:block absolute bottom-10 right-14 z-20 w-40 h-52 rounded-md overflow-hidden border border-white/25 shadow-2xl -rotate-3">
        <AnimatePresence mode="wait">
          <motion.img
            key={project.number + "-detail"}
            src={project.detail}
            alt={`${project.name} detail`}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>
      </div>

      {/* ── Prev / next arrows ── */}
      <button
        onClick={prev}
        aria-label="Previous project"
        className="absolute z-30 top-1/2 -translate-y-1/2 left-3 md:left-6 h-11 w-11 md:h-12 md:w-12 rounded-full border border-white/30 bg-black/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/40 hover:border-white/60 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M10 2L4 8L10 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        onClick={next}
        aria-label="Next project"
        className="absolute z-30 top-1/2 -translate-y-1/2 right-3 md:right-6 h-11 w-11 md:h-12 md:w-12 rounded-full border border-white/30 bg-black/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/40 hover:border-white/60 transition-colors"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M6 2L12 8L6 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* ── Index rail: jump straight to any project ── */}
      <div className="absolute z-30 bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-14 md:top-1/2 md:-translate-y-1/2 md:bottom-auto flex md:flex-col gap-4 md:gap-6 items-center">
        {PROJECTS.map((p, i) => (
          <button
            key={p.number}
            onClick={() => goTo(i)}
            className="group flex items-center gap-2"
            aria-label={`Go to ${p.name}`}
          >
            <span
              style={{ fontFamily: "PPEditorialNew" }}
              className={`text-xs tracking-widest transition-colors ${
                i === index ? "text-[#d4607a]" : "text-white/50 group-hover:text-white/80"
              }`}
            >
              {p.number}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                i === index ? "h-1.5 w-6 bg-[#d4607a]" : "h-1.5 w-1.5 bg-white/50 group-hover:bg-white/80"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
};

export default Work;