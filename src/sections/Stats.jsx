import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { gsap } from "gsap";
import useGitHubContributions from "../hooks/useGitHubContributions";
import useLeetCodeStats from "../hooks/useLeetCodeStats";

/* ─── Heatmap color palette ─── */
const HEATMAP_COLORS = [
  "rgba(26,10,20,0.04)",
  "rgba(212,96,122,0.25)",
  "rgba(212,96,122,0.45)",
  "rgba(212,96,122,0.65)",
  "rgba(212,96,122,0.9)",
];
const MONTH_LABELS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* ─── Animated counter hook ─── */
function useAnimatedCounter(target, duration = 2000) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const animate = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          setValue(Math.round((1 - Math.pow(1 - progress, 3)) * target));
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration]);

  return { value, ref };
}

/* ─── Heatmap cell ─── */
function HeatmapCell({ x, y, level, date, count, cellSize }) {
  const [hovered, setHovered] = useState(false);
  return (
    <g
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ cursor: "pointer" }}
    >
      <rect x={x} y={y} width={cellSize - 2} height={cellSize - 2} rx={2} fill={HEATMAP_COLORS[level]}
        style={{ transition: "fill 0.2s ease" }}
      />
      {hovered && (
        <>
          <rect x={x - 1} y={y - 1} width={cellSize} height={cellSize} rx={3}
            fill="none" stroke="#d4607a" strokeWidth={1.5} style={{ pointerEvents: "none" }}
          />
          <g style={{ pointerEvents: "none" }}>
            <rect x={x + cellSize / 2 - 32} y={y - 32} width={64} height={24} rx={4} fill="#1a0a14" />
            <text x={x + cellSize / 2} y={y - 16} textAnchor="middle" fill="white"
              fontSize={9} fontFamily="PPEditorialNew" letterSpacing={0.5}>
              {count} {count === 1 ? "contrib" : "contribs"}
            </text>
          </g>
        </>
      )}
    </g>
  );
}

/* ─── Stat card ─── */
function StatCard({ label, solved, total, color, mousePos, sectionRef }) {
  const cardRef = useRef(null);
  const { value, ref: counterRef } = useAnimatedCounter(solved, 2200);
  const percent = total > 0 ? (solved / total) * 100 : 0;

  useEffect(() => {
    if (!cardRef.current || !mousePos.current || !sectionRef.current) return;
    const sectionRect = sectionRef.current.getBoundingClientRect();
    const cx = sectionRect.left + sectionRect.width / 2;
    const cy = sectionRect.top + sectionRect.height / 2;
    const dx = mousePos.current.x - cx;
    const dy = mousePos.current.y - cy;
    gsap.to(cardRef.current, {
      rotateY: (dx / sectionRect.width) * 4,
      rotateX: -(dy / sectionRect.height) * 4,
      duration: 0.6,
      ease: "power2.out",
    });
  });

  return (
    <div
      ref={cardRef}
      className="relative overflow-hidden rounded-sm border border-[rgba(26,10,20,0.08)] bg-[rgba(26,10,20,0.02)] p-4 md:p-6"
      style={{ perspective: "600px", transformStyle: "preserve-3d" }}
    >
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: color, transformOrigin: "left", transform: `scaleX(${percent / 100})`, transition: "transform 1.5s cubic-bezier(0.22,1,0.36,1)" }} />
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-[11px] tracking-[0.18em] uppercase text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>{label}</span>
        <span className="text-[10px] text-[rgba(26,10,20,0.25)]" style={{ fontFamily: "PPEditorialNew" }}>{solved}/{total}</span>
      </div>
      <div ref={counterRef} className="flex items-baseline gap-2 mb-4">
        <span className="text-[clamp(36px,4vw,52px)] leading-none text-[#1a0a14]" style={{ fontFamily: "Compacta" }}>{value}</span>
        <span className="text-[13px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>solved</span>
      </div>
      <div className="w-full h-[3px] bg-[rgba(26,10,20,0.06)] rounded-sm overflow-hidden">
        <div className="h-full rounded-sm" style={{ width: `${percent}%`, background: color, transition: "width 1.8s cubic-bezier(0.22,1,0.36,1)" }} />
      </div>
      <div className="absolute bottom-2 right-2 w-[18px] h-[18px] rounded-full flex items-center justify-center" style={{ border: `1px solid ${color}33` }}>
        <div className="w-[6px] h-[6px] rounded-full opacity-50" style={{ background: color }} />
      </div>
    </div>
  );
}

