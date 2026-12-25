import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import {
  Sun,
  Moon,
  LogOut,
  Server,
  LayoutTemplate,
  User,
  HardDrive,
  ChevronDown,
  Sparkles,
  Activity,
  CreditCard,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 360, damping: 30 };
const DEFAULT_LIMIT_BYTES = 20 * 1024 * 1024; // 20 MB

function SpindroLogo({ isDark }) {
  return (
    <motion.div
      whileHover={{ rotate: 180, scale: 1.08 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className={`h-8 w-8 rounded-xl flex items-center justify-center shadow-md shrink-0 ${
        isDark
          ? "bg-gradient-to-tr from-emerald-600 via-teal-500 to-amber-500 shadow-emerald-900/40"
          : "bg-gradient-to-tr from-pink-500 via-amber-500 to-cyan-500 shadow-pink-500/25"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-4 h-4"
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

export default function Navbar() {
  const { user, logout, storageUsedBytes, storageLimitBytes } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const isMockActive = location.pathname === "/studio/mock";
  const isPreviewActive = location.pathname === "/studio/preview";
  const isAccountSectionActive = ["/profile", "/usage", "/plans", "/billing"].includes(
    location.pathname
  );

  // Real-time safe byte calculation (prefers live AuthContext, falls back to user object / 20 MB)
  const usedBytes = Number(storageUsedBytes ?? user?.storageUsedBytes ?? 0);
  const limitBytes = Number(storageLimitBytes || user?.storageLimitBytes || DEFAULT_LIMIT_BYTES);
  const rawUsedMB = usedBytes / (1024 * 1024);
  const usedMB =
    rawUsedMB > 0 && rawUsedMB < 1 ? rawUsedMB.toFixed(2) : rawUsedMB.toFixed(1);
  const limitMB = (limitBytes / (1024 * 1024)).toFixed(0);
  const usagePct = Math.min(100, Math.round((usedBytes / limitBytes) * 100));
  const barWidth = usedBytes > 0 ? Math.max(usagePct, 4) : 0;
  const isNearLimit = usagePct >= 80;

  const handleLogout = async () => {
    await logout();
    toast.info("Signed out of Spindro Studio.");
    navigate("/", { replace: true });
  };

  const navItems = [
    {
      to: "/studio/mock",
      label: "Frontend → Mock API",
      shortLabel: "Mock API",
      icon: Server,
      active: isMockActive,
      modeTag: "01",
    },
    {
      to: "/studio/preview",
      label: "Backend → Live UI",
      shortLabel: "Live UI",
      icon: LayoutTemplate,
      active: isPreviewActive,
      modeTag: "02",
    },
  ];

  const menuLinks = [
    { to: "/profile", label: "Profile & Quota", icon: User },
    { to: "/usage", label: "Usage Statistics", icon: Activity },
    { to: "/plans", label: "Plans & Upgrade", icon: Sparkles },
    { to: "/billing", label: "Billing & Invoices", icon: CreditCard },
  ];

  const iconBtnClass = `p-2 rounded-xl border transition cursor-pointer ${
    isDark
      ? "bg-black/35 border-emerald-900/50 text-zinc-300 hover:border-emerald-400/60"
      : "bg-white/75 border-amber-500/20 text-slate-600 hover:border-pink-400"
  }`;

  const initials = (user?.name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
        isDark
          ? "bg-zinc-950/70 border-emerald-900/35 text-zinc-100"
          : "bg-white/70 border-amber-500/15 text-slate-900"
      }`}
    >
      <div
        className={`absolute inset-x-0 bottom-0 h-px ${
          isDark
            ? "bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"
            : "bg-gradient-to-r from-transparent via-pink-500/30 to-transparent"
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <SpindroLogo isDark={isDark} />
          <div className="hidden sm:flex items-center gap-2">
            <span className="font-bold tracking-tight text-base">Spindro</span>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                isDark
                  ? "bg-emerald-950/40 border-emerald-500/25 text-emerald-300"
                  : "bg-pink-500/10 border-pink-500/20 text-pink-600"
              }`}
            >
              STUDIO
            </span>
          </div>
        </Link>

        {/* Center: Segmented Mode Switcher */}
        <nav
          className={`flex items-center p-1 rounded-xl border relative ${
            isDark
              ? "bg-black/40 border-emerald-900/50"
              : "bg-white/70 border-amber-500/20"
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  item.active
                    ? "text-white"
                    : isDark
                    ? "text-zinc-400 hover:text-zinc-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.active && (
                  <motion.span
                    layoutId="navbarModePill"
                    transition={SPRING}
                    className={`absolute inset-0 rounded-lg -z-10 ${
                      isDark
                        ? "bg-emerald-600 shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                        : "bg-gradient-to-r from-pink-500 to-amber-500 shadow-[0_0_16px_rgba(236,72,153,0.35)]"
                    }`}
                  />
                )}
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.shortLabel}</span>
                <span
                  className={`hidden lg:inline text-[9px] font-mono px-1.5 py-0.5 rounded ${
                    item.active
                      ? "bg-white/20 text-white"
                      : isDark
                      ? "bg-black/40 text-zinc-500"
                      : "bg-black/5 text-slate-500"
                  }`}
                >
                  M{item.modeTag}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Quota + Theme + Profile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {user && (
            <Link
              to="/usage"
              title={`${usedMB} MB of ${limitMB} MB used`}
              className={`hidden lg:flex flex-col gap-1 px-3 py-1.5 rounded-xl border text-[10px] font-mono transition min-w-[116px] ${
                isNearLimit
                  ? "bg-amber-500/10 border-amber-500/35 text-amber-400"
                  : isDark
                  ? "bg-black/35 border-emerald-900/50 text-zinc-300 hover:border-emerald-400/60"
                  : "bg-white/75 border-amber-500/20 text-slate-700 hover:border-pink-400"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1">
                  <HardDrive
                    className={`w-3 h-3 ${
                      isNearLimit
                        ? "text-amber-400"
                        : isDark
                        ? "text-amber-400"
                        : "text-cyan-600"
                    }`}
                  />
                  {usedMB}/{limitMB} MB
                </span>
                <span className="opacity-60">{usagePct}%</span>
              </div>
              <div
                className={`h-1 w-full rounded-full overflow-hidden ${
                  isDark ? "bg-emerald-950/60" : "bg-amber-500/15"
                }`}
              >
                <motion.div
                  initial={false}
                  animate={{ width: `${barWidth}%` }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className={`h-full rounded-full ${
                    isNearLimit
                      ? "bg-amber-400"
                      : isDark
                      ? "bg-emerald-400"
                      : "bg-gradient-to-r from-pink-500 to-amber-500"
                  }`}
                />
              </div>
            </Link>
          )}

          {/* Theme Toggle */}
          <motion.button
            whileHover={{ scale: 1.08, rotate: 12 }}
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={iconBtnClass}
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </motion.button>

          {/* Profile Dropdown Menu */}
          {user && (
            <div className="relative" ref={menuRef}>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className={`flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                  isAccountSectionActive
                    ? isDark
                      ? "bg-emerald-600 border-emerald-500 text-white shadow-sm"
                      : "bg-gradient-to-r from-pink-500 to-amber-500 border-transparent text-white shadow-sm"
                    : isDark
                    ? "bg-black/35 border-emerald-900/50 text-zinc-200 hover:border-emerald-400/60"
                    : "bg-white/75 border-amber-500/20 text-slate-700 hover:border-pink-400"
                }`}
              >
                <span
                  className={`h-6 w-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                    isAccountSectionActive
                      ? "bg-white/25 text-white"
                      : isDark
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-pink-500/15 text-pink-600"
                  }`}
                >
                  {initials}
                </span>
                <span className="hidden md:inline max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className={`absolute right-0 mt-2 w-56 rounded-2xl border overflow-hidden backdrop-blur-xl shadow-2xl ${
                      isDark
                        ? "bg-zinc-950/95 border-emerald-900/50 shadow-black/60"
                        : "bg-white/95 border-amber-500/20 shadow-pink-500/10"
                    }`}
                  >
                    <div
                      className={`px-3.5 py-3 border-b ${
                        isDark
                          ? "border-emerald-900/40 bg-black/30"
                          : "border-amber-500/15 bg-amber-50/50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold ${
                            isDark
                              ? "bg-gradient-to-tr from-emerald-600 to-amber-500 text-white"
                              : "bg-gradient-to-tr from-pink-500 to-amber-500 text-white"
                          }`}
                        >
                          {initials}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{user.name}</p>
                          <p
                            className={`text-[11px] truncate ${
                              isDark ? "text-zinc-400" : "text-slate-500"
                            }`}
                          >
                            {user.email || "Developer Account"}
                          </p>
                        </div>
                      </div>

                      {/* Mini Quota bar inside dropdown (for mobile/tablet too) */}
                      <div className="mt-2.5 pt-2 border-t border-white/[0.06]">
                        <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                          <span className={isDark ? "text-zinc-400" : "text-slate-500"}>
                            Quota
                          </span>
                          <span>
                            {usedMB}/{limitMB} MB
                          </span>
                        </div>
                        <div
                          className={`h-1 w-full rounded-full overflow-hidden ${
                            isDark ? "bg-emerald-950/60" : "bg-amber-500/15"
                          }`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isNearLimit
                                ? "bg-amber-400"
                                : isDark
                                ? "bg-emerald-400"
                                : "bg-gradient-to-r from-pink-500 to-amber-500"
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      {menuLinks.map((item) => {
                        const Icon = item.icon;
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                              active
                                ? isDark
                                  ? "bg-emerald-500/15 text-emerald-300 font-semibold"
                                  : "bg-pink-500/10 text-pink-600 font-semibold"
                                : isDark
                                ? "text-zinc-200 hover:bg-emerald-500/10 hover:text-emerald-300"
                                : "text-slate-700 hover:bg-pink-500/10 hover:text-pink-600"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {item.label}
                          </Link>
                        );
                      })}
                      <div
                        className={`my-1.5 h-px ${
                          isDark ? "bg-emerald-900/40" : "bg-amber-500/15"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                          isDark
                            ? "text-rose-400 hover:bg-rose-500/10"
                            : "text-rose-600 hover:bg-rose-500/10"
                        }`}
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.header>
  );
}