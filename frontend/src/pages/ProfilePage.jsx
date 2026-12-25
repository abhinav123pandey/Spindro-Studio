import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import Navbar from "../components/Navbar";
import {
  User,
  Mail,
  HardDrive,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  BarChart3,
  ArrowUpRight,
  Zap,
  Crown,
  Sparkles,
  CreditCard,
  ArrowRight,
} from "lucide-react";

const SPRING = { type: "spring", stiffness: 260, damping: 24 };

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING,
  },
};

export default function ProfilePage() {
  const { user, logout, storageUsedBytes = 0, storageLimitBytes = 50 * 1024 * 1024 } = useAuth();
  const { isDark } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [billingCycle, setBillingCycle] = useState("monthly"); // "monthly" | "yearly"

  const demoPlan = useMemo(() => {
    try {
      const saved = localStorage.getItem("spindro_demo_plan");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, []);

  const safeLimit = storageLimitBytes > 0 ? storageLimitBytes : 50 * 1024 * 1024;
  const usedMB = (storageUsedBytes / (1024 * 1024)).toFixed(2);
  const limitMB = (safeLimit / (1024 * 1024)).toFixed(0);
  const remainingMB = Math.max(0, (safeLimit - storageUsedBytes) / (1024 * 1024)).toFixed(2);
  const usagePercent = Math.min(100, Math.round((storageUsedBytes / safeLimit) * 100));

  const isNearLimit = usagePercent >= 80 && usagePercent < 100;
  const isLimitReached = usagePercent >= 100;

  // SVG Radial Gauge calculations
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (usagePercent / 100) * circumference;

  const handleCopyEmail = () => {
    if (!user?.email) return;
    navigator.clipboard.writeText(user.email);
    setCopiedEmail(true);
    toast.success("Email address copied to clipboard.");
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out of Spindro Studio.");
    navigate("/", { replace: true });
  };

  const handleUpgradeClick = (planId) => {
    navigate(`/billing?plan=${planId}&cycle=${billingCycle}`);
  };

  // Option A Theme Tokens
  const avatarGradient = isDark
    ? "from-emerald-600 via-teal-500 to-amber-500 shadow-emerald-900/40"
    : "from-pink-500 via-amber-500 to-cyan-500 shadow-pink-500/25";

  const barGradient = isLimitReached
    ? "bg-rose-500"
    : isNearLimit
    ? "bg-amber-500"
    : isDark
    ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400"
    : "bg-gradient-to-r from-pink-500 via-amber-500 to-cyan-500";

  const ringColor = isLimitReached
    ? "#f43f5e"
    : isNearLimit
    ? "#f59e0b"
    : isDark
    ? "#10b981"
    : "#ec4899";

  const dividerClass = isDark ? "border-emerald-900/40" : "border-amber-500/15";
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";

  const activeTierLabel = demoPlan?.plan ? demoPlan.plan.toUpperCase() : "FREE TIER";

  const plans = [
    {
      id: "pro",
      name: "Pro Developer",
      badge: "POPULAR",
      icon: Zap,
      price: billingCycle === "monthly" ? "₹299" : "₹239",
      period: billingCycle === "monthly" ? "/month" : "/month (billed yearly)",
      quota: "500 MB cumulative sandbox quota",
      features: [
        "10x larger Frontend & Backend ZIP uploads",
        "7-day Mock API sandbox retention",
        "Priority Gemini UI generation queue",
        "Detailed upload & API usage analytics",
      ],
      accent: isDark
        ? "border-emerald-500/40 bg-emerald-950/20 hover:border-emerald-400/70"
        : "border-pink-400/40 bg-pink-50/40 hover:border-pink-500/60",
      buttonClass: isDark
        ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30"
        : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 text-white shadow-pink-500/20",
    },
    {
      id: "team",
      name: "Team Studio",
      badge: "SCALE",
      icon: Crown,
      price: billingCycle === "monthly" ? "₹799" : "₹639",
      period: billingCycle === "monthly" ? "/month" : "/month (billed yearly)",
      quota: "2 GB shared sandbox quota",
      features: [
        "Up to 5 team workspace seats",
        "30-day persistent Mock API sandboxes",
        "Shared collection & schema history",
        "Priority AI generation fallback routing",
      ],
      accent: isDark
        ? "border-amber-500/30 bg-amber-950/10 hover:border-amber-400/60"
        : "border-cyan-400/40 bg-cyan-50/40 hover:border-cyan-500/60",
      buttonClass: isDark
        ? "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40"
        : "bg-slate-900 hover:bg-slate-800 text-white",
    },
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      <Navbar />

      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-28 md:pb-14 space-y-6"
      >
        {/* PAGE HEADER */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <motion.p
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className={`text-[11px] font-mono uppercase tracking-widest mb-1.5 flex items-center gap-1.5 ${
                isDark ? "text-emerald-400" : "text-pink-600"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Account & Quota Center
            </motion.p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Developer Profile
            </h1>
            <p className={`text-xs sm:text-sm mt-1 ${mutedText}`}>
              Manage your identity, {limitMB} MB sandbox quota, usage analytics, and plans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/billing"
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                isDark
                  ? "bg-black/35 border-emerald-900/50 text-zinc-200 hover:border-emerald-400/60"
                  : "bg-white/80 border-amber-500/20 text-slate-700 hover:border-pink-400"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              Billing
            </Link>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={handleLogout}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isDark
                  ? "bg-rose-950/30 border-rose-500/30 text-rose-300 hover:bg-rose-500/20"
                  : "bg-white/80 border-rose-200 text-rose-600 hover:bg-rose-50"
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </motion.button>
          </div>
        </motion.div>

        {/* TOP GRID: IDENTITY + QUOTA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Identity Card (6 cols) */}
          <motion.section
            variants={itemVariants}
            whileHover={{ y: -3 }}
            transition={SPRING}
            className={`lg:col-span-6 rounded-2xl p-6 sm:p-7 space-y-6 festive-glass ${
              isDark ? "dark" : ""
            }`}
          >
            <div className="flex flex-wrap items-center gap-4">
              <motion.div
                whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
                transition={{ duration: 0.45 }}
                className={`h-16 w-16 rounded-2xl bg-gradient-to-tr ${avatarGradient} flex items-center justify-center text-white text-2xl font-bold shadow-lg shrink-0 select-none`}
              >
                {(user?.name || "U").charAt(0).toUpperCase()}
              </motion.div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold truncate">
                    {user?.name || "Developer"}
                  </h2>
                  <span
                    className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
                      isDark
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        : "bg-pink-500/10 text-pink-600 border-pink-500/25"
                    }`}
                  >
                    {activeTierLabel}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${mutedText}`}>
                  Spindro Prototyping Workspace Member
                </p>
              </div>
            </div>

            <div className={`pt-5 border-t space-y-4 text-xs ${dividerClass}`}>
              <div className="flex items-center justify-between gap-4">
                <span className={`flex items-center gap-2.5 ${mutedText}`}>
                  <User className="w-4 h-4 opacity-80" />
                  Display Name
                </span>
                <span className="font-semibold">{user?.name || "—"}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className={`flex items-center gap-2.5 ${mutedText}`}>
                  <Mail className="w-4 h-4 opacity-80" />
                  Registered Email
                </span>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono truncate">{user?.email || "—"}</span>
                  {user?.email && (
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={handleCopyEmail}
                      title="Copy email"
                      className={`p-1.5 rounded-lg border transition cursor-pointer ${
                        isDark
                          ? "border-emerald-900/50 hover:border-emerald-500/50 text-zinc-400 hover:text-emerald-400"
                          : "border-slate-200 hover:border-pink-400 text-slate-500 hover:text-pink-600"
                      }`}
                    >
                      {copiedEmail ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </motion.button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className={`flex items-center gap-2.5 ${mutedText}`}>
                  <ShieldCheck
                    className={`w-4 h-4 ${isDark ? "text-emerald-400" : "text-cyan-600"}`}
                  />
                  Session Status
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isDark ? "text-emerald-400" : "text-cyan-700"
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        isDark ? "bg-emerald-400" : "bg-cyan-500"
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${
                        isDark ? "bg-emerald-400" : "bg-cyan-500"
                      }`}
                    />
                  </span>
                  Authenticated
                </span>
              </div>
            </div>
          </motion.section>

          {/* Storage Quota Card (6 cols) */}
          <motion.section
            variants={itemVariants}
            whileHover={{ y: -3 }}
            transition={SPRING}
            className={`lg:col-span-6 rounded-2xl p-6 sm:p-7 flex flex-col justify-between festive-glass ${
              isDark ? "dark" : ""
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${
                    isDark ? "text-amber-400" : "text-amber-600"
                  }`}
                >
                  <HardDrive className="w-4 h-4" />
                  Sandbox Storage Quota
                </span>
                <span className={`text-[11px] font-mono ${mutedText}`}>
                  Synced with MongoDB
                </span>
              </div>

              <div className="flex items-center gap-5 mb-4">
                {/* Animated SVG Radial Gauge */}
                <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 88 88">
                    <circle
                      cx="44"
                      cy="44"
                      r={radius}
                      fill="none"
                      stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}
                      strokeWidth="7"
                    />
                    <motion.circle
                      cx="44"
                      cy="44"
                      r={radius}
                      fill="none"
                      stroke={ringColor}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset }}
                      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                  <span className="absolute text-sm font-extrabold font-mono">
                    {usagePercent}%
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold tracking-tight">{usedMB} MB</span>
                    <span className={`text-xs font-medium ${mutedText}`}>/ {limitMB} MB</span>
                  </div>
                  <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
                    {isLimitReached ? (
                      <span className="text-rose-400 flex items-center gap-1.5 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        Quota limit reached. Upgrade to keep uploading.
                      </span>
                    ) : isNearLimit ? (
                      <span className="text-amber-500 flex items-center gap-1.5 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        {remainingMB} MB left in your sandbox.
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isDark ? "text-emerald-400" : "text-cyan-600"
                          }`}
                        />
                        {remainingMB} MB available for Frontend & Backend ZIPs.
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Animated Linear Bar */}
              <div
                className={`w-full h-2.5 rounded-full overflow-hidden p-0.5 ${
                  isDark ? "bg-black/40" : "bg-slate-200/70"
                }`}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(usagePercent, usagePercent > 0 ? 3 : 0)}%` }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${barGradient}`}
                />
              </div>
            </div>

            {/* Action Buttons: View Detailed Statistics Page (/usage) */}
            <div className={`mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${dividerClass}`}>
              <span className={`text-[11px] ${mutedText}`}>
                Track ZIP breakdown & studio usage
              </span>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                <Link
                  to="/usage"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                    isDark
                      ? "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                      : "bg-pink-500/10 hover:bg-pink-500/20 text-pink-700 border border-pink-500/25"
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  View Usage Statistics
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            </div>
          </motion.section>
        </div>

        {/* UPGRADE & PLANS SECTION */}
        <motion.section
          variants={itemVariants}
          className={`rounded-2xl p-6 sm:p-7 festive-glass ${isDark ? "dark" : ""}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <CreditCard
                  className={`w-4 h-4 ${isDark ? "text-amber-400" : "text-pink-500"}`}
                />
                <h3 className="text-base font-bold">Upgrade Your Plan</h3>
              </div>
              <p className={`text-xs ${mutedText}`}>
                Unlock higher upload limits and longer sandbox retention.{" "}
                <Link
                  to="/plans"
                  className={`font-semibold hover:underline ${
                    isDark ? "text-emerald-400" : "text-pink-600"
                  }`}
                >
                  Compare all plans →
                </Link>
              </p>
            </div>

            {/* Animated Monthly / Yearly Toggle */}
            <div
              className={`inline-flex items-center p-1 rounded-xl border self-start sm:self-auto ${
                isDark
                  ? "bg-black/40 border-emerald-900/50"
                  : "bg-white/70 border-amber-500/20"
              }`}
            >
              {["monthly", "yearly"].map((cycle) => {
                const active = billingCycle === cycle;
                return (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      active
                        ? "text-white"
                        : isDark
                        ? "text-zinc-400 hover:text-zinc-200"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="billingPill"
                        transition={SPRING}
                        className={`absolute inset-0 rounded-lg -z-10 ${
                          isDark ? "bg-emerald-600" : "bg-pink-500"
                        }`}
                      />
                    )}
                    {cycle === "monthly" ? "Monthly" : "Yearly (-20%)"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {plans.map((plan) => {
              const Icon = plan.icon;
              return (
                <motion.div
                  key={plan.id}
                  whileHover={{ y: -4, scale: 1.01 }}
                  transition={SPRING}
                  className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between transition-colors ${plan.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                            isDark ? "bg-black/35 text-amber-400" : "bg-white/80 text-pink-600"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-sm">{plan.name}</h4>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                          isDark
                            ? "bg-black/30 border-emerald-500/30 text-emerald-300"
                            : "bg-white/80 border-pink-500/25 text-pink-600"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 my-3">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={plan.price}
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.2 }}
                          className="text-3xl font-extrabold tracking-tight"
                        >
                          {plan.price}
                        </motion.span>
                      </AnimatePresence>
                      <span className={`text-xs ${mutedText}`}>{plan.period}</span>
                    </div>

                    <p
                      className={`text-xs font-semibold mb-4 ${
                        isDark ? "text-emerald-400" : "text-pink-600"
                      }`}
                    >
                      {plan.quota}
                    </p>

                    <ul className={`space-y-2 text-xs mb-6 ${mutedText}`}>
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              isDark ? "text-emerald-400" : "text-cyan-600"
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={() => handleUpgradeClick(plan.id)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer ${plan.buttonClass}`}
                  >
                    Upgrade to {plan.name}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </motion.section>
      </motion.main>
    </div>
  );
}