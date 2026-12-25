import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import Navbar from "../components/Navbar";
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Lock,
} from "lucide-react";

const EASE_OUT = [0.22, 1, 0.36, 1];
const SPRING = { type: "spring", stiffness: 360, damping: 30 };

const PLANS = {
  pro: {
    id: "pro",
    name: "Pro Developer",
    quota: "500 MB Sandbox",
    monthly: 299,
    yearly: 239 * 12,
  },
  team: {
    id: "team",
    name: "Team Studio",
    quota: "2 GB Shared Sandbox",
    monthly: 799,
    yearly: 639 * 12,
  },
};

export default function BillingPage() {
  const { isDark } = useTheme();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const initialPlan = PLANS[searchParams.get("plan")] ? searchParams.get("plan") : "pro";
  const initialCycle = searchParams.get("cycle") === "yearly" ? "yearly" : "monthly";

  const [selectedPlanId, setSelectedPlanId] = useState(initialPlan);
  const [cycle, setCycle] = useState(initialCycle);
  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({ name: "", number: "", expiry: "", cvv: "" });
  const [processing, setProcessing] = useState(false);
  const [paidOrder, setPaidOrder] = useState(null);

  const plan = PLANS[selectedPlanId];
  const amount = cycle === "yearly" ? plan.yearly : plan.monthly;

  const handlePay = (e) => {
    e.preventDefault();
    if (method === "upi" && !upiId.trim()) {
      return toast.warning("Enter a UPI ID to continue.");
    }
    if (method === "card" && (!card.name.trim() || !card.number.trim())) {
      return toast.warning("Enter cardholder name and card number.");
    }

    setProcessing(true);
    setTimeout(() => {
      const order = {
        id: `SP-${Math.floor(100000 + Math.random() * 900000)}`,
        plan: plan.name,
        planId: plan.id,
        cycle,
        amount,
        method: method === "upi" ? upiId.trim() : `Card •••• ${card.number.slice(-4)}`,
      };
      try {
        localStorage.setItem("spindro_demo_plan", JSON.stringify(order));
      } catch {
        // ignore storage errors
      }
      setPaidOrder(order);
      setProcessing(false);
      toast.success(`${plan.name} activated (demo mode).`);
    }, 1000);
  };

  // Option A Theme Tokens
  const glassCard = `rounded-3xl festive-glass ${isDark ? "dark" : ""}`;
  const mutedText = isDark ? "text-zinc-400" : "text-slate-600";
  const accentText = isDark ? "text-emerald-400" : "text-pink-600";

  const inputClass = `w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none transition ${
    isDark
      ? "bg-black/40 border-emerald-900/50 text-zinc-100 placeholder-zinc-500 focus:border-emerald-400"
      : "bg-white/80 border-amber-500/20 text-slate-900 placeholder-slate-400 focus:border-pink-500"
  }`;

  const primaryBtn = isDark
    ? "bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-500 hover:brightness-110 text-white shadow-lg shadow-emerald-900/40"
    : "bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:brightness-105 text-white shadow-lg shadow-pink-500/25";

  const secondaryBtn = `px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
    isDark
      ? "bg-black/35 border-emerald-900/50 text-zinc-200 hover:border-emerald-400/60"
      : "bg-white/80 border-amber-500/20 text-slate-800 hover:border-pink-400"
  }`;

  return (
    <div
      className={`min-h-screen relative z-10 transition-colors duration-300 ${
        isDark ? "text-zinc-100" : "text-slate-900"
      }`}
    >
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className={`text-[11px] font-mono uppercase tracking-wider font-semibold mb-1 ${accentText}`}>
              Checkout • Demo Mode
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {paidOrder ? "Upgrade complete" : "Complete your upgrade"}
            </h1>
          </div>

          <Link to="/plans" className={secondaryBtn}>
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Plans
          </Link>
        </motion.div>

        <AnimatePresence mode="wait">
          {paidOrder ? (
            /* Success State */
            <motion.section
              key="paid-state"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className={`${glassCard} p-7 sm:p-10 max-w-xl mx-auto text-center space-y-5`}
            >
              <div
                className={`h-14 w-14 rounded-2xl mx-auto flex items-center justify-center ${
                  isDark ? "bg-emerald-500/15 text-emerald-400" : "bg-pink-500/10 text-pink-600"
                }`}
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-xl font-bold">{paidOrder.plan} activated</h2>
                <p className={`text-xs sm:text-sm mt-1.5 ${mutedText}`}>
                  Reference ID <span className="font-mono font-semibold">{paidOrder.id}</span> • No
                  real charge was made.
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border text-xs space-y-2 text-left ${
                  isDark ? "bg-black/35 border-emerald-900/50" : "bg-white/75 border-amber-500/20"
                }`}
              >
                <div className="flex justify-between">
                  <span className={mutedText}>Billing cycle</span>
                  <span className="font-semibold capitalize">{paidOrder.cycle}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedText}>Paid via</span>
                  <span className="font-mono">{paidOrder.method}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-white/[0.08]">
                  <span className={mutedText}>Amount (demo)</span>
                  <span className={`font-mono font-bold ${accentText}`}>
                    ₹{paidOrder.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link
                  to="/studio/mock"
                  className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${primaryBtn}`}
                >
                  Open Mock Studio
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link to="/usage" className={secondaryBtn}>
                  View Usage
                </Link>
              </div>
            </motion.section>
          ) : (
            /* Checkout Form + Summary */
            <motion.div
              key="checkout-state"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_OUT }}
              className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start"
            >
              {/* Left: Payment Form */}
              <form onSubmit={handlePay} className={`${glassCard} p-6 sm:p-7 space-y-5`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">Payment Method</h2>
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-mono ${mutedText}`}>
                    <Lock className="w-3.5 h-3.5" />
                    Dummy Checkout
                  </span>
                </div>

                {/* Method Switcher */}
                <div
                  className={`grid grid-cols-2 p-1 rounded-2xl border ${
                    isDark ? "bg-black/45 border-emerald-900/50" : "bg-white/75 border-amber-500/20"
                  }`}
                >
                  {[
                    { id: "upi", label: "UPI", icon: Smartphone },
                    { id: "card", label: "Card", icon: CreditCard },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = method === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMethod(tab.id)}
                        className={`relative py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                          active
                            ? "text-white"
                            : isDark
                            ? "text-zinc-400 hover:text-zinc-200"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="billingTabPill"
                            transition={SPRING}
                            className={`absolute inset-0 rounded-xl -z-10 ${
                              isDark
                                ? "bg-gradient-to-r from-emerald-600 to-amber-500"
                                : "bg-gradient-to-r from-pink-500 to-amber-500"
                            }`}
                          />
                        )}
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {method === "upi" ? (
                  <div className="space-y-2">
                    <label className={`block text-xs font-semibold ${mutedText}`}>
                      UPI ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@okaxis"
                      className={inputClass}
                    />
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div>
                      <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                        Name on Card
                      </label>
                      <input
                        type="text"
                        value={card.name}
                        onChange={(e) => setCard({ ...card, name: e.target.value })}
                        placeholder="Abhinav Sharma"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                        Card Number
                      </label>
                      <input
                        type="text"
                        maxLength={19}
                        value={card.number}
                        onChange={(e) => setCard({ ...card, number: e.target.value })}
                        placeholder="4242 4242 4242 4242"
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                          Expiry
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={card.expiry}
                          onChange={(e) => setCard({ ...card, expiry: e.target.value })}
                          placeholder="08/29"
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className={`block text-xs font-semibold mb-1.5 ${mutedText}`}>
                          CVV
                        </label>
                        <input
                          type="password"
                          maxLength={4}
                          value={card.cvv}
                          onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                          placeholder="•••"
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={processing}
                  className={`w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 ${primaryBtn}`}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing payment...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Pay ₹{amount.toLocaleString("en-IN")}
                    </>
                  )}
                </motion.button>
              </form>

              {/* Right: Order Summary */}
              <div className={`${glassCard} p-6 sm:p-7 space-y-5`}>
                <h2 className="text-base font-bold">Order Summary</h2>

                <div className="grid grid-cols-2 gap-2">
                  {Object.values(PLANS).map((p) => {
                    const active = selectedPlanId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPlanId(p.id)}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? isDark
                              ? "bg-emerald-500/15 border-emerald-400/70"
                              : "bg-pink-500/10 border-pink-500/60"
                            : isDark
                            ? "bg-black/30 border-emerald-900/40 hover:border-emerald-700"
                            : "bg-white/60 border-amber-500/15 hover:border-pink-300"
                        }`}
                      >
                        <div className="text-xs font-bold">{p.name}</div>
                        <div className={`text-[10px] font-mono mt-0.5 ${mutedText}`}>{p.quota}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={mutedText}>Billing cycle</span>
                  <button
                    type="button"
                    onClick={() => setCycle((c) => (c === "monthly" ? "yearly" : "monthly"))}
                    className={`font-semibold cursor-pointer hover:underline ${accentText}`}
                  >
                    Switch to {cycle === "monthly" ? "Yearly" : "Monthly"}
                  </button>
                </div>

                <div
                  className={`flex items-center justify-between pt-4 border-t text-sm font-bold ${
                    isDark ? "border-emerald-900/40" : "border-amber-500/15"
                  }`}
                >
                  <span>Total</span>
                  <span className={`font-mono ${accentText}`}>
                    ₹{amount.toLocaleString("en-IN")}
                    <span className={`text-xs font-normal ${mutedText}`}>
                      /{cycle === "yearly" ? "yr" : "mo"}
                    </span>
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}