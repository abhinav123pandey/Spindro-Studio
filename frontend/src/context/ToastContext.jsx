import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 4200) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const toast = {
    success: (msg, dur) => showToast(msg, "success", dur),
    error: (msg, dur) => showToast(msg, "error", dur),
    warning: (msg, dur) => showToast(msg, "warning", dur),
    info: (msg, dur) => showToast(msg, "info", dur),
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      {/* Floating Toast Container (Top-Right) */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((item) => {
          const styles = {
            success: "bg-zinc-900/95 border-emerald-500/40 text-emerald-200 shadow-emerald-950/40",
            error: "bg-zinc-900/95 border-rose-500/40 text-rose-200 shadow-rose-950/40",
            warning: "bg-zinc-900/95 border-amber-500/40 text-amber-200 shadow-amber-950/40",
            info: "bg-zinc-900/95 border-indigo-500/40 text-indigo-200 shadow-indigo-950/40",
          }[item.type];

          const Icon = {
            success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />,
            error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />,
            warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />,
            info: <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />,
          }[item.type];

          return (
            <div
              key={item.id}
              className={`pointer-events-auto animate-toast-in flex items-start gap-3 p-3.5 rounded-xl border backdrop-blur-md shadow-2xl text-xs leading-relaxed ${styles}`}
            >
              {Icon}
              <p className="flex-1 font-medium">{item.message}</p>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                className="text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);