/* ─── Magnetic orb ─── */
function MagneticOrb({ mousePos }) {
  const orbRef = useRef(null);
  useEffect(() => {
    if (!orbRef.current || !mousePos.current) return;
    gsap.to(orbRef.current, { x: mousePos.current.x, y: mousePos.current.y, duration: 1.2, ease: "power3.out" });
  });
  return (
    <div ref={orbRef} className="fixed w-[280px] h-[280px] rounded-full pointer-events-none z-[1]"
      style={{ background: "radial-gradient(circle, rgba(212,96,122,0.06) 0%, transparent 70%)", transform: "translate(-50%, -50%)", mixBlendMode: "multiply" }}
    />
  );
}

/* ═══ MAIN STATS SECTION ═══ */
export default function Stats() {
  const sectionRef = useRef(null);
  const heatmapRef = useRef(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const smoothMouse = useRef({ x: 0, y: 0 });
  const rafRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const isInView = useInView(sectionRef, { once: true, amount: 0.1 });

  const gh = useGitHubContributions();
  const lc = useLeetCodeStats();

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const onMove = (e) => { mousePos.current = { x: e.clientX, y: e.clientY }; };
    const loop = () => {
      const lerp = (a, b, t) => a + (b - a) * t;
      smoothMouse.current.x = lerp(smoothMouse.current.x, mousePos.current.x, 0.08);
      smoothMouse.current.y = lerp(smoothMouse.current.y, mousePos.current.y, 0.08);
      rafRef.current = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove);
    rafRef.current = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(rafRef.current); };
  }, [isMobile]);

  useEffect(() => {
    if (isMobile || !heatmapRef.current) return;
    const onMove = (e) => {
      if (!heatmapRef.current) return;
      const rect = heatmapRef.current.getBoundingClientRect();
      const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      heatmapRef.current.querySelectorAll("[data-depth]").forEach((el) => {
        const d = parseFloat(el.dataset.depth);
        gsap.to(el, { x: rx * d * 8, y: ry * d * 5, duration: 0.8, ease: "power2.out" });
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [isMobile]);

  const weeks = gh.weeks || [];
  const CELL_SIZE = 13;
  const CELL_GAP = 3;
  const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
  const totalSolvedCounter = useAnimatedCounter(lc.totalSolved, 2500);

  const svgInnerW = weeks.length * (CELL_SIZE + CELL_GAP) + 30;
  const svgInnerH = 7 * (CELL_SIZE + CELL_GAP) + 20;

  const charVariant = {
    hidden: { opacity: 0, y: 50, skewX: 6 },
    visible: (i) => ({
      opacity: 1, y: 0, skewX: 0,
      transition: { delay: i * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <>
      <MagneticOrb mousePos={smoothMouse} />

      <section
        id="stats"
        ref={sectionRef}
        className="w-full relative bg-white overflow-visible"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='400' height='400' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")`,
          minHeight: "100vh",
        }}
      >
        <div className="max-w-8xl mx-auto px-4 md:px-12 py-20 md:py-24 relative z-10">

          {/* ── Section header ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="mb-12 md:mb-16"
          >
            <div className="flex items-center gap-2.5 mb-5 text-[10px] tracking-[0.2em] uppercase text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>
              <div className="w-5 h-px bg-[rgba(26,10,20,0.3)]" />
              Activity & Problem Solving
            </div>

            <h2 style={{ fontFamily: "Compacta", fontSize: "clamp(48px, 8vw, 120px)", color: "#1a0a14", lineHeight: 0.88, fontWeight: 700, marginBottom: 8 }}>
              {"CODE IN".split("").map((ch, i) => (
                <motion.span key={i} custom={i} variants={charVariant} initial="hidden" animate={isInView ? "visible" : "hidden"} className="inline-block">
                  {ch === " " ? "\u00a0" : ch}
                </motion.span>
              ))}
            </h2>
            <div className="relative inline-block">
              <h2 style={{ fontFamily: "Compacta", fontSize: "clamp(48px, 8vw, 120px)", color: "#1a0a14", lineHeight: 0.88, fontWeight: 700 }}>
                {"MOTION".split("").map((ch, i) => (
                  <motion.span key={i} custom={i + 8} variants={charVariant} initial="hidden" animate={isInView ? "visible" : "hidden"} className="inline-block">
                    {ch === " " ? "\u00a0" : ch}
                  </motion.span>
                ))}
              </h2>
              <motion.span
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                animate={isInView ? { clipPath: "inset(0 0% 0 0)" } : {}}
                transition={{ delay: 0.8, duration: 1, ease: [0.77, 0, 0.18, 1] }}
                className="absolute top-[15%] left-[8%] pointer-events-none italic"
                style={{ fontFamily: "FleurDeLeah", color: "#d4607a", fontSize: "clamp(32px, 5vw, 64px)" }}
              >
                live data
              </motion.span>
            </div>
          </motion.div>

          {/* ── Main grid ── */}
          <div className="grid gap-10 md:gap-12" style={{ gridTemplateColumns: isMobile ? "1fr" : "1.4fr 1fr", alignItems: "start" }}>

            {/* ── LEFT: GitHub Heatmap ── */}
            <motion.div
              ref={heatmapRef}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3, duration: 0.7 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 style={{ fontFamily: "Compacta", fontSize: "clamp(18px, 2.5vw, 26px)", color: "#1a0a14", marginBottom: 4 }}>
                    GitHub Contributions
                  </h3>
                  <p className="text-[11px] tracking-[0.12em] text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>
                    @{gh.username} — {gh.total.toLocaleString()} contributions in the last year
                  </p>
                </div>
                {gh.streak.current > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 border border-[rgba(212,96,122,0.3)]">
                    <div className="w-[7px] h-[7px] rounded-full bg-[#d4607a]" />
                    <span className="text-[10px] tracking-[0.12em] text-[#1a0a14]" style={{ fontFamily: "PPEditorialNew" }}>
                      {gh.streak.current} day streak
                    </span>
                  </div>
                )}
              </div>

              {gh.loading ? (
                <div className="flex items-center justify-center gap-2.5 h-[180px] bg-[rgba(26,10,20,0.03)] border border-dashed border-[rgba(212,96,122,0.25)]">
                  <div className="w-3.5 h-3.5 border-2 border-[rgba(212,96,122,0.3)] border-t-[#d4607a] rounded-full animate-spin" />
                  <span className="text-xs tracking-[0.1em] text-[rgba(26,10,20,0.45)]" style={{ fontFamily: "PPEditorialNew" }}>Loading contributions...</span>
                </div>
              ) : gh.error ? (
                <div className="flex flex-col items-center justify-center gap-2 h-[180px] bg-[rgba(212,96,122,0.04)] border border-[rgba(212,96,122,0.18)]">
                  <span className="text-sm text-[#d4607a]" style={{ fontFamily: "Compacta" }}>GitHub API unavailable</span>
                  <span className="text-[10px] tracking-[0.08em] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>@{gh.username} · check back later</span>
                </div>
              ) : (
                <div className="overflow-hidden pb-2">
                  <svg
                    viewBox={`0 0 ${svgInnerW} ${svgInnerH}`}
                    width="100%"
                    preserveAspectRatio="xMinYMin meet"
                    style={{ display: "block" }}
                  >
                    {DAY_LABELS.map((label, i) => (
                      <text key={i} x={0} y={i * (CELL_SIZE + CELL_GAP) + CELL_SIZE + 16} fill="rgba(26,10,20,0.35)" fontSize={9} fontFamily="PPEditorialNew" letterSpacing={0.5}>{label}</text>
                    ))}
                    {weeks.map((week, wi) => {
                      if (wi === 0 || (wi > 0 && week[0]?.date?.split("-")[1] !== weeks[wi - 1][0]?.date?.split("-")[1])) {
                        const monthIdx = parseInt(week[0]?.date?.split("-")[1], 10) - 1;
                        return (
                          <text key={`m-${wi}`} x={28 + wi * (CELL_SIZE + CELL_GAP)} y={10} fill="rgba(26,10,20,0.35)" fontSize={9} fontFamily="PPEditorialNew" letterSpacing={0.5}>
                            {MONTH_LABELS[monthIdx]}
                          </text>
                        );
                      }
                      return null;
                    })}
                    <g data-depth="0.15">
                      {weeks.map((week, wi) =>
                        week.map((day, di) => (
                          <HeatmapCell key={day.date} x={28 + wi * (CELL_SIZE + CELL_GAP)} y={di * (CELL_SIZE + CELL_GAP) + 16}
                            level={day.level} date={day.date} count={day.count} cellSize={CELL_SIZE} />
                        ))
                      )}
                    </g>
                  </svg>
                  <div className="flex items-center gap-2 mt-3 justify-end">
                    <span className="text-[9px] tracking-[0.08em] text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>Less</span>
                    {HEATMAP_COLORS.map((c, i) => (
                      <div key={i} className="rounded-sm" style={{ width: 11, height: 11, background: c }} />
                    ))}
                    <span className="text-[9px] tracking-[0.08em] text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>More</span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* ── RIGHT: LeetCode Stats ── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.5, duration: 0.7 }}
            >
              <div className="mb-4">
                <h3 style={{ fontFamily: "Compacta", fontSize: "clamp(18px, 2.5vw, 26px)", color: "#1a0a14", marginBottom: 4 }}>
                  LeetCode Progress
                </h3>
                <p className="text-[11px] tracking-[0.12em] text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>
                  @{lc.username} — Problem solving journey
                </p>
              </div>

              {lc.loading ? (
                <div className="flex flex-col items-center justify-center gap-2.5 h-[300px] bg-[rgba(26,10,20,0.03)] border border-dashed border-[rgba(212,96,122,0.25)]">
                  <div className="w-3.5 h-3.5 border-2 border-[rgba(212,96,122,0.3)] border-t-[#d4607a] rounded-full animate-spin" />
                  <span className="text-xs tracking-[0.1em] text-[rgba(26,10,20,0.45)]" style={{ fontFamily: "PPEditorialNew" }}>Loading stats...</span>
                </div>
              ) : lc.error ? (
                <div className="flex flex-col items-center justify-center gap-2 h-[300px] bg-[rgba(212,96,122,0.04)] border border-[rgba(212,96,122,0.18)]">
                  <span className="text-sm text-[#d4607a]" style={{ fontFamily: "Compacta" }}>LeetCode API unavailable</span>
                  <span className="text-[10px] tracking-[0.08em] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>@{lc.username} · stats may be cached</span>
                </div>
              ) : (
                <>
                  <div className="relative overflow-hidden rounded-sm border border-[rgba(26,10,20,0.08)] bg-[rgba(26,10,20,0.02)] p-5 md:p-8 mb-4">
                    <div className="absolute -top-5 -right-5 w-[100px] h-[100px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(212,96,122,0.08) 0%, transparent 70%)" }} />
                    <span className="text-[10px] tracking-[0.2em] uppercase text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>
                      Total Problems Solved
                    </span>
                    <div className="flex items-baseline gap-3 mt-2">
                      <span ref={totalSolvedCounter.ref} className="text-[clamp(48px,6vw,72px)] leading-none text-[#1a0a14]" style={{ fontFamily: "Compacta" }}>
                        {totalSolvedCounter.value}
                      </span>
                      <span className="text-sm text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>
                        / {lc.totalQuestions} problems
                      </span>
                    </div>
                    <div className="w-full h-[4px] bg-[rgba(26,10,20,0.06)] rounded-sm mt-4 overflow-hidden">
                      <div className="h-full rounded-sm" style={{ width: `${lc.totalPercent}%`, background: "linear-gradient(90deg, #22c55e, #eab308, #ef4444)", transition: "width 2s cubic-bezier(0.22,1,0.36,1)" }} />
                    </div>
                    <span className="text-[10px] text-[rgba(26,10,20,0.3)] tracking-[0.08em] mt-1.5 block" style={{ fontFamily: "PPEditorialNew" }}>
                      {lc.totalPercent}% completion rate
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <StatCard label="Easy" solved={lc.easySolved} total={lc.easyTotal} color="#22c55e" mousePos={smoothMouse} sectionRef={sectionRef} />
                    <StatCard label="Medium" solved={lc.mediumSolved} total={lc.mediumTotal} color="#eab308" mousePos={smoothMouse} sectionRef={sectionRef} />
                    <StatCard label="Hard" solved={lc.hardSolved} total={lc.hardTotal} color="#ef4444" mousePos={smoothMouse} sectionRef={sectionRef} />
                  </div>

                  {/* Contest Rating Card */}
                  {lc.contestRating > 0 && (
                    <div className="mt-3 relative overflow-hidden rounded-sm border border-[rgba(26,10,20,0.08)] bg-[rgba(26,10,20,0.02)] p-4 md:p-5">
                      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: "linear-gradient(90deg, #8b5cf6, #d4607a)", transformOrigin: "left", transform: `scaleX(${Math.min(lc.contestRating / 2000, 1)})`, transition: "transform 1.5s cubic-bezier(0.22,1,0.36,1)" }} />
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] tracking-[0.18em] uppercase text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>Contest Rating</span>
                        <span className="text-[10px] text-[rgba(26,10,20,0.25)]" style={{ fontFamily: "PPEditorialNew" }}>{lc.contestsAttended} contests</span>
                      </div>
                      <div className="flex items-baseline gap-3">
                        <span className="text-[clamp(32px,4vw,48px)] leading-none text-[#1a0a14]" style={{ fontFamily: "Compacta" }}>
                          {lc.contestRating}
                        </span>
                        <span className="text-[11px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>
                          top {lc.topPercentage}%
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </div>

          {/* ── Bottom accent ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-16 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-[rgba(26,10,20,0.08)] pt-5"
          >
            <span className="text-[10px] tracking-[0.15em] text-[rgba(26,10,20,0.28)]" style={{ fontFamily: "PPEditorialNew" }}>
              DSA × MACHINE LEARNING × SYSTEM DESIGN
            </span>
            <div className="flex gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-sm" style={{ width: i === 2 ? 20 : 6, height: 2, background: i === 2 ? "#d4607a" : "rgba(26,10,20,0.18)" }} />
              ))}
            </div>
            <span className="text-[10px] tracking-[0.15em] text-[rgba(26,10,20,0.28)]" style={{ fontFamily: "PPEditorialNew" }}>
              LIVE DATA
            </span>
          </motion.div>
        </div>
      </section>
    </>
  );
}
