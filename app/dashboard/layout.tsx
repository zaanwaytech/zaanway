"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Users,
  Bot,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  Trophy,
  Stethoscope,
  ShoppingBag,
  GraduationCap,
  Building2,
  UtensilsCrossed,
  Sparkles
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [businessInfo, setBusinessInfo] = useState<{ name: string; category: string; plan?: string } | null>(null);

  useEffect(() => {
    async function verifyRegistration() {
      // 1. Instant check from localStorage
      const isLocalRegistered =
        typeof window !== "undefined" && localStorage.getItem("fixvil_business_registered") === "true";
      const localCat =
        typeof window !== "undefined" ? localStorage.getItem("fixvil_business_category") : null;
      const localName =
        typeof window !== "undefined" ? localStorage.getItem("fixvil_business_name") : null;

      try {
        const res = await fetch("/api/dashboard/stats");
        if (res.ok) {
          const json = await res.json();

          // If not registered in DB and no local registration, redirect to onboarding!
          if (json.registered === false && !isLocalRegistered) {
            router.replace("/onboarding");
            return;
          }

          if (json.data || isLocalRegistered) {
            const cat = json.data?.businessCategory || localCat || "turf";
            const name = json.data?.businessName || localName || "My Business";
            setBusinessInfo({
              name,
              category: cat,
              plan: json.data?.plan?.name
                ? `${json.data.plan.name} (₹${json.data.plan.price || 899}) Active`
                : "Starter Plan (₹899) Active"
            });
            setIsAuthorized(true);
            setCheckingAuth(false);
            return;
          }
        }
      } catch (e) {
        console.error("Dashboard layout verify error:", e);
      }

      if (isLocalRegistered) {
        setBusinessInfo({
          name: localName || "My Business",
          category: localCat || "turf",
          plan: "Starter Plan (₹899) Active"
        });
        setIsAuthorized(true);
        setCheckingAuth(false);
      } else {
        // Redirect non-registered users directly to onboarding
        router.replace("/onboarding");
      }
    }

    verifyRegistration();
  }, [router]);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Inbox", href: "/dashboard/inbox", icon: Inbox },
    { name: "Contacts", href: "/dashboard/contacts", icon: Users },
    { name: "Automation", href: "/dashboard/automation", icon: Bot },
    { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { name: "Plan Info", href: "/dashboard/plan-info", icon: CreditCard },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // Category Icon helper
  const getCategoryIcon = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes("turf") || c.includes("sport")) return <Trophy className="w-3.5 h-3.5 text-emerald-700" />;
    if (c.includes("clinic") || c.includes("health") || c.includes("doctor")) return <Stethoscope className="w-3.5 h-3.5 text-emerald-700" />;
    if (c.includes("ecommerce") || c.includes("retail") || c.includes("shop")) return <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />;
    if (c.includes("institution") || c.includes("education") || c.includes("school")) return <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />;
    if (c.includes("restaurant") || c.includes("food") || c.includes("cafe")) return <UtensilsCrossed className="w-3.5 h-3.5 text-emerald-700" />;
    if (c.includes("realestate") || c.includes("property")) return <Building2 className="w-3.5 h-3.5 text-emerald-700" />;
    return <Sparkles className="w-3.5 h-3.5 text-emerald-700" />;
  };

  if (checkingAuth) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50 font-sans select-none">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 font-extrabold text-xl animate-pulse mb-3 shadow-sm">
          FV
        </div>
        <p className="text-sm font-bold text-slate-800">Verifying business registration...</p>
        <p className="text-xs text-slate-400 mt-1">Preparing your tailored workspace...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out flex flex-col ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="h-20 flex items-center px-6 border-b border-slate-100 shrink-0">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 font-extrabold text-lg shadow-2xs">
              FV
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">Fixvil</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                {getCategoryIcon(businessInfo?.category || "turf")}
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-700 capitalize">
                  {businessInfo?.category || "Workspace"}
                </span>
              </div>
            </div>
          </Link>
          <button 
            className="ml-auto lg:hidden text-slate-500 hover:text-slate-700"
            onClick={toggleSidebar}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? "bg-emerald-100/50 text-emerald-700 font-medium"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon
                  className={`w-5 h-5 transition-colors ${
                    isActive ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          {/* Quick Category Switch / Reconfigure Link */}
          <Link
            href="/onboarding?reconfig=true"
            className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <span>Change Category</span>
            <span className="capitalize font-bold text-emerald-700">{businessInfo?.category || "Turf"} &rarr;</span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            <span>Exit to Website</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen h-[100dvh] overflow-hidden bg-[#f8fafc] relative">
        {/* Top Header - Fixed & Pinned Across All Devices */}
        <header className="sticky top-0 z-40 h-16 sm:h-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 flex items-center justify-between px-3 sm:px-6 lg:px-10 shrink-0 w-full shadow-2xs">
          <div className="flex items-center gap-2 sm:gap-4 flex-1 max-w-xs sm:max-w-sm md:max-w-md lg:w-96">
            <button 
              className="lg:hidden p-2 -ml-1 sm:-ml-2 text-slate-600 hover:bg-slate-100 rounded-lg shrink-0"
              onClick={toggleSidebar}
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={`Search ${businessInfo?.category || "customer"} bookings, chats...`}
                className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-1.5 sm:py-2.5 bg-slate-50 border border-slate-200 rounded-full text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none transition-all placeholder:truncate"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 shrink-0">
            <button className="relative p-2 sm:p-2.5 rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200">
              <Bell className="w-4 h-4 sm:w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2.5 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="flex items-center gap-2 sm:gap-3 p-1 sm:p-1.5 rounded-full hover:bg-slate-50 transition-colors pr-2 sm:pr-4">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-100 overflow-hidden border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold uppercase text-xs shrink-0">
                {businessInfo?.name ? businessInfo.name.charAt(0) : "T"}
              </div>
              <div className="block">
                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-none mb-0.5 sm:mb-1 truncate max-w-[90px] sm:max-w-[150px] md:max-w-none">
                  {businessInfo?.name || "Fixvil Client"}
                </p>
                <p className="text-[10px] sm:text-xs text-emerald-700 font-semibold leading-none capitalize flex items-center gap-1">
                  <span>{businessInfo?.category || "Turf"}</span>
                  <span className="text-slate-400 hidden sm:inline">•</span>
                  <span className="text-slate-500 font-normal hidden sm:inline">{businessInfo?.plan || "Starter Plan"}</span>
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className={`flex-1 overflow-hidden ${pathname === "/dashboard/inbox" ? "p-0 h-full" : "overflow-y-auto p-6 lg:p-10"}`}>
          {children}
        </div>
      </main>
    </div>
  );
}
