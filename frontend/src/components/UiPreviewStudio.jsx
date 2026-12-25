import React, { useState, useMemo } from "react";
import JSZip from "jszip";
import { motion, AnimatePresence } from "framer-motion";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
} from "@codesandbox/sandpack-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiFetch } from "../utils/api";
import { createCleanZip } from "../utils/zipCleaner";
import Navbar from "./Navbar";
import {
  UploadCloud,
  FileArchive,
  Loader2,
  Sparkles,
  Eye,
  Code2,
  Download,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 360, damping: 30 };

const THEMES = [
  { id: "dark-saas", label: "Dark SaaS" },
  { id: "minimal-light", label: "Minimal Light" },
  { id: "cyber-glass", label: "Cyber Glass" },
  { id: "corporate-blue", label: "Corporate Blue" },
];

const LAST_PREVIEW_CACHE_KEY = "spindro_last_ui_preview";

function buildSameOriginPreviewHtml(files = {}) {
  const apiCode = files["/api.js"] || files["api.js"] || "";
  const appCode = files["/App.js"] || files["App.js"] || "";

  const cleanApi = apiCode.replace(/cors\(\s*\{[^}]*\}\s*\)/g, "cors()");
  const cleanApp = appCode.replace(/cors\(\s*\{[^}]*\}\s*\)/g, "cors()");

  const safeApiJson = JSON.stringify(cleanApi).replace(/<\/script>/gi, "<\\/script>");
  const safeAppJson = JSON.stringify(cleanApp).replace(/<\/script>/gi, "<\\/script>");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.tailwindcss.com"></script>
    <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  </head>
  <body class="bg-zinc-950 text-zinc-100 antialiased">
    <div id="root"></div>
    <script>
      (function () {
        const rootEl = document.getElementById("root");
        const showErr = (title, detail) => {
          rootEl.innerHTML =
            '<div style="padding:24px;font-family:monospace;color:#fda4af;background:#18181b;min-height:100vh;">' +
            '<h3 style="margin:0 0 8px;color:#fb7185;">' + title + '</h3>' +
            '<pre style="white-space:pre-wrap;font-size:12px;color:#e4e4e7;">' + detail + '</pre>' +
            '</div>';
        };

        try {
          const apiSource = ${safeApiJson};
          const appSource = ${safeAppJson};

          const moduleCache = {
            react: Object.assign({ default: React }, React),
            "react-dom": Object.assign({ default: ReactDOM }, ReactDOM),
            "react-dom/client": Object.assign({ default: ReactDOM }, ReactDOM),
          };

          const compileModule = (sourceCode, filename) => {
            const transformed = Babel.transform(sourceCode, {
              filename,
              sourceType: "module",
              presets: [
                ["react", { runtime: "classic" }],
                ["env", { modules: "commonjs" }],
              ],
            }).code;

            const mod = { exports: {} };
            const localRequire = (id) => {
              if (moduleCache[id]) return moduleCache[id];
              if (id === "./api" || id === "./api.js" || id === "/api.js") {
                return moduleCache["./api"] || {};
              }
              throw new Error("Unsupported module import in preview: " + id);
            };

            const fn = new Function("exports", "require", "module", transformed);
            fn(mod.exports, localRequire, mod);
            return mod.exports;
          };

          if (apiSource.trim()) {
            moduleCache["./api"] = compileModule(apiSource, "api.js");
          }

          const appExports = compileModule(appSource, "App.js");
          const AppComponent = appExports.default || appExports.App;

          if (!AppComponent) {
            showErr("Preview Render Notice", "Generated App.js did not export a default App component.");
            return;
          }

          ReactDOM.createRoot(rootEl).render(React.createElement(AppComponent));
        } catch (err) {
          showErr("Live Preview Runtime Error", err && err.stack ? err.stack : String(err));
        }
      })();
    </script>
  </body>
