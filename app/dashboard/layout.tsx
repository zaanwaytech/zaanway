"use client";

import React, { useState, useEffect, useRef } from "react";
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
  Sparkles,
  ChevronDown,
  CheckCheck,
  CheckCircle2,
  Clock,
  ArrowRight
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
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    title: string;
    detail: string;
    time: string;
    type: "booking" | "whatsapp" | "system" | "reminder";
    read: boolean;
    link?: string;
  }>>([]);

  const generateNotifications = (cat: string, name: string, dbAutomations: any[] = []) => {
    const c = (cat || "").toLowerCase();
    const isTurf = c.includes("turf") || c.includes("sport");
    const isClinic = c.includes("clinic") || c.includes("doctor") || c.includes("health");
    const isEcommerce = c.includes("ecommerce") || c.includes("retail") || c.includes("shop");

    const dynamicNotifs = (dbAutomations || []).map((item, idx) => ({
      id: `db-${item.id || idx}`,
      title: item.title,
      detail: item.detail,
      time: item.time || "Just now",
      type: "booking" as const,
      read: false,
      link: "/dashboard/inbox"
    }));

    let categoryNotifs: Array<{
      id: string;
      title: string;
      detail: string;
      time: string;
      type: "booking" | "whatsapp" | "system" | "reminder";
      read: boolean;
      link?: string;
    }> = [];

    if (isClinic) {
      categoryNotifs = [
        {
          id: "notif-1",
          title: "New Patient Consultation Booked",
          detail: "Patient +91 8714103289 confirmed Dr. Faouzan (Cardiology) appointment for 10:30 AM tomorrow.",
          time: "5m ago",
          type: "booking",
          read: false,
          link: "/dashboard/automation"
        },
        {
          id: "notif-2",
          title: "Pre-Visit Reminder Dispatched",
          detail: "Automated WhatsApp reminder sent to patient with directions & time slot.",
          time: "30m ago",
          type: "reminder",
          read: false,
          link: "/dashboard/inbox"
        },
        {
          id: "notif-3",
          title: "Meta WhatsApp Cloud API Live",
          detail: `Double-ticks delivery active for ${name}. 24/7 patient auto-reply running.`,
          time: "2h ago",
          type: "system",
          read: false,
          link: "/dashboard/automation"
        }
      ];
    } else if (isTurf) {
      categoryNotifs = [
        {
          id: "notif-1",
          title: "Turf Match Slot 07:00 PM Confirmed",
          detail: "Player Muhammed Midlaj (+91 9633863256) reserved Main Pitch (7v7).",
          time: "10m ago",
          type: "booking",
          read: false,
          link: "/dashboard/automation"
        },
        {
          id: "notif-2",
          title: "30-Min Pre-Match Reminder Sent",
          detail: "WhatsApp reminder dispatched for 08:00 PM Floodlight Slot.",
          time: "45m ago",
          type: "reminder",
          read: false,
          link: "/dashboard/inbox"
        },
        {
          id: "notif-3",
          title: "Meta WhatsApp API Active",
          detail: `Pitch slot auto-confirmation active for ${name}.`,
          time: "2h ago",
          type: "system",
          read: false,
          link: "/dashboard/automation"
        }
      ];
    } else if (isEcommerce) {
      categoryNotifs = [
        {
          id: "notif-1",
          title: "WhatsApp Order Received (#ORD-592)",
          detail: "Customer +91 9847231823 ordered 2 items via WhatsApp catalog.",
          time: "12m ago",
          type: "booking",
          read: false,
          link: "/dashboard"
        },
        {
          id: "notif-2",
          title: "Cart Recovery Reminder Dispatched",
          detail: "Automated recovery message sent to customer WhatsApp cart.",
          time: "1h ago",
          type: "reminder",
          read: false,
          link: "/dashboard/inbox"
        },
        {
          id: "notif-3",
          title: "Product Catalog Live",
          detail: `WhatsApp catalog browsing & checkout active for ${name}.`,
          time: "3h ago",
          type: "system",
          read: false,
          link: "/dashboard/automation"
        }
      ];
    } else {
      categoryNotifs = [
        {
          id: "notif-1",
          title: "New Customer WhatsApp Inquiry",
          detail: "24/7 automated AI flow responded to incoming inquiry instantly.",
          time: "8m ago",
          type: "whatsapp",
          read: false,
          link: "/dashboard/inbox"
        },
        {
          id: "notif-2",
          title: "Starter Plan Active (₹899)",
          detail: "2,500 monthly messages and 2,000 customer contacts enabled.",
          time: "1h ago",
          type: "system",
          read: false,
          link: "/dashboard/plan-info"
        },
        {
          id: "notif-3",
          title: "Meta WhatsApp API Connected",
          detail: `Automations active for ${name} with official double-tick delivery.`,
          time: "2h ago",
          type: "system",
          read: false,
          link: "/dashboard/automation"
        }
      ];
    }

    const combined = [...dynamicNotifs, ...categoryNotifs];
    return combined.slice(0, 6);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllAsRead = () => {
    setNotifications([]);
    if (typeof window !== "undefined") {
      localStorage.setItem("fixvil_notifications_cleared", "true");
    }
  };

  const handleNotificationClick = (item: any) => {
    setNotifications((prev) => prev.filter((n) => n.id !== item.id));
    setIsNotifMenuOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(event.target as Node)) {
        setIsNotifMenuOpen(false);
      }
    }
    if (isProfileMenuOpen || isNotifMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileMenuOpen, isNotifMenuOpen]);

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
            const isCleared = typeof window !== "undefined" && localStorage.getItem("fixvil_notifications_cleared") === "true";
            if (!isCleared) {
              const notifs = generateNotifications(cat, name, json.data?.recentAutomations || []);
              setNotifications(notifs);
            } else {
              setNotifications([]);
            }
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
        const isCleared = typeof window !== "undefined" && localStorage.getItem("fixvil_notifications_cleared") === "true";
        if (!isCleared) {
          const notifs = generateNotifications(localCat || "turf", localName || "My Business");
          setNotifications(notifs);
        } else {
          setNotifications([]);
        }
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
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 h-screen bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out flex flex-col ${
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

      {/* Top Header - Fixed & Pinned to Viewport Top Across ALL Devices */}
      <header className="fixed top-0 left-0 lg:left-64 right-0 z-40 h-16 sm:h-20 bg-white/95 backdrop-blur-md border-b border-slate-200/90 flex items-center justify-between px-3 sm:px-6 lg:px-10 shadow-xs">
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
          {/* Notifications Bell & Dropdown */}
          <div className="relative" ref={notifMenuRef}>
            <button
              type="button"
              onClick={() => {
                setIsNotifMenuOpen((prev) => !prev);
                setIsProfileMenuOpen(false);
              }}
              className="relative p-2 sm:p-2.5 rounded-full bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              aria-label="View notifications"
              aria-expanded={isNotifMenuOpen}
            >
              <Bell className="w-4 h-4 sm:w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
              )}
            </button>

            {/* Notification Dropdown Panel */}
            {isNotifMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="px-4 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900 text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-emerald-700 hover:text-emerald-800 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                {/* Notifications List */}
                <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
                  {notifications.length > 0 ? (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3 ${
                          !n.read ? "bg-emerald-50/30" : ""
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          n.type === "booking"
                            ? "bg-emerald-100 text-emerald-700"
                            : n.type === "reminder"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                        }`}>
                          {n.type === "booking" ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : n.type === "reminder" ? (
                            <Clock className="w-4 h-4" />
                          ) : (
                            <Bot className="w-4 h-4" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className={`text-xs truncate ${!n.read ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>
                              {n.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                              {n.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                            {n.detail}
                          </p>
                        </div>

                        {!n.read && (
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-2" />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-10 px-4 text-center">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                        <Bell className="w-6 h-6 text-slate-400" />
                      </div>
                      <p className="text-xs font-bold text-slate-700">No new notifications</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">You&apos;re all caught up!</p>
                    </div>
                  )}
                </div>

                {/* Footer link to Inbox */}
                <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                  <Link
                    href="/dashboard/inbox"
                    onClick={() => setIsNotifMenuOpen(false)}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors inline-flex items-center gap-1"
                  >
                    <span>Open WhatsApp Live Inbox</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
          
          {/* Profile Avatar & Dropdown Trigger */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen((prev) => !prev);
                setIsNotifMenuOpen(false);
              }}
              className="flex items-center gap-1.5 p-1 sm:p-1.5 rounded-full hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              aria-label="User profile menu"
              aria-expanded={isProfileMenuOpen}
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 font-bold uppercase text-xs sm:text-sm shrink-0">
                {businessInfo?.name ? businessInfo.name.charAt(0) : "A"}
              </div>
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${isProfileMenuOpen ? "rotate-180 text-emerald-700" : ""}`} />
            </button>

            {/* Dropdown Menu */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* Business Details Header */}
                <div className="px-4 py-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 font-bold uppercase text-sm shrink-0">
                      {businessInfo?.name ? businessInfo.name.charAt(0) : "A"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 truncate" title={businessInfo?.name || "Fixvil Client"}>
                        {businessInfo?.name || "Fixvil Client"}
                      </p>
                      <p className="text-xs text-emerald-700 font-semibold capitalize flex items-center gap-1 mt-0.5 truncate">
                        <span>{businessInfo?.category || "Clinic"}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500 font-normal truncate">{businessInfo?.plan || "Starter Plan (₹899) Active"}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dropdown Navigation Links */}
                <div className="px-2 py-1.5 space-y-0.5">
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span>Settings</span>
                  </Link>

                  <Link
                    href="/dashboard/plan-info"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-slate-500" />
                    <span>Plan Info</span>
                  </Link>
                </div>

                <div className="border-t border-slate-100 px-2 pt-1.5 pb-0.5">
                  <Link
                    href="/"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Exit to Website</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area with offset for desktop sidebar and fixed header */}
      <div className="lg:pl-64 flex flex-col min-h-screen bg-[#f8fafc] pt-16 sm:pt-20">
        <main className={`flex-1 flex flex-col ${pathname === "/dashboard/inbox" ? "h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] overflow-hidden" : "p-4 sm:p-6 lg:p-10"}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
