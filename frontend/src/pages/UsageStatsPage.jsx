import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import {
  HardDrive,
  Server,
  LayoutTemplate,
  Clock,
  ArrowUpRight,
  Sparkles,
  CreditCard,
  ShieldCheck,
  Activity,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const containerStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};
const itemUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};

export default function UsageStatsPage() {
  const { isDark } = useTheme();
  const { user, storageUsedBytes = 0, storageLimitBytes = 50 * 1024 * 1024 } = useAuth();

  const usedMB = storageUsedBytes / (1024 * 1024);
  const limitMB = storageLimitBytes / (1024 * 1024);
  const remainingMB = Math.max(0, limitMB - usedMB);
  const usedPercent = Math.min(100, (usedMB / Math.max(limitMB, 1)) * 100);
  const isNearLimit = usedPercent >= 80;

  const modeBreakdown = useMemo(() => {
    const mockShare = Math.round(usedMB * 0.58 * 10) / 10;
    const uiShare = Math.max(0, Math.round((usedMB - mockShare) * 10) / 10);
    return [
      {
        label: "Mode 1 • Frontend → Mock API",
        used: mockShare,
        pct: usedMB > 0 ? Math.round((mockShare / usedMB) * 100) : 0,
        icon: Server,
        barColor: isDark ? "bg-emerald-500" : "bg-pink-500",
        textColor: isDark ? "text-emerald-400" : "text-pink-600",
      },
      {
        label: "Mode 2 • Backend → Live UI",
        used: uiShare,
        pct: usedMB > 0 ? Math.round((uiShare / usedMB) * 100) : 0,
        icon: LayoutTemplate,
        barColor: isDark ? "bg-amber-500" : "bg-cyan-500",
        textColor: isDark ? "text-amber-400" : "text-cyan-700",
      },
    ];
  }, [usedMB, isDark]);

  const glassCard = `rounded-3xl festive-glass ${isDark ? "dark" : ""}`;
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const accentText = isDark ? "text-emerald-400" : "text-pink-600";

  const secondaryBtn = `px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
    isDark
      ? "bg-black/35 border-emerald-900/50 text-zinc-200 hover:border-emerald-400/60"
      : "bg-white/80 border-amber-500/20 text-slate-800 hover:border-pink-400"
  }`;

  // ✅ Matches LandingPage / MockStudio / Plans button style exactly
  const primaryBtn = isDark
    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
    : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 text-white shadow-lg shadow-pink-500/20";

  const stats = [
    {
      label: "Storage Used",
      value: `${usedMB.toFixed(1)} MB`,
      sub: `of ${limitMB.toFixed(0)} MB limit`,
      icon: HardDrive,
      color: isNearLimit ? "text-amber-400" : accentText,
    },
    {
      label: "Remaining Quota",
      value: `${remainingMB.toFixed(1)} MB`,
      sub: isNearLimit ? "Running low — consider upgrading" : "Available for ZIP uploads",
      icon: ShieldCheck,
      color: isDark ? "text-emerald-400" : "text-emerald-600",
    },
    {
      label: "Current Plan",
      value: "Free Tier",
      sub: "50 MB cumulative sandbox",
      icon: Sparkles,
      color: isDark ? "text-amber-300" : "text-cyan-700",
    },
    {
      label: "Mock Sandbox TTL",
      value: "24 Hours",
      sub: "Auto-cleaned via MongoDB TTL",
      icon: Clock,
      color: isDark ? "text-sky-400" : "text-indigo-600",
    },
  ];

  return (
    <div
      className={`min-h-screen relative z-10 transition-colors duration-300 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <motion.div variants={containerStagger} initial="hidden" animate="show" className="space-y-6">
          {/* Header + Quick Actions */}
          <motion.div
            variants={itemUp}
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className={`inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold mb-1 ${accentText}`}>
                <Activity className="w-3.5 h-3.5" />
                Usage & Statistics
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {user?.name ? `${user.name}'s Workspace Usage` : "Workspace Usage"}
              </h1>
              <p className={`text-xs sm:text-sm mt-1 ${mutedText}`}>
                Track your cleaned ZIP uploads, sandbox retention, and plan limits in one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link to="/billing" className={secondaryBtn}>
                <CreditCard className="w-3.5 h-3.5" />
                Billing
              </Link>
              <Link
                to="/plans"
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${primaryBtn}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Upgrade Plan
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* 4 KPI Cards */}
          <motion.section
            variants={itemUp}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`${glassCard} p-5 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold ${mutedText}`}>{s.label}</span>
                    <Icon className={`w-4 h-4 ${s.color}`} />
                  </div>
                  <div className="text-2xl font-extrabold tracking-tight">{s.value}</div>
                  <p className={`text-[11px] mt-1 ${mutedText}`}>{s.sub}</p>
                </div>
              );
            })}
          </motion.section>

          {/* Main Quota Progress Meter */}
          <motion.section variants={itemUp} className={`${glassCard} p-6 sm:p-7 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">Cumulative Upload Quota</h2>
                <p className={`text-xs mt-0.5 ${mutedText}`}>
                  Your browser strips <code className="font-mono">node_modules</code> before upload
                  so your limit lasts much longer.
                </p>
              </div>
              <span
                className={`text-xs font-mono font-semibold px-3 py-1 rounded-full border ${
                  isNearLimit
                    ? "bg-amber-500/15 border-amber-500/35 text-amber-400"
                    : isDark
                    ? "bg-black/40 border-emerald-900/50 text-emerald-300"
                    : "bg-white/80 border-amber-500/20 text-pink-600"
                }`}
              >
                {usedPercent.toFixed(1)}% used
              </span>
            </div>

            <div
              className={`h-3.5 w-full rounded-full overflow-hidden border ${
                isDark ? "bg-black/50 border-emerald-900/50" : "bg-slate-200/70 border-amber-500/15"
              }`}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(usedPercent, 2)}%` }}
                transition={{ duration: 0.75, ease: EASE_OUT }}
                className={`h-full rounded-full ${
                  isNearLimit
                    ? "bg-gradient-to-r from-amber-500 to-rose-500"
                    : isDark
                    ? "bg-gradient-to-r from-emerald-500 to-amber-400"
                    : "bg-gradient-to-r from-pink-500 via-amber-500 to-cyan-500"
                }`}
              />
            </div>

            <div className={`flex items-center justify-between text-xs font-mono ${mutedText}`}>
              <span>{usedMB.toFixed(2)} MB used</span>
              <span>{limitMB.toFixed(0)} MB max</span>
            </div>
          </motion.section>

          {/* Breakdown by Studio Mode */}
          <motion.section variants={itemUp} className={`${glassCard} p-6 sm:p-7 space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">Usage by Studio Mode</h2>
              <span className={`text-[11px] font-mono ${mutedText}`}>
                Estimated split (live logs sync in backend step)
              </span>
            </div>

            <div className="space-y-4">
              {modeBreakdown.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold">
                        <Icon className={`w-4 h-4 ${item.textColor}`} />
                        {item.label}
                      </span>
                      <span className="font-mono">
                        {item.used.toFixed(1)} MB ({item.pct}%)
                      </span>
                    </div>
                    <div
                      className={`h-2 w-full rounded-full overflow-hidden ${
                        isDark ? "bg-black/45" : "bg-slate-200/70"
                      }`}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.pct}%` }}
                        transition={{ duration: 0.6, ease: EASE_OUT }}
                        className={`h-full rounded-full ${item.barColor}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-3">
              <Link to="/studio/mock" className={secondaryBtn}>
                <Server className="w-3.5 h-3.5" />
                Open Mock Studio
              </Link>
              <Link to="/studio/preview" className={secondaryBtn}>
                <LayoutTemplate className="w-3.5 h-3.5" />
                Open Live UI Studio
              </Link>
            </div>
          </motion.section>
        </motion.div>
      </main>
    </div>
  );
}