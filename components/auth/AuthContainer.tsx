"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Check } from "lucide-react";

interface AuthContainerProps {
  initialMode: "login" | "signup";
}

export default function AuthContainer({ initialMode }: AuthContainerProps) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const isSignup = initialMode === "signup";

  const handleGoogleLogin = () => {
    setInfoMessage(null);
    setLoading(true);
    signIn("google", { callbackUrl: "/auth/redirect" });
  };

  const handleFacebookClick = () => {
    setInfoMessage("Facebook login is coming soon. Please use Continue with Google.");
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInfoMessage("Please use Continue with Google above to access your Fixvil account.");
  };

  return (
    <div className="fixed inset-0 bg-white overflow-y-auto flex items-center justify-center p-4 sm:p-6">
      {/* Elevated Popup Window Card */}
      <div className="relative z-30 w-full max-w-[420px] min-h-[500px] sm:min-h-0 flex flex-col justify-center bg-white rounded-3xl border border-emerald-100/90 shadow-[0_24px_60px_-12px_rgba(0,155,90,0.28)] ring-1 ring-emerald-500/15 px-6 py-10 sm:p-8 space-y-7 sm:space-y-5 animate-in fade-in zoom-in-95">
        {/* Brand Logo Header */}
        <div className="flex justify-center pb-1">
          <Link href="/" className="inline-flex items-center group">
            <img
              src="/logo/fixvil-login-logo.png"
              alt="Fixvil Logo"
              className="h-16 sm:h-20 w-auto object-contain group-hover:scale-105 transition-transform"
            />
          </Link>
        </div>

        {infoMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-[#046c4e]">
            {infoMessage}
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3.5">
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#009b5a] focus:border-transparent transition-all"
            />
          </div>

          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#009b5a] focus:border-transparent transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <button
              type="button"
              onClick={() => setRememberMe((prev) => !prev)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700"
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                  rememberMe
                    ? "bg-[#009b5a] border-[#009b5a] text-white"
                    : "bg-white border-slate-300"
                }`}
              >
                {rememberMe && <Check className="w-3 h-3 stroke-[3]" />}
              </span>
              <span>Remember me</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setInfoMessage("Please use Continue with Google below to sign in securely.")
              }
              className="text-xs font-bold text-[#009b5a] hover:text-[#046c4e] transition-colors"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-gradient-to-r from-[#00b067] to-[#009b5a] hover:from-[#009b5a] hover:to-[#046c4e] text-white font-extrabold text-sm rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
          >
            <ArrowRight className="w-4 h-4" />
            <span>{isSignup ? "Create Account" : "Log In"}</span>
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-medium text-slate-400 whitespace-nowrap">
            or
          </span>
          <div className="border-t border-slate-200 w-full" />
        </div>

        {/* Google Login Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 border border-slate-200 rounded-xl bg-white text-xs font-bold text-slate-800 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-2xs disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>{loading ? "Redirecting..." : "Continue with Google"}</span>
        </button>

      </div>
    </div>
  );
}
