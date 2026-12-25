import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import {
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 320, damping: 28 };

function SpindroLogo({ isDark }) {
  return (
    <motion.div
      whileHover={{ rotate: 180, scale: 1.08 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className={`h-11 w-11 rounded-2xl flex items-center justify-center shadow-lg shrink-0 ${
        isDark
          ? "bg-gradient-to-tr from-emerald-600 via-teal-500 to-amber-500 shadow-emerald-900/40"
          : "bg-gradient-to-tr from-pink-500 via-amber-500 to-cyan-500 shadow-pink-500/25"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-6 h-6"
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

export default function AuthPage() {
  const { login, register, user, googleLogin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate("/studio/mock", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    const paramMode = searchParams.get("mode") === "register" ? "register" : "login";
    setMode(paramMode);
  }, [searchParams]);

  const switchMode = (targetMode) => {
    setMode(targetMode);
    setSearchParams(targetMode === "register" ? { mode: "register" } : {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === "register" && !form.name.trim()) {
      return toast.warning("Please enter your full name.");
    }
    if (form.password.length < 6) {
      return toast.warning("Password must be at least 6 characters.");
    }

    setLoading(true);
    try {
      if (mode === "register") {
        await register(form.name.trim(), form.email.trim(), form.password);
        toast.success("Workspace created! 50 MB Free-Tier quota activated.");
      } else {
        await login(form.email.trim(), form.password);
        toast.success("Welcome back to Spindro Studio.");
      }
      navigate("/studio/mock", { replace: true });
    } catch (err) {
      toast.error(err.message || "Authentication failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const credential = credentialResponse?.credential;
      if (!credential) {
        throw new Error("Google credential missing.");
      }

      if (typeof googleLogin === "function") {
        await googleLogin(credential);
      } else {
        const res = await fetch("http://localhost:3000/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ credential }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Google sign-in failed.");
      }

      toast.success("Signed in with Google!");
      navigate("/studio/mock", { replace: true });
    } catch (err) {
      toast.error(err.message || "Google Sign-In failed.");
    }
  };

  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const inputClass = `w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none transition ${
    isDark
      ? "bg-black/40 border-emerald-900/50 text-zinc-100 placeholder-zinc-500 focus:border-emerald-400"
      : "bg-white/75 border-amber-500/20 text-slate-900 placeholder-slate-400 focus:border-pink-500"
  }`;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 flex flex-col relative z-10 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      {/* Top Minimal Bar */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className="w-full max-w-6xl mx-auto px-6 h-16 flex items-center justify-between"
      >
        <Link
          to="/"
          className={`flex items-center gap-2 text-xs font-semibold transition ${
            isDark ? "text-zinc-400 hover:text-emerald-300" : "text-slate-600 hover:text-pink-600"
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <motion.button
          whileHover={{ scale: 1.08, rotate: 12 }}
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className={`p-2.5 rounded-xl border transition cursor-pointer ${
            isDark
              ? "bg-black/30 border-emerald-900/50 text-zinc-300 hover:border-emerald-500/50"
              : "bg-white/80 border-amber-500/20 text-slate-600 hover:border-pink-400 shadow-xs"
          }`}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </motion.button>
      </motion.header>

      {/* Centered Focused Auth Card */}
      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={SPRING}
          className="w-full max-w-md"
        >
          {/* Brand Header */}
          <div className="text-center mb-7">
            <Link to="/" className="inline-flex items-center justify-center mb-3.5">
              <SpindroLogo isDark={isDark} />
            </Link>
            <h1 className="text-2xl font-bold tracking-tight flex items-center justify-center gap-2">
              {mode === "register" ? "Create your Spindro account" : "Sign in to Spindro"}
              <Sparkles
                className={`w-4 h-4 ${isDark ? "text-amber-400" : "text-pink-500"}`}
              />
            </h1>
            <p className={`text-xs mt-1.5 ${mutedText}`}>
              {mode === "register"
                ? "Includes 50 MB monthly free-tier sandbox & persistent sessions."
                : "Access your mock backends, live UI previews, and storage quota."}
            </p>
          </div>

          {/* Glass Auth Card */}
          <div className={`rounded-2xl overflow-hidden festive-glass ${isDark ? "dark" : ""}`}>
            {/* Top Laser Sweep Border */}
            <div className="h-[2px] w-full overflow-hidden relative">
              <motion.div
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className={`h-full w-1/2 ${
                  isDark
                    ? "bg-gradient-to-r from-transparent via-emerald-400 to-amber-400"
                    : "bg-gradient-to-r from-transparent via-pink-500 to-cyan-500"
                }`}
              />
            </div>

            <div className="p-7">
              {/* Animated Tab Switcher */}
              <div
                className={`grid grid-cols-2 p-1 rounded-xl mb-6 border ${
                  isDark
                    ? "bg-black/40 border-emerald-900/50"
                    : "bg-white/60 border-amber-500/20"
                }`}
              >
                {[
                  { id: "login", label: "Sign In" },
                  { id: "register", label: "Create Account" },
                ].map((tab) => {
                  const active = mode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => switchMode(tab.id)}
                      className={`relative py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        active
                          ? "text-white"
                          : isDark
                          ? "text-zinc-400 hover:text-zinc-200"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="authTabPill"
                          transition={SPRING}
                          className={`absolute inset-0 rounded-lg -z-10 ${
                            isDark
                              ? "bg-emerald-600"
                              : "bg-gradient-to-r from-pink-500 to-amber-500"
                          }`}
                        />
                      )}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Google OAuth Button (No Firebase Required) */}
              <div className="w-full flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error("Google Sign-In failed.")}
                  theme={isDark ? "filled_black" : "outline"}
                  shape="pill"
                  size="large"
                  width="360"
                />
              </div>

              {/* Divider */}
              <div className="my-5 flex items-center gap-3">
                <div
                  className={`h-px flex-1 ${
                    isDark ? "bg-emerald-900/40" : "bg-amber-500/15"
                  }`}
                />
                <span className={`text-[10px] font-mono uppercase tracking-wider ${mutedText}`}>
                  or with email
                </span>
                <div
                  className={`h-px flex-1 ${
                    isDark ? "bg-emerald-900/40" : "bg-amber-500/15"
                  }`}
                />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence initial={false}>
                  {mode === "register" && (
                    <motion.div
                      key="name-field"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Abhinav Pandey"
                        className={inputClass}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@domain.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className={inputClass}
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={loading}
                  className={`laser-beam w-full py-2.5 px-4 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-md disabled:opacity-50 ${
                    isDark
                      ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30"
                      : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 shadow-pink-500/20"
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      {mode === "register" ? "Create Workspace" : "Enter Studio"}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </form>

              <div
                className={`mt-5 pt-4 border-t flex items-center justify-center gap-2 text-[11px] ${
                  isDark
                    ? "border-emerald-900/40 text-zinc-400"
                    : "border-amber-500/15 text-slate-500"
                }`}
              >
                <ShieldCheck
                  className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-cyan-600"}`}
                />
                <span>Protected by httpOnly JWT Session Cookies</span>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}