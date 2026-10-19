"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { signIn } from "next-auth/react";
import { FiCheckCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AuthContainerProps {
  initialMode: "login" | "signup";
}

export default function AuthContainer({ initialMode }: AuthContainerProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const router = useRouter();

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setTimeout(() => {
      setStatus("success");
      setTimeout(() => {
        router.push("/onboarding?plan=starter");
      }, 1500);
    }, 1000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  const toggleMode = (newMode: "login" | "signup") => {
    setMode(newMode);
    if (typeof window !== "undefined") {
      window.history.pushState({}, "", `/${newMode}`);
    }
  };

  const loginFeatures = [
    "Clinic & Turf WhatsApp automation",
    "Dynamic instant slot exclusion",
    "Automated 30-min match reminders"
  ];

  const signupFeatures = [
    "Connect your own WhatsApp number",
    "2,000 Contacts & 2,500 Messages",
    "Starter Plan at ₹899 / month"
  ];

  return (
    <div className="min-h-screen bg-[#f3faeb] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-2xl overflow-hidden relative min-h-[700px] lg:h-[700px] flex lg:block">
        <AnimatePresence initial={false}>
          {mode === "login" && (
            <motion.div
              key="login-left"
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="hidden lg:flex w-1/2 bg-[#d1f4d9] absolute top-0 left-0 h-full flex-col p-12 justify-between z-10"
              style={{ borderRadius: "0 2rem 2rem 0" }}
            >
              <div className="relative z-10">
                <Link href="/" className="flex items-center gap-2 mb-16">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold text-xl">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </Link>
                
                <h1 className="text-5xl font-extrabold text-[#044c33] leading-tight mb-8">
                  Automate <span className="text-[#2d8a56]">Your<br/>Business.</span> Scale<br/>Without Limits.
                </h1>
                
                <p className="text-gray-700 text-lg mb-8 max-w-sm">
                  Smart automation for Clinics &amp; Turfs. Real-time slot booking with zero delay.
                </p>

                <ul className="space-y-4 mb-12">
                  {loginFeatures.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-800 font-medium">
                      <FiCheckCircle className="text-[#2d8a56] w-6 h-6 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-10 flex items-center gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-xl border border-white/60 max-w-sm">
                <p className="text-sm font-semibold text-gray-800">
                  Starter Plan ₹899 • 2,000 Contacts • 2,500 Messages
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div 
          className={`w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16 bg-white relative lg:absolute top-0 h-full z-20 transition-all duration-500 ease-in-out ${
            mode === "login" ? "lg:right-0" : "lg:left-0"
          }`}
        >
          <AnimatePresence mode="wait">
            {mode === "login" ? (
              <motion.div
                key="form-login"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md"
              >
                <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </div>

                <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Welcome Back</h2>
                <p className="text-gray-500 mb-8">Log in to view live conversations, bookings and automations.</p>

                <form className="space-y-5" onSubmit={handleLogin}>
                  <div>
                    <input 
                      type="email" 
                      defaultValue="admin@fixvil.com" 
                      placeholder="Email address" 
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm text-gray-900" 
                    />
                  </div>

                  <div>
                    <div className="relative">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        defaultValue="password123" 
                        placeholder="Password" 
                        className="block w-full px-4 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm text-gray-900" 
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500">
                        {showPassword ? <FiEyeOff className="h-5 w-5" /> : <FiEye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <button type="submit" className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-[#009b5a] hover:bg-[#00854d] transition-colors">
                    Log In to Dashboard &rarr;
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <Link href="/onboarding?plan=starter" className="text-xs text-emerald-600 font-semibold hover:underline">
                    Skip login &amp; setup new WhatsApp number directly &rarr;
                  </Link>
                </div>

                <p className="mt-8 text-center text-sm text-gray-600 font-medium">
                  Don&apos;t have an account?{" "}
                  <button onClick={() => toggleMode("signup")} className="text-emerald-600 hover:text-emerald-500 font-bold">Sign Up</button>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="form-signup"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md"
              >
                <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </div>

                {status === "success" ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-bold text-3xl">
                      ✓
                    </div>
                    <h3 className="text-2xl font-extrabold text-gray-900">Account Created!</h3>
                    <p className="text-gray-500 text-center text-sm">Redirecting to WhatsApp Onboarding...</p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Create Account</h2>
                    <p className="text-gray-500 mb-6">Start with Starter Plan (₹899) and connect your WhatsApp number.</p>

                    <form className="space-y-4" onSubmit={handleSignup}>
                      <input type="text" required placeholder="Full Name or Business Name" className="block w-full px-4 py-3 border border-gray-300 rounded-lg sm:text-sm text-gray-900" />
                      <input type="email" required placeholder="Email Address" className="block w-full px-4 py-3 border border-gray-300 rounded-lg sm:text-sm text-gray-900" />
                      <input type="password" required placeholder="Create Password" className="block w-full px-4 py-3 border border-gray-300 rounded-lg sm:text-sm text-gray-900" />

                      <button type="submit" className="w-full flex justify-center py-3.5 px-4 rounded-lg shadow-sm text-sm font-bold text-white bg-[#009b5a] hover:bg-[#00854d] transition-colors mt-2">
                        {status === "submitting" ? "Setting up..." : "Create Account & Connect WhatsApp →"}
                      </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-gray-600 font-medium">
                      Already have an account?{" "}
                      <button onClick={() => toggleMode("login")} className="text-emerald-600 hover:text-emerald-500 font-bold">Log In</button>
                    </p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {mode === "signup" && (
            <motion.div
              key="signup-right"
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="hidden lg:flex w-1/2 bg-[#d1f4d9] absolute top-0 right-0 h-full flex-col p-12 justify-between z-10"
              style={{ borderRadius: "2rem 0 0 2rem" }}
            >
              <div className="relative z-10">
                <Link href="/" className="flex items-center gap-2 mb-16">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold text-xl">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </Link>
                
                <h1 className="text-5xl font-extrabold text-[#044c33] leading-tight mb-8">
                  Build <span className="text-[#2d8a56]">Smarter.</span><br/>Grow <span className="text-[#2d8a56]">Faster.</span>
                </h1>
                
                <p className="text-gray-700 text-lg mb-8 max-w-sm">
                  Create your account and automate WhatsApp doctor appointments or turf matches in minutes.
                </p>

                <ul className="space-y-4 mb-12">
                  {signupFeatures.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-800 font-medium">
                      <FiCheckCircle className="text-[#2d8a56] w-6 h-6 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