</html>`;
}

export default function UiPreviewStudio() {
  const { isDark } = useTheme();
  const {
    canUploadBytes,
    recordUploadBytes,
    storageUsedBytes,
    storageLimitBytes,
  } = useAuth();
  const { toast } = useToast();

  const [rawFile, setRawFile] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState("dark-saas");
  const [backendPort, setBackendPort] = useState("5000");

  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [result, setResult] = useState(() => {
    try {
      const saved = localStorage.getItem(LAST_PREVIEW_CACHE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [viewTab, setViewTab] = useState("preview");
  const [iframeKey, setIframeKey] = useState(0);

  const remainingBytes = Math.max(0, storageLimitBytes - storageUsedBytes);
  const isQuotaFull = remainingBytes <= 0;

  const previewHtml = useMemo(() => {
    if (!result?.files) return "";
    return buildSameOriginPreviewHtml(result.files);
  }, [result]);

  const handleGenerateUi = async (e) => {
    e.preventDefault();
    if (!rawFile) {
      return toast.warning("Please upload your backend .zip archive first.");
    }

    setGenerating(true);

    try {
      setStatusMsg("Cleaning backend ZIP in browser...");
      const cleanedZip = await createCleanZip(rawFile);

      if (!canUploadBytes(cleanedZip.size)) {
        const remMB = (remainingBytes / (1024 * 1024)).toFixed(2);
        const fileMB = (cleanedZip.size / (1024 * 1024)).toFixed(2);
        toast.error(
          `50 MB Free-Tier limit exceeded! Clean archive is ${fileMB} MB, only ${remMB} MB remaining.`
        );
        return;
      }

      setStatusMsg("Analyzing routes & generating themed React UI...");
      const formData = new FormData();
      formData.append("zipFile", cleanedZip);
      formData.append("theme", selectedTheme);
      formData.append("backendPort", backendPort.trim() || "5000");

      const data = await apiFetch("/api/ui-preview/generate", {
        method: "POST",
        body: formData,
      });

      recordUploadBytes(cleanedZip.size);
      setResult(data);
      try {
        localStorage.setItem(LAST_PREVIEW_CACHE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage quota limits
      }
      setViewTab("preview");
      setIframeKey((k) => k + 1);
      toast.success("Interactive UI generated and connected to localhost!");
    } catch (err) {
      toast.error(err.message || "Failed to generate UI preview.");
    } finally {
      setGenerating(false);
      setStatusMsg("");
    }
  };

  const handleDownloadGeneratedZip = async () => {
    if (!result?.files) return;
    const zip = new JSZip();

    Object.entries(result.files).forEach(([filePath, code]) => {
      const cleanName = filePath.replace(/^\/+/, "");
      zip.file(`src/${cleanName}`, code);
    });

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spindro-ui-${selectedTheme}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Generated frontend ZIP downloaded!");
  };

  // Option A Theme Tokens (Dark Christmas / Light Holi)
  const glassCard = `rounded-3xl overflow-hidden festive-glass ${isDark ? "dark" : ""}`;
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const accentText = isDark ? "text-amber-400" : "text-cyan-700";

  // ✅ Matches LandingPage / MockStudio / Plans / Usage button style exactly
  const primaryBtn = isDark
    ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
    : "bg-gradient-to-r from-pink-500 to-amber-500 hover:opacity-95 text-white shadow-lg shadow-pink-500/20";

  const inputClass = `px-3.5 py-2.5 rounded-xl text-xs font-mono border focus:outline-none transition ${
    isDark
      ? "bg-black/40 border-emerald-900/50 text-zinc-100 placeholder-zinc-500 focus:border-amber-400"
      : "bg-white/80 border-amber-500/20 text-slate-900 placeholder-slate-400 focus:border-cyan-500"
  }`;

  return (
    <div
      className={`min-h-screen relative z-10 flex flex-col transition-colors duration-300 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* TOP CONFIGURATION BAR */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className={glassCard}
        >
          <div className="h-[2px] w-full overflow-hidden relative">
            <motion.div
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
              className={`h-full w-1/2 ${
                isDark
                  ? "bg-gradient-to-r from-transparent via-amber-400 to-emerald-400"
                  : "bg-gradient-to-r from-transparent via-cyan-500 to-pink-500"
              }`}
            />
          </div>

          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
              <div>
                <div
                  className={`flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-wider mb-1 ${accentText}`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Mode 2 • Same-Origin Live UI Studio
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                  Generate Interactive Frontend from Backend ZIP
                </h2>
                <p className={`text-xs mt-1 ${mutedText}`}>
                  Upload your Express/Node backend .zip. Spindro mounts a same-origin live UI wired
                  directly to{" "}
                  <code className={`font-mono font-semibold ${accentText}`}>
                    localhost:{backendPort}
                  </code>{" "}
                  with zero browser flags required.
                </p>
              </div>

              <span
                className={`self-start lg:self-auto text-[11px] font-mono px-2.5 py-1 rounded-full border ${
                  isDark
                    ? "bg-black/35 border-emerald-900/50 text-emerald-300"
                    : "bg-white/80 border-amber-500/20 text-pink-600"
                }`}
              >
                {(remainingBytes / (1024 * 1024)).toFixed(1)} MB quota remaining
              </span>
            </div>

            {isQuotaFull && (
              <div className="mb-4 p-3 rounded-xl text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  50 MB free-tier quota reached. Check your Profile page for usage details.
                </span>
              </div>
            )}

            <form
              onSubmit={handleGenerateUi}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
            >
              {/* 1. ZIP Picker (4 cols) */}
              <div className="lg:col-span-4">
                <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                  Backend Archive (.zip)
                </label>
                <motion.label
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 border-dashed cursor-pointer transition ${
                    rawFile
                      ? isDark
                        ? "bg-amber-500/5 border-amber-400/70"
                        : "bg-cyan-500/5 border-cyan-500/70"
                      : isDark
                      ? "bg-black/30 border-emerald-900/60 hover:border-amber-400/60"
                      : "bg-white/65 border-amber-500/25 hover:border-cyan-500"
                  }`}
                >
                  <input
                    type="file"
                    accept=".zip"
                    onChange={(e) => setRawFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  {rawFile ? (
                    <>
                      <FileArchive className={`w-5 h-5 shrink-0 ${accentText}`} />
                      <span className="text-xs font-semibold truncate">{rawFile.name}</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className={`w-5 h-5 shrink-0 ${accentText}`} />
                      <span className={`text-xs ${mutedText}`}>Choose backend .zip...</span>
                    </>
                  )}
                </motion.label>
              </div>

              {/* 2. Theme Selector (4 cols) */}
              <div className="lg:col-span-4">
                <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                  UI Visual Theme
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {THEMES.map((t) => {
                    const active = selectedTheme === t.id;
                    return (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTheme(t.id)}
                        className={`px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? isDark
                              ? "bg-amber-600/90 border-amber-400/60 text-white shadow-sm"
                              : "bg-gradient-to-r from-cyan-600 to-teal-500 border-transparent text-white shadow-sm"
                            : isDark
                            ? "bg-black/35 border-emerald-900/50 text-zinc-300 hover:border-amber-400/50"
                            : "bg-white/75 border-amber-500/20 text-slate-700 hover:border-cyan-400"
                        }`}
                      >
                        <div className="text-[11px] font-semibold leading-tight">{t.label}</div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Local Port + Submit (4 cols) */}
              <div className="lg:col-span-4 flex gap-2">
                <div className="w-24 shrink-0">
                  <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                    Local Port
                  </label>
                  <input
                    type="text"
                    value={backendPort}
                    onChange={(e) => setBackendPort(e.target.value)}
                    placeholder="5000"
                    className={`w-full ${inputClass}`}
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={generating || isQuotaFull}
                  className={`flex-1 py-2.5 px-4 rounded-xl disabled:opacity-50 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${primaryBtn}`}
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="truncate">{statusMsg || "Building UI..."}</span>
                    </>
                  ) : (
                    "Generate Live UI"
                  )}
                </motion.button>
              </div>
            </form>
          </div>
        </motion.section>

        {/* GENERATED PREVIEW & CODE WORKSPACE */}
        <AnimatePresence>
          {result?.files && (
            <motion.section
              initial={{ opacity: 0, y: 20, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className={glassCard}
            >
              {/* Studio Toolbar */}
              <div
                className={`px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 ${
                  isDark
                    ? "border-emerald-900/40 bg-black/35"
                    : "border-amber-500/15 bg-white/55"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex p-1 rounded-xl border ${
                      isDark
                        ? "bg-black/45 border-emerald-900/50"
                        : "bg-white/75 border-amber-500/20"
                    }`}
                  >
                    {[
                      { id: "preview", label: "Live Preview", icon: Eye },
                      { id: "code", label: "Source Code", icon: Code2 },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const active = viewTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setViewTab(tab.id)}
                          className={`relative flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "text-white"
                              : isDark
                              ? "text-zinc-400 hover:text-zinc-200"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="uiPreviewViewTab"
                              transition={SPRING}
                              className={`absolute inset-0 rounded-lg -z-10 ${
                                isDark
                                  ? "bg-amber-600 shadow-[0_0_14px_rgba(217,119,6,0.4)]"
                                  : "bg-gradient-to-r from-cyan-600 to-teal-500 shadow-[0_0_14px_rgba(6,182,212,0.3)]"
                              }`}
                            />
                          )}
                          <Icon className="w-3.5 h-3.5" />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {viewTab === "preview" && (
                    <motion.button
                      whileHover={{ scale: 1.08, rotate: 90 }}
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() => setIframeKey((k) => k + 1)}
                      title="Reload Preview"
                      className={`p-2 rounded-xl border transition cursor-pointer ${
                        isDark
                          ? "bg-black/40 border-emerald-900/50 text-zinc-300 hover:border-amber-400/60"
                          : "bg-white/80 border-amber-500/20 text-slate-600 hover:border-cyan-400"
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </motion.button>
                  )}

                  <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs ${mutedText}`}>
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isDark ? "text-emerald-400" : "text-emerald-600"}`}
                    />
                    {result.detectedEndpoints?.length || 0} endpoints wired
                  </span>
                </div>

                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={handleDownloadGeneratedZip}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    isDark
                      ? "bg-black/40 border-emerald-900/60 hover:border-amber-400/70 text-zinc-100"
                      : "bg-white/85 border-amber-500/20 hover:border-cyan-500 text-slate-800"
                  }`}
                >
                  <Download className={`w-3.5 h-3.5 ${accentText}`} />
                  Download Frontend ZIP
                </motion.button>
              </div>

              {/* SAME-ORIGIN LIVE PREVIEW OR CODE EDITOR */}
              {viewTab === "preview" ? (
                <iframe
                  key={iframeKey}
                  title="Spindro Live UI Preview"
                  srcDoc={previewHtml}
                  className="w-full h-[680px] border-0 bg-zinc-950"
                />
              ) : (
                <SandpackProvider
                  template="react"
                  theme={isDark ? "dark" : "light"}
                  files={result.files}
                >
                  <SandpackLayout style={{ borderRadius: 0, border: "none" }}>
                    <SandpackCodeEditor
                      showTabs={true}
                      showLineNumbers={true}
                      style={{ height: "680px" }}
                    />
                  </SandpackLayout>
                </SandpackProvider>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}