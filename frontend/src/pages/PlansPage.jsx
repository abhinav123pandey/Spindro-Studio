import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import Navbar from "../components/Navbar";
import {
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  Users,
  Activity,
  CreditCard,
  ArrowRight,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 360, damping: 30 };

const containerStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};
const itemUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};

const PLANS = [
  {
    id: "free",
    name: "Free Sandbox",
    tagline: "Perfect for trying Spindro & quick hackathons.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    icon: ShieldCheck,
    quota: "50 MB",
    features: [
      "50 MB cumulative cleaned ZIP quota",
      "Mode 1: Frontend → Mock API (24H TTL)",
      "Mode 2: Backend → Same-Origin Live UI",
      "Browser-side node_modules stripping",
      "Mock Bearer token auth flows",
    ],
    cta: "Current Plan",
    isCurrent: true,
    popular: false,
  },
  {
    id: "pro",
    name: "Pro Developer",
    tagline: "For solo devs building full-stack apps daily.",
    monthlyPrice: 299,
    yearlyPrice: 239,
    icon: Zap,
    quota: "500 MB",
    features: [
      "500 MB cumulative cleaned ZIP quota",
      "7-Day Mock Sandbox TTL retention",
      "All 4 UI Preview themes + priority queue",
      "Unlimited ZIP downloads & code exports",
      "Detailed per-project usage analytics",
    ],
    cta: "Upgrade to Pro",
    isCurrent: false,
    popular: true,
  },
  {
    id: "team",
    name: "Team Studio",
    tagline: "Shared sandboxes for agencies & college teams.",
    monthlyPrice: 799,
    yearlyPrice: 639,
    icon: Users,
    quota: "2 GB",
    features: [
      "2 GB shared team upload quota",
      "30-Day Mock Sandbox TTL retention",
      "Up to 5 team members in one workspace",
      "Custom mock auth roles & seeded JSON",
      "Priority AI generation fallback routing",
    ],
    cta: "Choose Team",
    isCurrent: false,
    popular: false,
  },
];

