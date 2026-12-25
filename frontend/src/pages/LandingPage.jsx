import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import {
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  Server,
  LayoutTemplate,
  ShieldCheck,
  HardDrive,
  Clock,
  Layers,
  Lock,
  Check,
  BarChart3,
  CreditCard,
  Sparkles,
  UserCheck,
  Pause,
  Play,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 280, damping: 24 };

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
};

const cardPop = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: SPRING },
};

function SpindroLogo({ isDark, size = "md" }) {
  const dim = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  return (
    <motion.div
      whileHover={{ rotate: 180, scale: 1.08 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className={`${dim} rounded-xl flex items-center justify-center shadow-md shrink-0 ${
        isDark
          ? "bg-gradient-to-tr from-emerald-600 via-teal-500 to-amber-500 shadow-emerald-900/40"
          : "bg-gradient-to-tr from-pink-500 via-amber-500 to-cyan-500 shadow-pink-500/25"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={size === "sm" ? "w-4 h-4" : "w-5 h-5"}
        stroke="white"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 17L4 14L7 11" />
        <path d="M17 7L20 10L17 13" />
        <path d="M14 4L10 20" opacity="0.9" />
      </svg>
    </motion.div>
  );
}

const PIPELINE_LIST = [
  {
    id: "mock",
    tabLabel: "Frontend → Mock API",
    badge: "MODE 01 • STATEFUL MOCK ENGINE",
    accent: "emerald",
    inputLabel: "shop-frontend.zip (stripped to 14 KB)",
    endpoint: "POST /mock/a7k9p2/api/auth/register",
    routeSample: "GET  /mock/a7k9p2/api/products",
    status: "201 Created • MongoDB 24H TTL",
    description:
      "Extracts fetch/axios calls from your React or Vue archive and provisions an isolated multi-tenant REST & auth sandbox.",
  },
  {
    id: "preview",
    tabLabel: "Backend → Live UI",
    badge: "MODE 02 • SAME-ORIGIN LIVE UI",
    accent: "indigo",
    inputLabel: "taskflow-backend.zip (stripped to 9 KB)",
    endpoint: "GET  http://localhost:5000/api/tasks",
    routeSample: "POST http://localhost:5000/api/auth/login",
    status: "200 OK • Zero-Flag Loopback",
    description:
      "Parses Express controllers & Mongoose models to mount a themed React workspace wired directly to your local server.",
  },
];

export default function LandingPage() {
  const { isDark, toggleTheme } = useTheme();
  const { user, storageLimitBytes } = useAuth();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PIPELINE_LIST.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const limitMB = Math.round(
    (storageLimitBytes || 50 * 1024 * 1024) / (1024 * 1024)
  );
  const currentPipeline = PIPELINE_LIST[activeIndex];
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const dividerClass = isDark
    ? "bg-gradient-to-r from-transparent via-emerald-900/50 to-transparent"
    : "bg-gradient-to-r from-transparent via-amber-500/25 to-transparent";

  const handleManualTab = (idx) => {
    setActiveIndex(idx);
    setIsAutoPlaying(false);
  };

  return (
    <div
      className={`min-h-screen relative flex flex-col overflow-x-hidden transition-colors duration-300 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      {/* AMBIENT FESTIVAL BACKGROUND (matches MockStudio) */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          aria-hidden
          animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 opacity-[0.55]"
          style={{
            background: isDark
              ? "radial-gradient(60% 50% at 20% 20%, rgba(16,185,129,0.18), transparent 60%), radial-gradient(50% 45% at 80% 30%, rgba(245,158,11,0.14), transparent 60%), radial-gradient(45% 40% at 50% 85%, rgba(59,130,246,0.10), transparent 60%)"
              : "radial-gradient(60% 50% at 20% 20%, rgba(236,72,153,0.16), transparent 60%), radial-gradient(50% 45% at 80% 30%, rgba(245,158,11,0.16), transparent 60%), radial-gradient(45% 40% at 50% 85%, rgba(6,182,212,0.14), transparent 60%)",
            backgroundSize: "200% 200%",
          }}
        />
        {[...Array(9)].map((_, i) => (
          <motion.span
            key={i}
            aria-hidden
            className="absolute rounded-full blur-2xl"
            style={{
              width: 90 + (i % 4) * 40,
              height: 90 + (i % 4) * 40,
              left: `${(i * 13 + 7) % 95}%`,
              top: `${(i * 21 + 10) % 90}%`,
              background: isDark
                ? i % 2
                  ? "rgba(16,185,129,0.16)"
                  : "rgba(245,158,11,0.14)"
                : i % 2
                ? "rgba(236,72,153,0.14)"
                : "rgba(6,182,212,0.13)",
            }}
            animate={{ y: [0, -22, 0], x: [0, 10, 0], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 8 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
          />
        ))}
      </div>

      {/* GLASS HEADER */}
      <motion.header
        initial={{ y: -16, opacity: 1 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className={`sticky top-0 z-30 border-b backdrop-blur-xl transition-colors ${
          isDark
            ? "bg-zinc-950/60 border-emerald-900/30"
            : "bg-white/65 border-amber-500/15"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <SpindroLogo isDark={isDark} />
            <span className="text-[16px] font-bold tracking-tight">Spindro</span>
            <span
              className={`hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                isDark
                  ? "bg-emerald-950/40 border-emerald-500/25 text-emerald-300"
                  : "bg-pink-500/10 border-pink-500/20 text-pink-600"
              }`}
            >
              STUDIO
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-medium">
            {[
              { href: "#workflow", label: "Workflow" },
              { href: "#architecture", label: "Architecture" },
              { href: "#pages", label: "Workspace Pages" },
              { href: "#specifications", label: "Limits & Security" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`transition-colors ${
                  isDark
                    ? "text-zinc-400 hover:text-emerald-300"
                    : "text-slate-600 hover:text-pink-600"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <motion.button
              whileHover={{ scale: 1.08, rotate: 12 }}
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className={`p-2 rounded-xl border transition cursor-pointer ${
                isDark
                  ? "bg-black/30 border-emerald-900/50 text-zinc-300 hover:border-emerald-500/50"
                  : "bg-white/80 border-amber-500/20 text-slate-600 hover:border-pink-400"
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </motion.button>

            {user ? (
              <Link
                to="/studio/mock"
                className={`px-4 py-2 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-md ${
                  isDark
                    ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30"
                    : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 shadow-pink-500/20"
                }`}
              >
                Open Studio
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition ${
                    isDark
                      ? "text-zinc-300 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className={`px-4 py-2 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-md ${
                    isDark
                      ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30"
                      : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 shadow-pink-500/20"
                  }`}
                >
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </motion.header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 flex-1">
        {/* 1. HERO SECTION */}
        <section
          id="workflow"
          className="max-w-6xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* LEFT HERO SECTION */}
            <motion.div
              initial={{ opacity: 1, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="lg:col-span-6 space-y-6 relative z-20"
            >
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-mono tracking-wide border backdrop-blur-md ${
                  isDark
                    ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
                    : "bg-white/80 border-pink-500/25 text-pink-600"
                }`}
              >
                <motion.span
                  animate={{ rotate: [0, 18, -18, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </motion.span>
                BI-DIRECTIONAL API & UI WORKSPACE
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.08]">
                Develop Frontend & Backend{" "}
                <motion.span
                  animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                  style={{ backgroundSize: "200% auto" }}
                  className={`bg-clip-text text-transparent ${
                    isDark
                      ? "bg-gradient-to-r from-emerald-400 via-amber-300 to-teal-300"
                      : "bg-gradient-to-r from-pink-500 via-amber-500 to-cyan-500"
                  }`}
                >
                  in Parallel.
                </motion.span>
              </h1>

              <p className={`text-[15px] sm:text-base max-w-lg leading-relaxed ${mutedText}`}>
                Eliminate full-stack integration bottlenecks. Generate stateful multi-tenant
                REST & JWT mock endpoints from a frontend archive, or mount a live React
                workspace wired directly to your local Express server.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                  <Link
                    to={user ? "/studio/mock" : "/auth?mode=register"}
                    className={`laser-beam px-6 py-3 rounded-xl text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition shadow-lg ${
                      isDark
                        ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/40"
                        : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 shadow-pink-500/25"
                    }`}
                  >
                    {user ? `Continue as ${user.name}` : "Start Free Sandbox"}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>

                {!user && (
                  <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                    <Link
                      to="/auth"
                      className={`px-6 py-3 rounded-xl border font-semibold text-xs sm:text-sm backdrop-blur-md transition ${
                        isDark
                          ? "bg-black/30 border-emerald-900/50 hover:border-emerald-500/50 text-zinc-200"
                          : "bg-white/80 border-amber-500/20 hover:border-pink-400 text-slate-800"
                      }`}
                    >
                      Sign In
                    </Link>
                  </motion.div>
                )}
              </div>

              <div className={`pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs ${mutedText}`}>
                <span className="flex items-center gap-1.5">
                  <Check className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-cyan-600"}`} />
                  {limitMB} MB Monthly Free Quota
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-cyan-600"}`} />
                  24H MongoDB TTL Sandboxes
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-cyan-600"}`} />
                  In-Browser ZIP Stripping
                </span>
              </div>
            </motion.div>

            {/* RIGHT HERO SECTION — Auto-Sliding Carousel */}
            <div className="lg:col-span-6 relative z-20">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                className={`relative rounded-2xl overflow-hidden festive-glass ${
                  isDark ? "dark" : ""
                }`}
              >
                {/* Animated conic border glow (matches MockStudio uploader) */}
                <div className="absolute inset-0 rounded-2xl p-[1.5px] pointer-events-none">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    className={`absolute inset-[-60%] ${
                      isDark
                        ? "bg-[conic-gradient(from_0deg,transparent,rgba(16,185,129,0.6),transparent,rgba(245,158,11,0.5),transparent)]"
                        : "bg-[conic-gradient(from_0deg,transparent,rgba(236,72,153,0.55),transparent,rgba(6,182,212,0.5),transparent)]"
                    }`}
                  />
                </div>

                <div className={`relative rounded-2xl ${isDark ? "bg-black/55" : "bg-white/70"} backdrop-blur-xl`}>
                  {/* Animated Top Laser Border Sweep */}
                  <div className="h-[2px] w-full overflow-hidden relative">
                    <motion.div
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
                      className={`h-full w-1/2 ${
                        isDark
                          ? "bg-gradient-to-r from-transparent via-emerald-400 to-amber-400"
                          : "bg-gradient-to-r from-transparent via-pink-500 to-cyan-500"
                      }`}
                    />
                  </div>

                  {/* Mode Switcher Tabs + Pause/Resume Control */}
                  <div
                    className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
                      isDark
                        ? "bg-black/35 border-emerald-900/40"
                        : "bg-white/60 border-amber-500/15"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {PIPELINE_LIST.map((item, idx) => {
                        const isSelected = activeIndex === idx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleManualTab(idx)}
                            className={`relative px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                              isSelected
                                ? "text-white"
                                : isDark
                                ? "text-zinc-400 hover:text-zinc-200"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="heroPipelinePill"
                                transition={SPRING}
                                className={`absolute inset-0 rounded-lg ${
                                  isDark
                                    ? item.accent === "emerald"
                                      ? "bg-emerald-600 shadow-[0_0_18px_rgba(16,185,129,0.45)]"
                                      : "bg-amber-600 shadow-[0_0_18px_rgba(245,158,11,0.45)]"
                                    : item.accent === "emerald"
                                    ? "bg-pink-500 shadow-[0_0_18px_rgba(236,72,153,0.35)]"
                                    : "bg-cyan-600 shadow-[0_0_18px_rgba(6,182,212,0.40)]"
                                }`}
                              />
                            )}
                            <span className="relative z-10">{item.tabLabel}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Play / Pause Auto-Slide Button */}
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((prev) => !prev)}
                      title={isAutoPlaying ? "Pause auto-slide" : "Resume auto-slide"}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-mono font-semibold transition cursor-pointer ${
                        isDark
                          ? "bg-black/40 border-emerald-900/50 text-emerald-300 hover:border-emerald-500/50"
                          : "bg-white/80 border-amber-500/20 text-pink-600 hover:border-pink-400"
                      }`}
                    >
                      {isAutoPlaying ? (
                        <>
                          <Pause className="w-3 h-3" />
                          AUTO
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          PAUSED
                        </>
                      )}
                    </button>
                  </div>

                  {/* Smooth Unlimited Sliding Content */}
                  <div className="p-6 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentPipeline.id}
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40 }}
                        transition={{ duration: 0.32, ease: EASE_OUT }}
                        className="space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-mono font-semibold ${
                              isDark
                                ? currentPipeline.accent === "emerald"
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                                : currentPipeline.accent === "emerald"
                                ? "text-pink-600"
                                : "text-cyan-700"
                            }`}
                          >
                            {currentPipeline.badge}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                              isDark
                                ? "bg-black/30 border-emerald-900/50 text-zinc-300"
                                : "bg-white/80 border-amber-500/20 text-slate-700"
                            }`}
                          >
                            {currentPipeline.status}
                          </span>
                        </div>

                        <p className={`text-xs leading-relaxed ${mutedText}`}>
                          {currentPipeline.description}
                        </p>

                        <div
                          className={`rounded-xl border p-4 font-mono text-[11px] space-y-2 ${
                            isDark
                              ? "bg-black/60 border-emerald-900/40 text-zinc-300"
                              : "bg-slate-900 border-slate-800 text-slate-200"
                          }`}
                        >
                          <div className="flex items-center justify-between text-zinc-500 text-[10px]">
                            <span>ARCHIVE INPUT</span>
                            <span>JSZIP SANITIZED</span>
                          </div>
                          <div className="text-sky-400">{currentPipeline.inputLabel}</div>

                          <div className="pt-2 border-t border-white/[0.08] space-y-1">
                            <div className="text-emerald-400">{currentPipeline.endpoint}</div>
                            <div className="text-amber-300">{currentPipeline.routeSample}</div>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-6">
          <div className={`h-px w-full ${dividerClass}`} />
        </div>

        {/* 2. ARCHITECTURE SECTION */}
        <section id="architecture" className="max-w-6xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="max-w-2xl mb-12"
          >
            <p
              className={`text-[11px] font-mono uppercase tracking-widest mb-2 ${
                isDark ? "text-amber-400" : "text-pink-600"
              }`}
            >
              Core Architecture
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Three Layers Built for Parallel Engineering
            </h2>
            <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
              No static JSON stubs and no browser flag workarounds. Every stage of Spindro is
              designed around real-world full-stack development constraints.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                icon: Server,
                accent: isDark
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-pink-600 bg-pink-500/10 border-pink-500/20",
                title: "Multi-Tenant Stateful CRUD",
                body: "Provisions an isolated 6-character slug in MongoDB with realistic resource collections and live GET, POST, PUT, PATCH, and DELETE persistence plus simulated /register, /login, and /me token flows.",
              },
              {
                icon: LayoutTemplate,
                accent: isDark
                  ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                  : "text-cyan-700 bg-cyan-500/10 border-cyan-500/20",
                title: "Same-Origin Live UI Compiler",
                body: "Analyzes Express routes and Mongoose schemas to generate a themed React application compiled inside a same-origin browser sandbox—connecting directly to localhost without Private Network Access blocks.",
              },
              {
                icon: Layers,
                accent: isDark
                  ? "text-sky-400 bg-sky-500/10 border-sky-500/20"
                  : "text-amber-600 bg-amber-500/10 border-amber-500/20",
                title: "Client-Side Archive Sanitization",
                body: "Uses JSZip directly in the browser to strip node_modules, .git, dist, build folders, and lockfiles prior to upload—minimizing network payload and preserving your monthly quota.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  variants={cardPop}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`p-6 rounded-2xl festive-glass cursor-default ${isDark ? "dark" : ""}`}
                >
                  <div
                    className={`h-10 w-10 rounded-xl border flex items-center justify-center mb-5 ${card.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-base mb-2">{card.title}</h3>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>{card.body}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        <div className="max-w-6xl mx-auto px-6">
          <div className={`h-px w-full ${dividerClass}`} />
        </div>

        {/* 3. EXISTING & UPCOMING PAGES SHOWCASE */}
        <section id="pages" className="max-w-6xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="max-w-2xl mb-12"
          >
            <p
              className={`text-[11px] font-mono uppercase tracking-widest mb-2 ${
                isDark ? "text-emerald-400" : "text-cyan-700"
              }`}
            >
              Platform Directory
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Active Workspaces & Upcoming Modules
            </h2>
            <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
              Explore the modules currently live in Spindro Studio along with the analytics and
              billing pages arriving next.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {[
              {
                icon: Server,
                title: "Mock API Studio",
                route: "/studio/mock",
                status: "LIVE",
                desc: "Upload a frontend ZIP to spin up stateful MongoDB CRUD endpoints & mock auth flows.",
              },
              {
                icon: LayoutTemplate,
                title: "Live UI Studio",
                route: "/studio/preview",
                status: "LIVE",
                desc: "Upload an Express backend ZIP and interact with a generated React UI connected to localhost.",
              },
              {
                icon: UserCheck,
                title: "Developer Profile",
                route: "/profile",
                status: "LIVE",
                desc: "Manage your identity, active httpOnly cookie session, and 50 MB monthly quota gauge.",
              },
              {
                icon: BarChart3,
                title: "Usage Statistics",
                route: "/profile/stats",
                status: "COMING SOON",
                desc: "Visual breakdown of monthly upload usage, Frontend vs Backend ZIP trends, and quota logs.",
              },
              {
                icon: CreditCard,
                title: "Plans & Upgrades",
                route: "/profile",
                status: "COMING SOON",
                desc: "Upgrade seamlessly from the Free Tier (50 MB/mo) to Pro Developer or Team Studio plans.",
              },
            ].map((item) => {
              const Icon = item.icon;
              const isLive = item.status === "LIVE";
              return (
                <motion.div
                  key={item.title}
                  variants={cardPop}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className={`p-5 rounded-2xl flex flex-col justify-between festive-glass ${
                    isDark ? "dark" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                          isDark ? "bg-black/35 text-emerald-400" : "bg-white/80 text-pink-600"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                          isLive
                            ? isDark
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                              : "bg-cyan-500/15 text-cyan-700 border-cyan-500/30"
                            : isDark
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            : "bg-pink-500/10 text-pink-600 border-pink-500/25"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm mb-1.5">{item.title}</h3>
                    <p className={`text-xs leading-relaxed ${mutedText}`}>{item.desc}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono">
                    <span className="opacity-65">{item.route}</span>
                    {isLive && (
                      <Link
                        to={user ? item.route : "/auth"}
                        className={`font-semibold inline-flex items-center gap-1 hover:underline ${
                          isDark ? "text-emerald-400" : "text-pink-600"
                        }`}
                      >
                        Open
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </section>

        <div className="max-w-6xl mx-auto px-6">
          <div className={`h-px w-full ${dividerClass}`} />
        </div>

        {/* 4. SPECIFICATIONS & VERIFIED QUOTA LIMITS */}
        <section id="specifications" className="max-w-6xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="max-w-2xl mb-12"
          >
            <p
              className={`text-[11px] font-mono uppercase tracking-widest mb-2 ${
                isDark ? "text-emerald-400" : "text-amber-600"
              }`}
            >
              Platform Governance
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Verified Free-Tier Quotas & Security Boundaries
            </h2>
            <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
              Every sandbox runs under explicit resource caps and automatic retention policies
              visible in your developer profile.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {[
              {
                icon: HardDrive,
                color: isDark ? "text-amber-400" : "text-pink-500",
                metric: `${limitMB} MB`,
                label: "Monthly Upload Quota",
                detail:
                  "Cumulative cleaned ZIP allowance across Frontend and Backend uploads, tracked live in your Profile.",
              },
              {
                icon: Clock,
                color: isDark ? "text-emerald-400" : "text-cyan-600",
                metric: "24 Hours",
                label: "Sandbox TTL Retention",
                detail:
                  "Generated mock collections and routes expire automatically via a MongoDB TTL index after 24 hours.",
              },
              {
                icon: Lock,
                color: isDark ? "text-sky-400" : "text-amber-500",
                metric: "httpOnly",
                label: "7-Day JWT Sessions",
                detail:
                  "Workspace authentication uses secure httpOnly cookies so refreshes and route switches stay signed in.",
              },
              {
                icon: ShieldCheck,
                color: isDark ? "text-rose-400" : "text-emerald-600",
                metric: "In-Memory",
                label: "Zero-Disk Extraction",
                detail:
                  "Uploaded archives are parsed directly in server RAM without writing user source trees to disk.",
              },
            ].map((spec) => {
              const Icon = spec.icon;
              return (
                <motion.div
                  key={spec.label}
                  variants={cardPop}
                  whileHover={{ y: -6, scale: 1.03 }}
                  className={`p-5 rounded-2xl festive-glass ${isDark ? "dark" : ""}`}
                >
                  <Icon className={`w-5 h-5 ${spec.color} mb-3.5`} />
                  <div className="text-2xl font-extrabold tracking-tight">{spec.metric}</div>
                  <div className="text-xs font-semibold mt-0.5">{spec.label}</div>
                  <p className={`text-xs mt-2 leading-relaxed ${mutedText}`}>{spec.detail}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </section>
      </main>

      {/* MINIMAL DEVELOPER FOOTER */}
      <footer
        className={`relative z-10 border-t backdrop-blur-md ${
          isDark
            ? "border-emerald-900/30 text-zinc-400"
            : "border-amber-500/15 text-slate-600"
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 group">
              <SpindroLogo isDark={isDark} size="sm" />
              <span className={`font-bold text-sm ${isDark ? "text-zinc-100" : "text-slate-900"}`}>
                Spindro Studio
              </span>
            </div>
            <p className="text-xs">
              Bi-directional API mocking and same-origin UI prototyping studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <Link
              to={user ? "/studio/mock" : "/auth"}
              className={`transition ${isDark ? "hover:text-emerald-400" : "hover:text-pink-600"}`}
            >
              Mock API Studio
            </Link>
            <Link
              to={user ? "/studio/preview" : "/auth"}
              className={`transition ${isDark ? "hover:text-emerald-400" : "hover:text-pink-600"}`}
            >
              Live UI Studio
            </Link>
            <Link
              to={user ? "/profile" : "/auth"}
              className={`transition ${isDark ? "hover:text-emerald-400" : "hover:text-pink-600"}`}
            >
              Quota & Profile
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}