"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { signIn } from "next-auth/react";
import { FiCheckCircle, FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AuthContainerProps {
  initialMode: "login" | "signup";
}

export default function AuthContainer({ initialMode }: AuthContainerProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [email, setEmail] = useState("jilu@gmail.com");
  const [password, setPassword] = useState("jilu123");
  const [fullName, setFullName] = useState("Jilu");
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim(),
        password: password
      });

      setStatus("success");
      setTimeout(() => {
        router.push("/onboarding?plan=starter");
      }, 800);
    } catch (err: any) {
      setStatus("idle");
      setErrorMessage(err.message || "Failed to create account");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim(),
        password: password
      });

      if (res?.error) {
        setStatus("idle");
        setErrorMessage("Invalid credentials. Try jilu@gmail.com / jilu123");
        return;
      }

      setStatus("success");

      // Verify if business has already connected WhatsApp
      let destination = "/dashboard";
      try {
        const statsRes = await fetch("/api/dashboard/stats");
        const statsJson = await statsRes.json();
        if (!statsJson?.data?.connectedWhatsApp?.isConnected) {
          destination = "/onboarding?plan=starter";
        }
      } catch (e) {
        destination = "/dashboard";
      }

      setTimeout(() => {
        router.push(destination);
      }, 700);
    } catch (err: any) {
      setStatus("idle");
      setErrorMessage(err.message || "Login failed");
    }
  };

  const toggleMode = (newMode: "login" | "signup") => {
    setMode(newMode);
    setErrorMessage("");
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
              <div>
                <div className="flex items-center gap-2 mb-12">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </div>

                <h1 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
                  Automate Clinic &amp; Turf Bookings over WhatsApp.
                </h1>

                <ul className="space-y-4">
                  {loginFeatures.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-800 font-semibold">
                      <FiCheckCircle className="text-emerald-700 w-5 h-5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/60 backdrop-blur-xs p-4 rounded-xl border border-emerald-200 text-xs text-gray-700">
                <span className="font-bold text-emerald-800">Ready-to-use Client Account:</span>
                <p className="mt-1 font-mono text-[11px] text-gray-900">
                  Email: <strong>jilu@gmail.com</strong> | Password: <strong>jilu123</strong>
                </p>
              </div>
            </motion.div>
          )}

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
              <div>
                <div className="flex items-center gap-2 mb-12">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </div>

                <h1 className="text-4xl font-extrabold text-gray-900 mb-6 leading-tight">
                  Launch Your WhatsApp Engine in Minutes.
                </h1>

                <ul className="space-y-4">
                  {signupFeatures.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-800 font-semibold">
                      <FiCheckCircle className="text-emerald-700 w-5 h-5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/60 backdrop-blur-xs p-4 rounded-xl border border-emerald-200 text-xs text-gray-700">
                <span className="font-bold text-emerald-800">Plan: Starter (₹899/month)</span>
                <p className="mt-1">Connect your WhatsApp number and start automating customer messages right away.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Container */}
        <div
          className={`w-full lg:w-1/2 h-full flex flex-col justify-center items-center p-8 sm:p-12 transition-all duration-300 ${
            mode === "login" ? "lg:ml-[50%]" : "lg:mr-[50%]"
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
                <div className="flex lg:hidden items-center gap-2 mb-6 justify-center">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-extrabold">
                    FV
                  </div>
                  <span className="font-extrabold text-3xl text-gray-900 tracking-tight">Fixvil</span>
                </div>

                <div className="mb-6">
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Client Portal
                  </span>
                  <h2 className="text-3xl font-extrabold text-gray-900 mt-2 mb-1">Welcome Back</h2>
                  <p className="text-gray-500 text-sm">Log in to view live conversations, bookings, and WhatsApp automations.</p>
                </div>

                {errorMessage && (
                  <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                    {errorMessage}
                  </div>
                )}

                <form className="space-y-4" onSubmit={handleLogin}>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                    <div className="relative">
                      <FiMail className="absolute left-3.5 top-3.5 text-gray-400 w-4 h-4" />
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jilu@gmail.com" 
                        className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm text-gray-900 font-medium" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
                    <div className="relative">
                      <FiLock className="absolute left-3.5 top-3.5 text-gray-400 w-4 h-4" />
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="jilu123" 
                        className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:ring-emerald-500 focus:border-emerald-500 text-sm text-gray-900 font-medium" 
                      />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-500">
                        {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit" 
                      disabled={status === "submitting"}
                      className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#009b5a] hover:bg-[#00854d] transition-all disabled:opacity-50"
                    >
                      {status === "submitting" ? "Signing In..." : "Log In to Dashboard →"}
                    </button>
                  </div>
                </form>

                <div className="mt-6 p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
                  <p className="text-xs text-gray-600 mb-1">
                    Preset Client Credentials:
                  </p>
                  <p className="text-xs font-mono font-bold text-emerald-800">
                    Email: jilu@gmail.com | Pass: jilu123
                  </p>
                </div>

                <div className="mt-4 text-center">
                  <Link href="/onboarding?plan=starter" className="text-xs text-emerald-600 font-bold hover:underline">
                    New Client? Choose Starter Plan (₹899) &amp; Connect WhatsApp →
                  </Link>
                </div>

                <p className="mt-6 text-center text-xs text-gray-600 font-medium">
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
                <div className="flex lg:hidden items-center gap-2 mb-6 justify-center">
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
                    <p className="text-gray-500 text-center text-sm">Redirecting to WhatsApp Onboarding &amp; Setup...</p>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                        Starter Plan (₹899/mo)
                      </span>
                      <h2 className="text-3xl font-extrabold text-gray-900 mt-2 mb-1">Create Account</h2>
                      <p className="text-gray-500 text-sm">Set up your client account and connect your WhatsApp number.</p>
                    </div>

                    {errorMessage && (
                      <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-lg">
                        {errorMessage}
                      </div>
                    )}

                    <form className="space-y-4" onSubmit={handleSignup}>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Your Name</label>
                        <input 
                          type="text" 
                          required 
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Jilu" 
                          className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-900" 
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                        <input 
                          type="email" 
                          required 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="jilu@gmail.com" 
                          className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-900" 
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">Password</label>
                        <input 
                          type="password" 
                          required 
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="jilu123" 
                          className="block w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-medium text-gray-900" 
                        />
                      </div>

                      <div className="pt-2">
                        <button 
                          type="submit" 
                          disabled={status === "submitting"}
                          className="w-full flex justify-center py-3.5 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-[#009b5a] hover:bg-[#00854d] transition-all disabled:opacity-50"
                        >
                          {status === "submitting" ? "Setting up..." : "Create Account & Connect WhatsApp →"}
                        </button>
                      </div>
                    </form>

                    <p className="mt-6 text-center text-xs text-gray-600 font-medium">
                      Already have an account?{" "}
                      <button onClick={() => toggleMode("login")} className="text-emerald-600 hover:text-emerald-500 font-bold">Log In</button>
                    </p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
