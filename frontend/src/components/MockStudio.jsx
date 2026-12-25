import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiFetch } from "../utils/api";
import { createCleanZip } from "../utils/zipCleaner";
import Navbar from "./Navbar";
import {
  UploadCloud,
  Copy,
  Check,
  Play,
  FileArchive,
  Loader2,
  Terminal,
  BookOpen,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Plus,
  KeyRound,
  Sparkles,
  Zap,
  Database,
  Route,
  Lock,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 360, damping: 30 };

const containerStagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const itemUp = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: EASE_OUT } },
};

export default function MockStudio() {
  const { isDark } = useTheme();
  const {
    canUploadBytes,
    recordUploadBytes,
    storageUsedBytes,
    storageLimitBytes,
  } = useAuth();
  const { toast } = useToast();

  const [projectName, setProjectName] = useState("");
  const [rawFile, setRawFile] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [uploading, setUploading] = useState(false);
  const [project, setProject] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showUploader, setShowUploader] = useState(true);
  const [workspaceTab, setWorkspaceTab] = useState("tester");

  const [method, setMethod] = useState("GET");
  const [targetUrl, setTargetUrl] = useState("");
  const [bodyText, setBodyText] = useState(
    '{\n  "name": "Sample Item",\n  "price": 1499\n}'
  );
  const [mockToken, setMockToken] = useState("");
  const [responseBox, setResponseBox] = useState(null);
  const [sending, setSending] = useState(false);

  const remainingBytes = Math.max(0, storageLimitBytes - storageUsedBytes);
  const isQuotaFull = remainingBytes <= 0;

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!rawFile) {
      return toast.warning("Please select a frontend .zip archive first.");
    }
    setUploading(true);
    setProject(null);
    try {
      setStatusMsg("Stripping node_modules & build folders in browser...");
      const cleanedZip = await createCleanZip(rawFile);

      if (!canUploadBytes(cleanedZip.size)) {
        const remMB = (remainingBytes / (1024 * 1024)).toFixed(2);
        const fileMB = (cleanedZip.size / (1024 * 1024)).toFixed(2);
        toast.error(
          `50 MB Free-Tier limit exceeded! Clean archive is ${fileMB} MB, only ${remMB} MB remaining.`
        );
        return;
      }

      setStatusMsg("Analyzing frontend routes & generating MongoDB collections...");
      const formData = new FormData();
      formData.append("zipFile", cleanedZip);
      if (projectName.trim()) formData.append("projectName", projectName.trim());

      const data = await apiFetch("/mock/upload", { method: "POST", body: formData });
      recordUploadBytes(cleanedZip.size);
      setProject(data);
      setShowUploader(false);
      setWorkspaceTab("tester");
      toast.success("Live mock backend spun up! Ready for CRUD & Auth testing.");

      if (data.endpoints?.length > 0) {
        const first = data.endpoints[0];
        setMethod(first.method || "GET");
        setTargetUrl(first.fullUrl || `${data.baseUrl}${first.path}`);
        if (first.sampleBody) setBodyText(JSON.stringify(first.sampleBody, null, 2));
      } else if (data.availableEndpoints?.length > 0) {
        setMethod("GET");
        setTargetUrl(data.availableEndpoints[0]);
      } else if (data.baseUrl) {
        setMethod("GET");
        setTargetUrl(`${data.baseUrl}/products`);
      }
    } catch (err) {
      toast.error(err.message || "Failed to generate mock APIs.");
    } finally {
      setUploading(false);
      setStatusMsg("");
    }
  };

  const copyBaseUrl = () => {
    if (!project?.baseUrl) return;
    navigator.clipboard.writeText(project.baseUrl);
    setCopied(true);
    toast.success("Base URL copied to clipboard!");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSendTestRequest = async () => {
    if (!targetUrl.trim()) return toast.warning("Enter or select an endpoint URL first.");
    setSending(true);
    const start = performance.now();
    try {
      const headers = { "Content-Type": "application/json" };
      if (mockToken.trim()) headers.Authorization = `Bearer ${mockToken.trim()}`;
      const opts = { method, headers };
      if (["POST", "PUT", "PATCH"].includes(method) && bodyText.trim()) opts.body = bodyText;

      const res = await fetch(targetUrl.trim(), opts);
      const data = await res.json().catch(() => ({}));
      const ms = Math.round(performance.now() - start);

      if (data?.token) {
        setMockToken(data.token);
        toast.info("Mock Bearer token captured automatically!");
      }
      setResponseBox({ status: res.status, ms, data });
    } catch (err) {
      toast.error(`Request failed: ${err.message}`);
      setResponseBox({ status: "ERR", ms: 0, data: { message: err.message } });
    } finally {
      setSending(false);
    }
  };

  // ===== Theme tokens (Dark Christmas / Light Holi) =====
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const accentText = isDark ? "text-emerald-400" : "text-pink-600";
  const accentSoft = isDark ? "text-amber-300" : "text-cyan-700";
  const glassClass = `festive-glass ${isDark ? "dark" : ""}`;

  const inputClass = `px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none transition ${
    isDark
      ? "bg-black/40 border-emerald-900/50 text-zinc-100 placeholder-zinc-500 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20"
      : "bg-white/80 border-amber-500/20 text-slate-900 placeholder-slate-400 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/15"
  }`;

  // ✅ Matches LandingPage button style exactly
  const primaryBtn = isDark
    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
    : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 text-white shadow-lg shadow-pink-500/20";

  const secondaryBtn = `px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
    isDark
      ? "bg-black/35 border-emerald-900/50 text-zinc-200 hover:border-emerald-400/60"
      : "bg-white/80 border-amber-500/20 text-slate-800 hover:border-pink-400"
  }`;

  const methodBadgeColor = (m) => {
    const u = (m || "GET").toUpperCase();
    if (u === "POST") return isDark ? "text-amber-400" : "text-amber-600";
    if (u === "PUT" || u === "PATCH") return isDark ? "text-cyan-400" : "text-cyan-700";
    if (u === "DELETE") return "text-rose-500";
    return isDark ? "text-emerald-400" : "text-pink-600";
  };

  const pipelineSteps = useMemo(
    () => [
      { label: "ZIP Upload", icon: FileArchive, hint: "in-browser clean" },
      { label: "Route Scan", icon: Route, hint: "JSX/TSX/HTML" },
      { label: "DB Models", icon: Database, hint: "Mongo collections" },
      { label: "Auth Layer", icon: Lock, hint: "JWT mock" },
      { label: "Live APIs", icon: Zap, hint: "24h TTL" },
    ],
    []
  );

  return (
    <div
      className={`min-h-screen relative z-10 transition-colors duration-500 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      {/* ===== Ambient Festival Background ===== */}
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

      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* ===== Hero Header ===== */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="flex flex-wrap items-center justify-between gap-5 mb-8"
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold ${accentText}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Mode 1 • Mock Backend Engine
              </span>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                  isDark
                    ? "bg-black/35 border-emerald-900/50 text-amber-400"
                    : "bg-white/75 border-amber-500/20 text-cyan-700"
                }`}
              >
                {(remainingBytes / (1024 * 1024)).toFixed(1)} MB left
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
              {showUploader ? (
                <>
                  Turn your frontend ZIP into{" "}
                  <span
                    className={`bg-clip-text text-transparent ${
                      isDark
                        ? "bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400"
                        : "bg-gradient-to-r from-pink-500 via-amber-500 to-cyan-500"
                    }`}
                  >
                    live APIs
                  </span>
                </>
              ) : (
                projectName.trim() || "Live Mock Workspace"
              )}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {!showUploader && (
              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setShowUploader(true)}
                className={secondaryBtn}
              >
                {project ? (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    New Upload
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Upload
                  </>
                )}
              </motion.button>
            )}

            {showUploader && (
              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setShowUploader(false)}
                className={secondaryBtn}
              >
                <Terminal className="w-3.5 h-3.5" />
                {project ? "Back to Workspace" : "Open Tester"}
              </motion.button>
            )}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {showUploader ? (
            /* ===== STEP 1: SPLIT HERO UPLOADER ===== */
            <motion.section
              key="uploader-step"
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.985 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6"
            >
              {/* Left: Upload Card */}
              <motion.div
                variants={containerStagger}
                initial="hidden"
                animate="show"
                className={`relative rounded-3xl overflow-hidden ${glassClass}`}
              >
                <div className="absolute inset-0 rounded-3xl p-[1.5px] pointer-events-none">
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
                <div
                  className={`relative rounded-3xl ${
                    isDark ? "bg-black/55" : "bg-white/70"
                  } backdrop-blur-xl`}
                >
                  <div className="h-[2px] w-full overflow-hidden relative">
                    <motion.div
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
                      className={`h-full w-1/2 ${
                        isDark
                          ? "bg-gradient-to-r from-transparent via-emerald-400 to-amber-400"
                          : "bg-gradient-to-r from-transparent via-pink-500 to-cyan-500"
                      }`}
                    />
                  </div>

                  <div className="p-6 sm:p-8">
                    <motion.p
                      variants={itemUp}
                      className={`text-sm mb-6 leading-relaxed ${mutedText}`}
                    >
                      Drop your React, Vue, or HTML archive below. Heavy folders like{" "}
                      <code className={`font-mono font-semibold ${accentText}`}>
                        node_modules
                      </code>{" "}
                      are stripped automatically in your browser before uploading.
                    </motion.p>

                    {isQuotaFull && (
                      <motion.div
                        variants={itemUp}
                        className="mb-5 p-3.5 rounded-xl text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center gap-2.5"
                      >
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>
                          50 MB free-tier quota reached. Check your Profile page for usage details.
                        </span>
                      </motion.div>
                    )}

                    <form onSubmit={handleUpload} className="space-y-5">
                      <motion.div variants={itemUp}>
                        <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                          Project Name <span className="font-normal opacity-70">(Optional)</span>
                        </label>
                        <input
                          type="text"
                          value={projectName}
                          onChange={(e) => setProjectName(e.target.value)}
                          placeholder="e.g. E-Commerce Storefront"
                          className={`w-full ${inputClass}`}
                        />
                      </motion.div>

                      <motion.label
                        variants={itemUp}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-2xl py-10 px-6 text-center cursor-pointer transition-colors overflow-hidden ${
                          rawFile
                            ? isDark
                              ? "border-emerald-400/70 bg-emerald-500/5"
                              : "border-pink-500/70 bg-pink-500/5"
                            : isDark
                            ? "border-emerald-900/60 hover:border-emerald-400/60 bg-black/25"
                            : "border-amber-500/30 hover:border-pink-500 bg-white/60"
                        }`}
                      >
                        <motion.span
                          aria-hidden
                          animate={{ x: ["-120%", "220%"] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
                          className={`absolute inset-y-0 w-1/3 blur-2xl pointer-events-none ${
                            isDark ? "bg-emerald-400/10" : "bg-pink-400/10"
                          }`}
                        />
                        <input
                          type="file"
                          accept=".zip"
                          onChange={(e) => setRawFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        {rawFile ? (
                          <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={SPRING}
                            className="space-y-1.5 relative"
                          >
                            <div
                              className={`h-12 w-12 rounded-2xl mx-auto flex items-center justify-center ${
                                isDark ? "bg-emerald-500/15" : "bg-pink-500/10"
                              }`}
                            >
                              <FileArchive className={`w-6 h-6 ${accentText}`} />
                            </div>
                            <p className="text-sm font-bold">{rawFile.name}</p>
                            <p className={`text-xs ${mutedText}`}>
                              {(rawFile.size / 1024).toFixed(1)} KB • Click to change file
                            </p>
                          </motion.div>
                        ) : (
                          <div className="space-y-2 relative">
                            <motion.div
                              animate={{ y: [0, -5, 0] }}
                              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                              className={`h-12 w-12 rounded-2xl mx-auto flex items-center justify-center ${
                                isDark ? "bg-emerald-500/10" : "bg-pink-500/10"
                              }`}
                            >
                              <UploadCloud className={`w-6 h-6 ${accentText}`} />
                            </motion.div>
                            <p className="text-sm font-semibold">
                              Click to browse or drop your frontend{" "}
                              <span className={accentText}>.zip</span>
                            </p>
                            <p className={`text-xs ${mutedText}`}>Supports JSX, TSX, JS, TS & HTML</p>
                          </div>
                        )}
                      </motion.label>

                      <motion.button
                        variants={itemUp}
                        whileHover={{ scale: 1.015, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={uploading || isQuotaFull}
                        className={`relative w-full py-3 px-5 rounded-xl disabled:opacity-50 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer overflow-hidden ${primaryBtn}`}
                      >
                        {uploading && (
                          <motion.span
                            aria-hidden
                            animate={{ x: ["-100%", "200%"] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-y-0 w-1/3 bg-white/25 blur-xl"
                          />
                        )}
                        {uploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{statusMsg || "Generating..."}</span>
                          </>
                        ) : (
                          <>
                            <span>Generate Live Mock Backend</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </motion.button>
                    </form>
                  </div>
                </div>
              </motion.div>

              {/* Right: Animated Pipeline Visual */}
              <motion.div
                variants={containerStagger}
                initial="hidden"
                animate="show"
                className={`rounded-3xl p-6 sm:p-7 ${glassClass} relative overflow-hidden ${
                  isDark ? "bg-black/35" : "bg-white/60"
                }`}
              >
                <motion.div variants={itemUp} className="flex items-center justify-between mb-5">
                  <div>
                    <p
                      className={`text-[11px] font-mono uppercase tracking-wider font-semibold ${accentText}`}
                    >
                      Pipeline
                    </p>
                    <h3 className="text-base font-bold mt-0.5">What happens on upload</h3>
                  </div>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                    className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                      isDark ? "bg-emerald-500/10" : "bg-pink-500/10"
                    }`}
                  >
                    <Sparkles className={`w-4 h-4 ${accentText}`} />
                  </motion.div>
                </motion.div>

                <div className="relative space-y-3">
                  <div
                    className={`absolute left-[18px] top-3 bottom-3 w-px ${
                      isDark ? "bg-emerald-900/60" : "bg-amber-500/25"
                    }`}
                  />
                  {pipelineSteps.map((step, i) => {
                    const Icon = step.icon;
                    return (
                      <motion.div
                        key={step.label}
                        variants={itemUp}
                        className="relative flex items-center gap-3.5"
                      >
                        <div className="relative shrink-0">
                          <motion.span
                            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.35 }}
                            className={`absolute inset-0 rounded-xl ${
                              isDark ? "bg-emerald-400/25" : "bg-pink-400/25"
                            }`}
                          />
                          <div
                            className={`relative h-9 w-9 rounded-xl flex items-center justify-center border ${
                              isDark
                                ? "bg-black/50 border-emerald-900/60"
                                : "bg-white/80 border-amber-500/25"
                            }`}
                          >
                            <Icon className={`w-4 h-4 ${accentText}`} />
                          </div>
                        </div>
                        <div className="flex-1 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold">{step.label}</p>
                            <p className={`text-[11px] ${mutedText}`}>{step.hint}</p>
                          </div>
                          <motion.span
                            animate={{ opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                            className={`text-[10px] font-mono ${accentSoft}`}
                          >
                            0{i + 1}
                          </motion.span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <motion.div
                  variants={itemUp}
                  className={`mt-6 pt-4 border-t flex items-center gap-2 text-[11px] font-mono ${
                    isDark
                      ? "border-emerald-900/40 text-amber-400"
                      : "border-amber-500/20 text-cyan-700"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                      isDark ? "bg-emerald-400" : "bg-pink-500"
                    }`}
                  />
                  Browser-side cleaning • Zero server upload of node_modules
                </motion.div>
              </motion.div>
            </motion.section>
          ) : (
            /* ===== STEP 2: EXPANDED WORKSPACE ===== */
            <motion.div
              key="workspace-step"
              variants={containerStagger}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -16 }}
              className="space-y-5"
            >
              {/* Live Base URL & Endpoints */}
              {project && (
                <motion.section
                  variants={itemUp}
                  className={`relative rounded-3xl overflow-hidden ${glassClass} p-5 sm:p-6 space-y-4`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold ${accentText}`}
                      >
                        <span className="relative flex h-2 w-2">
                          <motion.span
                            animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
                            transition={{ duration: 1.6, repeat: Infinity }}
                            className={`absolute inset-0 rounded-full ${
                              isDark ? "bg-emerald-400" : "bg-pink-500"
                            }`}
                          />
                          <span
                            className={`relative h-2 w-2 rounded-full ${
                              isDark ? "bg-emerald-400" : "bg-pink-500"
                            }`}
                          />
                        </span>
                        LIVE SANDBOX • 24H TTL
                      </span>
                      <p className={`text-xs ${mutedText}`}>
                        Paste this Base URL into your frontend API config.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 max-w-full">
                      <code
                        className={`px-3 py-2 rounded-xl text-xs font-mono border truncate max-w-[260px] sm:max-w-md ${
                          isDark
                            ? "bg-black/45 border-emerald-900/60 text-emerald-300"
                            : "bg-white/85 border-amber-500/25 text-pink-600"
                        }`}
                      >
                        {project.baseUrl}
                      </code>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={copyBaseUrl}
                        className={secondaryBtn}
                        title="Copy Base URL"
                      >
                        {copied ? (
                          <>
                            <Check className={`w-3.5 h-3.5 ${accentText}`} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>

                  {(project.endpoints?.length > 0 || project.availableEndpoints?.length > 0) && (
                    <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-2">
                      {(project.endpoints || project.availableEndpoints).map((ep, idx) => {
                        const isObj = typeof ep === "object";
                        const epMethod = isObj ? ep.method || "GET" : "GET";
                        const epUrl = isObj ? ep.fullUrl || `${project.baseUrl}${ep.path}` : ep;
                        const label = isObj ? ep.path : ep.replace(project.baseUrl, "");
                        const isSelected = targetUrl === epUrl && method === epMethod;

                        return (
                          <motion.button
                            key={idx}
                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: 0.15 + idx * 0.04, ...SPRING }}
                            whileHover={{ scale: 1.04, y: -1 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => {
                              setMethod(epMethod);
                              setTargetUrl(epUrl);
                              setWorkspaceTab("tester");
                              if (isObj && ep.sampleBody)
                                setBodyText(JSON.stringify(ep.sampleBody, null, 2));
                            }}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono transition cursor-pointer ${
                              isSelected
                                ? isDark
                                  ? "bg-emerald-500/15 border-emerald-400/70 text-white shadow-[0_0_0_3px_rgba(16,185,129,0.12)]"
                                  : "bg-pink-500/10 border-pink-500 text-slate-900 shadow-[0_0_0_3px_rgba(236,72,153,0.10)]"
                                : isDark
                                ? "bg-black/35 border-emerald-900/50 hover:border-emerald-400/50 text-zinc-200"
                                : "bg-white/75 border-amber-500/20 hover:border-pink-400 text-slate-800"
                            }`}
                          >
                            <span className={`font-bold ${methodBadgeColor(epMethod)}`}>
                              {epMethod}
                            </span>
                            <span>{label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </motion.section>
              )}

              {/* Tabbed Tester & Guide */}
              <motion.section
                variants={itemUp}
                className={`relative rounded-3xl overflow-hidden ${glassClass}`}
              >
                <div
                  className={`px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 ${
                    isDark ? "border-emerald-900/40 bg-black/25" : "border-amber-500/15 bg-white/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-black/15">
                      {[
                        { id: "tester", label: "Endpoint Inspector", icon: Terminal },
                        ...(project?.instructions?.length > 0
                          ? [{ id: "guide", label: "Setup Guide", icon: BookOpen }]
                          : []),
                      ].map((tab) => {
                        const Icon = tab.icon;
                        const active = workspaceTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setWorkspaceTab(tab.id)}
                            className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                              active
                                ? "text-white"
                                : isDark
                                ? "text-zinc-400 hover:text-zinc-200"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="mockWorkspaceTab"
                                transition={SPRING}
                                className={`absolute inset-0 rounded-lg -z-10 ${
                                  isDark
                                    ? "bg-emerald-600 shadow-[0_0_18px_rgba(16,185,129,0.45)]"
                                    : "bg-gradient-to-r from-pink-500 to-amber-500 shadow-[0_0_18px_rgba(236,72,153,0.35)]"
                                }`}
                              />
                            )}
                            <Icon className="w-3.5 h-3.5" />
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowUploader(true)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition flex items-center gap-1 ${
                        isDark
                          ? "bg-black/35 border-emerald-900/50 text-zinc-300 hover:border-emerald-400/60 hover:text-emerald-300"
                          : "bg-white/75 border-amber-500/20 text-slate-700 hover:border-pink-400 hover:text-pink-600"
                      }`}
                    >
                      <ArrowLeft className="w-3 h-3" />
                      Upload ZIP
                    </button>
                  </div>

                  {project?.baseUrl && workspaceTab === "tester" && (
                    <div className="flex items-center gap-1.5">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => {
                          setMethod("POST");
                          setTargetUrl(`${project.baseUrl}/api/auth/register`);
                          setBodyText(
                            '{\n  "name": "Abhi",\n  "email": "abhi@test.com",\n  "password": "123"\n}'
                          );
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition ${
                          isDark
                            ? "bg-black/40 border-emerald-900/50 text-zinc-300 hover:border-emerald-400/60"
                            : "bg-white/80 border-amber-500/20 text-slate-700 hover:border-pink-400"
                        }`}
                      >
                        Quick /register
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05, y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => {
                          setMethod("GET");
                          setTargetUrl(`${project.baseUrl}/api/auth/me`);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition ${
                          isDark
                            ? "bg-black/40 border-emerald-900/50 text-zinc-300 hover:border-emerald-400/60"
                            : "bg-white/80 border-amber-500/20 text-slate-700 hover:border-pink-400"
                        }`}
                      >
                        Quick /me
                      </motion.button>
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6">
                  <AnimatePresence mode="wait">
                    {workspaceTab === "guide" && project?.instructions?.length > 0 ? (
                      <motion.div
                        key="guide-pane"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-3"
                      >
                        <p
                          className={`text-xs font-semibold uppercase tracking-wider ${
                            isDark ? "text-amber-400" : "text-amber-600"
                          }`}
                        >
                          Where to Paste Base URL
                        </p>
                        <ol
                          className={`list-decimal list-inside space-y-2.5 text-sm leading-relaxed ${
                            isDark ? "text-zinc-200" : "text-slate-700"
                          }`}
                        >
                          {project.instructions.map((step, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.05 * i }}
                            >
                              {step}
                            </motion.li>
                          ))}
                        </ol>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="tester-pane"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-4"
                      >
                        {/* Request Row */}
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <select
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                            className={`text-xs font-bold sm:w-28 ${inputClass} ${methodBadgeColor(
                              method
                            )}`}
                          >
                            <option value="GET">GET</option>
                            <option value="POST">POST</option>
                            <option value="PUT">PUT</option>
                            <option value="PATCH">PATCH</option>
                            <option value="DELETE">DELETE</option>
                          </select>

                          <input
                            type="text"
                            value={targetUrl}
                            onChange={(e) => setTargetUrl(e.target.value)}
                            placeholder="http://localhost:3000/mock/<slug>/products"
                            className={`flex-1 text-xs font-mono ${inputClass}`}
                          />

                          <motion.button
                            whileHover={{ scale: 1.04, y: -1 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={handleSendTestRequest}
                            disabled={sending || !targetUrl}
                            className={`px-5 py-2.5 rounded-xl disabled:opacity-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 ${primaryBtn}`}
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{sending ? "Sending..." : "Send"}</span>
                          </motion.button>
                        </div>

                        {/* Bearer Token */}
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex items-center gap-1.5 text-xs font-medium shrink-0 ${mutedText}`}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Token
                          </span>
                          <input
                            type="text"
                            value={mockToken}
                            onChange={(e) => setMockToken(e.target.value)}
                            placeholder="Auto-fills when you hit mock /login or /register"
                            className={`w-full py-2 text-xs font-mono ${inputClass}`}
                          />
                        </div>

                        {/* JSON Body */}
                        <AnimatePresence initial={false}>
                          {["POST", "PUT", "PATCH"].includes(method) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.22, ease: EASE_OUT }}
                              className="overflow-hidden"
                            >
                              <label className={`block text-xs font-medium mb-1.5 ${mutedText}`}>
                                JSON Request Body
                              </label>
                              <textarea
                                rows={4}
                                value={bodyText}
                                onChange={(e) => setBodyText(e.target.value)}
                                className={`w-full p-3 text-xs font-mono ${inputClass}`}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Response Payload */}
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className={`font-medium ${mutedText}`}>Response Payload</span>
                            {responseBox && (
                              <span className="font-mono">
                                Status:{" "}
                                <strong
                                  className={
                                    responseBox.status >= 200 && responseBox.status < 300
                                      ? "text-emerald-400"
                                      : "text-rose-500"
                                  }
                                >
                                  {responseBox.status}
                                </strong>{" "}
                                • {responseBox.ms}ms
                              </span>
                            )}
                          </div>
                          <pre
                            className={`relative p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-80 border ${
                              isDark
                                ? "bg-black/60 border-emerald-900/50 text-emerald-300"
                                : "bg-slate-900/95 border-slate-800 text-cyan-300"
                            }`}
                          >
                            <AnimatePresence mode="wait">
                              <motion.code
                                key={
                                  responseBox
                                    ? JSON.stringify(responseBox.data).slice(0, 30)
                                    : "empty"
                                }
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.18 }}
                                className="block whitespace-pre"
                              >
                                {responseBox
                                  ? JSON.stringify(responseBox.data, null, 2)
                                  : "// Select an endpoint or send a request above to inspect live JSON"}
                              </motion.code>
                            </AnimatePresence>
                          </pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}