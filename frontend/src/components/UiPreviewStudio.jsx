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
  Info,
  Zap,
  Globe,
  Trash2,
  ChevronDown,
  ChevronUp,
  Terminal,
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
const VIRTUAL_DB_KEY = "spindro_virtual_db_v1";

function buildSameOriginPreviewHtml(files = {}, mode = "virtual", backendPort = "5000") {
  const apiCode = files["/api.js"] || files["api.js"] || "";
  const appCode = files["/App.js"] || files["App.js"] || "";

  const cleanApi = apiCode.replace(/cors\(\s*\{[^}]*\}\s*\)/g, "cors()");
  const cleanApp = appCode.replace(/cors\(\s*\{[^}]*\}\s*\)/g, "cors()");

  const safeApiJson = JSON.stringify(cleanApi).replace(/<\/script>/gi, "<\\/script>");
  const safeAppJson = JSON.stringify(cleanApp).replace(/<\/script>/gi, "<\\/script>");

  const virtualBackendScript =
    mode === "virtual"
      ? `
      (function setupVirtualBackend() {
        const originalFetch = window.fetch.bind(window);
        const DB_KEY = "${VIRTUAL_DB_KEY}";
        let memoryFallback = {};

        const readDB = () => {
          try {
            const raw = localStorage.getItem(DB_KEY);
            return raw ? JSON.parse(raw) : { ...memoryFallback };
          } catch {
            return { ...memoryFallback };
          }
        };

        const writeDB = (db) => {
          memoryFallback = db;
          try {
            localStorage.setItem(DB_KEY, JSON.stringify(db));
          } catch {
            // Browser storage full hone par in-memory fallback chalega
          }
        };

        const jsonRes = (data, status = 200) =>
          Promise.resolve(
            new Response(JSON.stringify(data), {
              status,
              headers: { "Content-Type": "application/json" },
            })
          );

        window.fetch = async (input, init = {}) => {
          const urlStr = typeof input === "string" ? input : input?.url || "";
          const isLocalApi =
            urlStr.includes("localhost:") ||
            urlStr.includes("127.0.0.1:") ||
            urlStr.startsWith("/api");

          // CDN/external assets ko normal fetch par jane do
          if (!isLocalApi) return originalFetch(input, init);

          const method = (init.method || (typeof input === "object" && input?.method) || "GET").toUpperCase();
          let body = {};
          if (init.body && typeof init.body === "string") {
            try {
              body = JSON.parse(init.body);
            } catch {}
          }

          let pathname = urlStr;
          try {
            pathname = new URL(urlStr, "http://localhost:${backendPort || "5000"}").pathname;
          } catch {}

          // 1. Auth Endpoints
          if (
            pathname.includes("/auth/login") ||
            pathname.includes("/auth/register") ||
            pathname.includes("/auth/signup")
          ) {
            const user = {
              id: "demo-user-1",
              _id: "demo-user-1",
              name: body.name || "Demo User",
              email: body.email || "demo@spindro.dev",
            };
            return jsonRes({
              success: true,
              token: "virtual-demo-token",
              user,
              message: "Authenticated via Virtual Demo Backend",
            });
          }

          if (pathname.includes("/auth/me") || pathname.includes("/auth/profile")) {
            return jsonRes({
              success: true,
              user: {
                id: "demo-user-1",
                _id: "demo-user-1",
                name: "Demo User",
                email: "demo@spindro.dev",
              },
            });
          }

          if (pathname.includes("/auth/logout")) {
            return jsonRes({ success: true, message: "Logged out (Virtual Demo)" });
          }

          if (pathname.includes("/health")) {
            return jsonRes({ success: true, message: "Virtual Backend is healthy" });
          }

          // 2. Generic CRUD Endpoints (e.g. /api/tasks, /api/tasks/:id)
          const cleanPath = pathname.replace(/^\\/api\\/?/, "").replace(/^\\/+|\\/+$/g, "");
          const parts = cleanPath.split("/").filter(Boolean);
          const collection = parts[0] || "items";
          const itemId = parts[1];

          const db = readDB();
          if (!Array.isArray(db[collection])) db[collection] = [];

          if (method === "GET") {
            if (itemId) {
              const found = db[collection].find((i) => String(i._id || i.id) === String(itemId));
              return found
                ? jsonRes({ success: true, data: found, item: found })
                : jsonRes({ success: false, message: "Item not found" }, 404);
            }
            return jsonRes({
              success: true,
              count: db[collection].length,
              data: db[collection],
              [collection]: db[collection],
            });
          }

          if (method === "POST") {
            const newId = String(Date.now());
            const newItem = {
              _id: newId,
              id: newId,
              completed: false,
              ...body,
              createdAt: new Date().toISOString(),
            };
            db[collection].unshift(newItem);
            writeDB(db);
            return jsonRes({ success: true, data: newItem, item: newItem }, 201);
          }

          if (method === "PUT" || method === "PATCH") {
            const idx = db[collection].findIndex((i) => String(i._id || i.id) === String(itemId));
            if (idx > -1) {
              db[collection][idx] = { ...db[collection][idx], ...body, updatedAt: new Date().toISOString() };
              writeDB(db);
              return jsonRes({ success: true, data: db[collection][idx], item: db[collection][idx] });
            }
            return jsonRes({ success: false, message: "Item not found" }, 404);
          }

          if (method === "DELETE") {
            db[collection] = db[collection].filter((i) => String(i._id || i.id) !== String(itemId));
            writeDB(db);
            return jsonRes({ success: true, message: "Deleted in Virtual Demo Mode" });
          }

          return jsonRes({ success: true, message: "Virtual response OK" });
        };
      })();
    `
      : "";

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
      ${virtualBackendScript}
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
  const [previewMode, setPreviewMode] = useState("virtual"); // "virtual" | "live"
  const [showGuide, setShowGuide] = useState(true);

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
  const totalLimitMB = (storageLimitBytes / (1024 * 1024)).toFixed(0);
  const isQuotaFull = remainingBytes <= 0;

  const previewHtml = useMemo(() => {
    if (!result?.files) return "";
    return buildSameOriginPreviewHtml(result.files, previewMode, backendPort.trim() || "5000");
  }, [result, previewMode, backendPort]);

  const handleResetVirtualData = () => {
    try {
      localStorage.removeItem(VIRTUAL_DB_KEY);
    } catch {}
    setIframeKey((k) => k + 1);
    toast.success("Virtual Demo data reset!");
  };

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
          `${totalLimitMB} MB Free-Tier limit exceeded! Clean archive is ${fileMB} MB, only ${remMB} MB remaining.`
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
      setPreviewMode("virtual");
      setIframeKey((k) => k + 1);
      toast.success("Interactive UI ready in Virtual Demo Mode (no CORS errors)!");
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
    const port = backendPort.trim() || "5000";

    // Ready-to-run Vite + React project so users don't have to initialize manually
    zip.file(
      "package.json",
      JSON.stringify(
        {
          name: `spindro-ui-${selectedTheme}`,
          private: true,
          version: "1.0.0",
          type: "module",
          scripts: {
            dev: "vite",
            build: "vite build",
            preview: "vite preview",
          },
          dependencies: {
            react: "^18.3.1",
            "react-dom": "^18.3.1",
          },
          devDependencies: {
            "@vitejs/plugin-react": "^4.3.1",
            vite: "^5.4.0",
          },
        },
        null,
        2
      )
    );

    zip.file(
      "vite.config.js",
      `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:${port}",
    },
  },
});
`
    );

    zip.file(
      "index.html",
      `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Spindro Generated UI</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-zinc-950 text-zinc-100 antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`
    );

    zip.file(
      "src/main.jsx",
      `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.js";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
    );

    Object.entries(result.files).forEach(([filePath, code]) => {
      const cleanName = filePath.replace(/^\/+/, "");
      zip.file(`src/${cleanName}`, code);
    });

    zip.file(
      "README.md",
      `# Spindro Generated UI (${selectedTheme})

## Quick Start
1. Extract this ZIP.
2. Run:
   \`\`\`bash
   npm install
   npm run dev
   \`\`\`
3. Open http://localhost:5173 (requests to \`/api\` proxy to \`http://localhost:${port}\`).
`
    );

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spindro-ui-${selectedTheme}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Ready-to-run React project ZIP downloaded!");
  };

  // Option A Theme Tokens (Dark Christmas / Light Holi)
  const glassCard = `rounded-3xl overflow-hidden festive-glass ${isDark ? "dark" : ""}`;
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const accentText = isDark ? "text-amber-400" : "text-cyan-700";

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
                  Mode 2 • Interactive Live UI Studio
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                  Generate Interactive Frontend from Backend ZIP
                </h2>
                <p className={`text-xs mt-1 ${mutedText}`}>
                  Upload your Express/Node backend .zip. Spindro runs an instant{" "}
                  <strong className={accentText}>Virtual Demo Backend</strong> inside your
                  browser—no CORS errors, no setup, and zero database load.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start lg:self-auto">
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full border transition cursor-pointer ${
                    isDark
                      ? "bg-black/35 border-emerald-900/50 text-amber-300 hover:border-amber-400/60"
                      : "bg-white/80 border-amber-500/25 text-cyan-700 hover:border-cyan-500"
                  }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  How it works
                  {showGuide ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <span
                  className={`text-[11px] font-mono px-2.5 py-1.5 rounded-full border ${
                    isDark
                      ? "bg-black/35 border-emerald-900/50 text-emerald-300"
                      : "bg-white/80 border-amber-500/20 text-pink-600"
                  }`}
                >
                  {(remainingBytes / (1024 * 1024)).toFixed(1)} MB left
                </span>
              </div>
            </div>

            {/* CLEAR STEP-BY-STEP INSTRUCTIONS PANEL */}
            <AnimatePresence initial={false}>
              {showGuide && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden mb-5"
                >
                  <div
                    className={`rounded-2xl p-4 border text-xs grid grid-cols-1 md:grid-cols-3 gap-4 ${
                      isDark
                        ? "bg-black/35 border-emerald-900/50"
                        : "bg-white/70 border-amber-500/20"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className={`font-semibold flex items-center gap-1.5 ${accentText}`}>
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-current/15 text-[10px]">
                          1
                        </span>
                        Upload & Generate
                      </div>
                      <p className={`leading-relaxed ${mutedText}`}>
                        Select your Node/Express backend <code>.zip</code> (we automatically strip{" "}
                        <code>node_modules</code> & <code>.env</code> in your browser), pick a
                        theme, and hit <strong>Generate Live UI</strong>.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className={`font-semibold flex items-center gap-1.5 ${accentText}`}>
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-current/15 text-[10px]">
                          2
                        </span>
                        Test Instantly (Virtual Demo)
                      </div>
                      <p className={`leading-relaxed ${mutedText}`}>
                        By default, preview uses an <strong>in-browser Virtual Backend</strong>.
                        Login, signup, create, edit & delete work immediately using your browser
                        storage—your MongoDB Atlas is never touched.
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className={`font-semibold flex items-center gap-1.5 ${accentText}`}>
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-current/15 text-[10px]">
                          3
                        </span>
                        Connect Real Backend (Optional)
                      </div>
                      <p className={`leading-relaxed ${mutedText}`}>
                        Switch to <strong>Live Localhost</strong> to hit{" "}
                        <code>localhost:{backendPort}</code> (allow{" "}
                        <em>Local network access</em> in Chrome Site Settings), or download the
                        ready-to-run ZIP and run <code>npm install && npm run dev</code>.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isQuotaFull && (
              <div className="mb-4 p-3 rounded-xl text-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  {totalLimitMB} MB free-tier quota reached. Check your Profile page for usage
                  details.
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
                  1. Backend Archive (.zip)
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
                  2. UI Visual Theme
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
                    3. Port
                  </label>
                  <input
                    type="text"
                    value={backendPort}
                    onChange={(e) => setBackendPort(e.target.value)}
                    placeholder="5000"
                    title="Used when switching to Live Localhost mode or downloading the ZIP"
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
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* View Switch: Preview / Source Code */}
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

                  {/* Backend Mode Switch: Virtual Demo / Live Localhost */}
                  {viewTab === "preview" && (
                    <div
                      className={`flex p-1 rounded-xl border ${
                        isDark
                          ? "bg-black/45 border-emerald-900/50"
                          : "bg-white/75 border-amber-500/20"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewMode("virtual");
                          setIframeKey((k) => k + 1);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                          previewMode === "virtual"
                            ? isDark
                              ? "bg-emerald-600 text-white"
                              : "bg-emerald-500 text-white"
                            : isDark
                            ? "text-zinc-400 hover:text-zinc-200"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                        Virtual Demo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewMode("live");
                          setIframeKey((k) => k + 1);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                          previewMode === "live"
                            ? isDark
                              ? "bg-amber-600 text-white"
                              : "bg-cyan-600 text-white"
                            : isDark
                            ? "text-zinc-400 hover:text-zinc-200"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Globe className="w-3 h-3" />
                        Live Localhost
                      </button>
                    </div>
                  )}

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

                  {viewTab === "preview" && previewMode === "virtual" && (
                    <button
                      type="button"
                      onClick={handleResetVirtualData}
                      title="Clear saved Virtual Demo data"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
                        isDark
                          ? "bg-black/40 border-emerald-900/50 text-zinc-300 hover:border-rose-400/60 hover:text-rose-300"
                          : "bg-white/80 border-amber-500/20 text-slate-600 hover:border-rose-400 hover:text-rose-600"
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                      Reset Demo Data
                    </button>
                  )}

                  <span className={`hidden xl:inline-flex items-center gap-1.5 text-xs ${mutedText}`}>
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
                  Download Ready-to-Run ZIP
                </motion.button>
              </div>

              {/* MODE-SPECIFIC CONTEXT BANNER */}
              {viewTab === "preview" && (
                <div
                  className={`px-5 py-2.5 border-b text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                    previewMode === "virtual"
                      ? isDark
                        ? "bg-emerald-950/35 border-emerald-900/40 text-emerald-300"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : isDark
                      ? "bg-amber-950/35 border-amber-900/40 text-amber-200"
                      : "bg-amber-50 border-amber-200 text-amber-900"
                  }`}
                >
                  {previewMode === "virtual" ? (
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <strong>Virtual Demo Active:</strong> All API requests are simulated inside
                        your browser (saved in <code>localStorage</code>). No CORS errors, no real
                        server or database needed.
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <strong>Live Localhost Mode:</strong> Calls{" "}
                        <code>http://localhost:{backendPort}</code> directly. Ensure your server is
                        running with <code>cors()</code> enabled. If Chrome blocks loopback access:
                        click the <strong>Site Settings icon</strong> in the address bar → set{" "}
                        <strong>Local network access</strong> to <strong>Allow</strong>.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* SAME-ORIGIN LIVE PREVIEW OR CODE EDITOR */}
              {viewTab === "preview" ? (
                <iframe
                  key={`${iframeKey}-${previewMode}`}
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