export default function PlansPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [cycle, setCycle] = useState("monthly"); // "monthly" | "yearly"

  const glassCard = `rounded-3xl festive-glass ${isDark ? "dark" : ""}`;
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const accentText = isDark ? "text-emerald-400" : "text-pink-600";

  const secondaryBtn = `px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
    isDark
      ? "bg-black/35 border-emerald-900/50 text-zinc-200 hover:border-emerald-400/60"
      : "bg-white/80 border-amber-500/20 text-slate-800 hover:border-pink-400"
  }`;

  // ✅ Matches LandingPage / MockStudio button style exactly
  const primaryBtn = isDark
    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
    : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 text-white shadow-lg shadow-pink-500/20";

  const handleSelectPlan = (plan) => {
    if (plan.isCurrent) return;
    navigate(`/billing?plan=${plan.id}&cycle=${cycle}`);
  };

  return (
    <div
      className={`min-h-screen relative z-10 transition-colors duration-300 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <motion.div
          variants={containerStagger}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Header + Quick Nav */}
          <motion.div
            variants={itemUp}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div
                className={`inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold mb-1 ${accentText}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Plans & Pricing
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Scale your Spindro Sandbox
              </h1>
              <p className={`text-xs sm:text-sm mt-1 ${mutedText}`}>
                Simple, transparent limits built for indie developers and full-stack teams.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link to="/usage" className={secondaryBtn}>
                <Activity className="w-3.5 h-3.5" />
                Usage Stats
              </Link>
              <Link to="/billing" className={secondaryBtn}>
                <CreditCard className="w-3.5 h-3.5" />
                Billing
              </Link>
            </div>
          </motion.div>

          {/* Monthly / Yearly Toggle */}
          <motion.div variants={itemUp} className="flex justify-center">
            <div
              className={`inline-flex items-center p-1 rounded-2xl border ${
                isDark
                  ? "bg-black/45 border-emerald-900/50"
                  : "bg-white/75 border-amber-500/20"
              }`}
            >
              {[
                { id: "monthly", label: "Monthly" },
                { id: "yearly", label: "Yearly", badge: "Save 20%" },
              ].map((opt) => {
                const active = cycle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCycle(opt.id)}
                    className={`relative px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                      active
                        ? "text-white"
                        : isDark
                        ? "text-zinc-400 hover:text-zinc-200"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="plansCyclePill"
                        transition={SPRING}
                        className={`absolute inset-0 rounded-xl -z-10 ${
                          isDark
                            ? "bg-gradient-to-r from-emerald-600 to-amber-500"
                            : "bg-gradient-to-r from-pink-500 to-amber-500"
                        }`}
                      />
                    )}
                    <span>{opt.label}</span>
                    {opt.badge && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                          active
                            ? "bg-white/20 text-white"
                            : isDark
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-pink-500/10 text-pink-600"
                        }`}
                      >
                        {opt.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* 3 Plan Cards */}
          <motion.section
            variants={itemUp}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const price = cycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

              return (
                <motion.div
                  key={plan.id}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.25, ease: EASE_OUT }}
                  className={`${glassCard} p-6 sm:p-7 flex flex-col relative ${
                    plan.popular
                      ? isDark
                        ? "ring-2 ring-emerald-500/60"
                        : "ring-2 ring-pink-500/50"
                      : ""
                  }`}
                >
                  {plan.popular && (
                    <span
                      className={`absolute -top-3 right-6 text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full text-white shadow-md ${
                        isDark
                          ? "bg-gradient-to-r from-emerald-600 to-amber-500"
                          : "bg-gradient-to-r from-pink-500 to-amber-500"
                      }`}
                    >
                      Most Popular
                    </span>
                  )}

                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center border ${
                        isDark
                          ? "bg-black/40 border-emerald-900/60 text-emerald-400"
                          : "bg-white/80 border-amber-500/20 text-pink-600"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full border ${
                        isDark
                          ? "bg-black/35 border-emerald-900/50 text-amber-300"
                          : "bg-white/80 border-amber-500/20 text-cyan-700"
                      }`}
                    >
                      {plan.quota}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold">{plan.name}</h2>
                  <p className={`text-xs mt-1 min-h-[32px] ${mutedText}`}>{plan.tagline}</p>

                  <div className="my-5 flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                      ₹{price}
                    </span>
                    <span className={`text-xs font-mono ${mutedText}`}>
                      / month{cycle === "yearly" && price > 0 ? " (billed yearly)" : ""}
                    </span>
                  </div>

                  <ul className="space-y-2.5 mb-7 flex-1">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isDark ? "text-emerald-400" : "text-pink-500"
                          }`}
                        />
                        <span className={isDark ? "text-zinc-200" : "text-slate-700"}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <motion.button
                    whileTap={plan.isCurrent ? {} : { scale: 0.97 }}
                    type="button"
                    disabled={plan.isCurrent}
                    onClick={() => handleSelectPlan(plan)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      plan.isCurrent
                        ? isDark
                          ? "bg-black/30 border border-emerald-900/40 text-zinc-400 cursor-default"
                          : "bg-slate-200/70 text-slate-500 cursor-default"
                        : plan.popular
                        ? `${primaryBtn} cursor-pointer`
                        : `${secondaryBtn} justify-center`
                    }`}
                  >
                    <span>{plan.cta}</span>
                    {!plan.isCurrent && <ArrowRight className="w-3.5 h-3.5" />}
                  </motion.button>
                </motion.div>
              );
            })}
          </motion.section>

          {/* Subtle reassurance note */}
          <motion.p variants={itemUp} className={`text-center text-xs ${mutedText}`}>
            Payment gateway integration (Razorpay / Stripe) will be wired in the backend step.
            You can switch or cancel plans anytime.
          </motion.p>
        </motion.div>
      </main>
    </div>
  );
}