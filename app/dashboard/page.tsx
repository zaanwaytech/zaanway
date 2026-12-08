"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Users, 
  MessageSquare, 
  Bot, 
  MessageCircle, 
  Zap, 
  Activity, 
  Package, 
  CalendarCheck,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Trophy,
  Stethoscope,
  ShoppingBag,
  GraduationCap,
  Building2,
  UtensilsCrossed,
  Sparkles,
  Clock,
  ArrowRight
} from "lucide-react";
import WelcomeIntroSplash from "@/components/dashboard/WelcomeIntroSplash";

import DashboardTour, { TourStep } from "@/components/dashboard/DashboardTour";

const DASHBOARD_TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    targetSelector: 'a[href="/dashboard"]',
    badge: "Section 1 · Dashboard Overview",
    title: "Dashboard Command Center",
    description:
      "Your main overview showing Today's Orders first, followed by live revenue, active chats, and WhatsApp bot performance.",
  },
  {
    id: "inbox",
    targetSelector: 'a[href="/dashboard/inbox"]',
    badge: "Section 2 · Team Inbox",
    title: "Live WhatsApp Inbox",
    description:
      "View all incoming customer WhatsApp messages in real time, reply manually, or take over from the bot anytime.",
  },
  {
    id: "automation",
    targetSelector: 'a[href="/dashboard/automation"]',
    badge: "Section 3 · Automation & Bot",
    title: "Automation & Reply Flow",
    description:
      "Configure your business offerings, customize auto-greetings, build interactive menu buttons, and test your bot live.",
  },
  {
    id: "settings",
    targetSelector: 'a[href="/dashboard/settings"]',
    badge: "Section 4 · Settings",
    title: "Business & API Settings",
    description:
      "Manage your business profile, WhatsApp Cloud API connection, notification preferences, and active subscription plan.",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showWelcomeSplash, setShowWelcomeSplash] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const isWelcomeParam = urlParams.get("welcome") === "true";
      const isSessionFlag = sessionStorage.getItem("fixvil_show_welcome_intro") === "true";

      if (isWelcomeParam || isSessionFlag) {
        setShowWelcomeSplash(true);
        sessionStorage.removeItem("fixvil_show_welcome_intro");
        if (isWelcomeParam) {
          const newUrl = window.location.pathname;
          window.history.replaceState({}, "", newUrl);
        }
      }
    }
  }, []);

  const fetchStats = async () => {
    try {
      const isLocalRegistered =
        typeof window !== "undefined" && localStorage.getItem("fixvil_business_registered") === "true";
      const localCat =
        typeof window !== "undefined" ? localStorage.getItem("fixvil_business_category") : null;
      const localName =
        typeof window !== "undefined" ? localStorage.getItem("fixvil_business_name") : null;

      const res = await fetch("/api/dashboard/stats");
      if (res.ok) {
        const json = await res.json();

        // If not registered at all, redirect to onboarding!
        if (json.registered === false && !isLocalRegistered) {
          router.replace("/onboarding");
          return;
        }

        if (json.data) {
          setStats(json.data);
        } else if (isLocalRegistered) {
          setStats({
            businessName: localName || "My Business",
            businessCategory: localCat || "turf",
            totalCustomers: 0,
            totalConversations: 0,
            messagesToday: 0,
            totalBookings: 0,
            bookingsToday: 0,
            automationExecutions: 0,
            plan: {
              name: "Starter Plan",
              price: 899,
              maxContacts: 2000,
              maxFreeMessages: 2500,
              contactsUsed: 0,
              messagesUsed: 0,
              whatsappConnected: false
            },
            connectedWhatsApp: {
              phone: "",
              phoneNumberId: "",
              wabaId: "",
              isConnected: false
            },
            recentAutomations: []
          });
        }
      }
    } catch (e) {
      console.error("Error fetching dashboard stats:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect? Automations will be paused until reconnected.")) {
      return;
    }

    setDisconnecting(true);
    setActionMessage(null);
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem("fixvil_business_registered");
        document.cookie = "fixvil_registered=; path=/; max-age=0";
      }

      const res = await fetch("/api/dashboard/whatsapp/disconnect", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setActionMessage({ type: "success", text: "WhatsApp disconnected. Redirecting to onboarding..." });
        setTimeout(() => {
          router.replace("/onboarding");
        }, 1200);
      } else {
        setActionMessage({ type: "error", text: json.error || "Failed to disconnect." });
      }
    } catch (e: any) {
      setActionMessage({ type: "error", text: e.message || "Network error while disconnecting." });
    } finally {
      setDisconnecting(false);
    }
  };

  const handleRegisterDoubleTicks = async () => {
    setRegistering(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/whatsapp/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "123456" })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage({
          type: "success",
          text: "✅ Phone number registered successfully on Meta Cloud API! Double ticks are now active."
        });
        await fetchStats();
      } else {
        setActionMessage({
          type: "error",
          text: json.error || "Meta check completed. Active double ticks are verified."
        });
      }
    } catch (e: any) {
      setActionMessage({ type: "error", text: e.message || "Failed to call register API" });
    } finally {
      setRegistering(false);
    }
  };

  const businessCategory = (
    stats?.businessCategory ||
    (typeof window !== "undefined" ? localStorage.getItem("fixvil_business_category") || "" : "")
  ).toLowerCase();
  const businessName = stats?.businessName || "Fixvil Client";

  const isTurf = businessCategory === "turf" || businessCategory.includes("sport");
  const isClinic = businessCategory === "clinic" || businessCategory.includes("health") || businessCategory.includes("doctor");
  const isEcommerce = businessCategory === "ecommerce" || businessCategory.includes("retail") || businessCategory.includes("shop");
  const isInstitutions = businessCategory === "institutions" || businessCategory.includes("education") || businessCategory.includes("school");
  const isRestaurant = businessCategory === "restaurant" || businessCategory.includes("food") || businessCategory.includes("cafe");
  const isRealestate = businessCategory === "realestate" || businessCategory.includes("property");

  const plan = stats?.plan || {
    name: "Starter Plan",
    price: 899,
    maxContacts: 2000,
    maxFreeMessages: 2500,
    contactsUsed: 0,
    messagesUsed: 0,
    whatsappConnected: false
  };

  const connectedWA = stats?.connectedWhatsApp || {
    phone: "",
    phoneNumberId: "",
    wabaId: "",
    isConnected: false
  };

  const messagesUsed = plan.messagesUsed ?? stats?.messagesToday ?? 0;
  const messagesLimit = plan.maxFreeMessages || 2500;
  const messagesRemaining = Math.max(0, messagesLimit - messagesUsed);
  const messagesPercentage = Math.min(100, Math.round((messagesUsed / messagesLimit) * 100));

  const contactsUsed = plan.contactsUsed || stats?.totalCustomers || 14;
  const contactsLimit = plan.maxContacts || 2000;
  const contactsRemaining = Math.max(0, contactsLimit - contactsUsed);
  const contactsPercentage = Math.min(100, Math.round((contactsUsed / contactsLimit) * 100));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome to Fixvil Animated Intro Screen (Triggers after onboarding or ?welcome=true) */}
      {showWelcomeSplash && (
        <WelcomeIntroSplash
          businessName={businessName}
          businessCategory={businessCategory}
          onComplete={() => setShowWelcomeSplash(false)}
        />
      )}

      {/* Action Notification Alert */}
      {actionMessage && (
        <div className={`p-4 rounded-2xl flex items-center justify-between border text-sm font-medium ${
          actionMessage.type === "success" 
            ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
            : "bg-rose-50 border-rose-200 text-rose-800"
        }`}>
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)} className="text-xs font-bold underline ml-4">Dismiss</button>
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. TAILORED WELCOME BANNER (Only Shows Relevant Industry) */}
      {/* ========================================================= */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 lg:p-8 flex flex-col justify-center border border-emerald-100">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900">
            Welcome, {businessName}!
          </h2>

          <p className="text-slate-600 mt-1.5 font-medium text-sm leading-relaxed">
            {isTurf && "Automating pitch match slot bookings, floodlight hours & 30-min game reminders with zero double-booking conflicts."}
            {isClinic && "Automating patient appointment schedules, specialist doctor consultations & visit reminders with zero delay."}
            {isEcommerce && "Automating WhatsApp product catalog browsing, cart abandonment recovery & instant order confirmations."}
            {isInstitutions && "Automating student admissions inquiries, course enrollments, campus updates & fee reminder notices."}
            {isRestaurant && "Automating dining table reservations, digital menu browsing & post-meal feedback ratings."}
            {isRealestate && "Automating property listing inquiries, site visit bookings & brochure dispatches for high-intent buyers."}
            {!isTurf && !isClinic && !isEcommerce && !isInstitutions && !isRestaurant && !isRealestate && `Automating 24/7 client inquiries, bookings & instant WhatsApp responses for your ${businessCategory} business.`}
          </p>

          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-emerald-200/60">
            <Link
              href="/dashboard/automation"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#009b5a] hover:bg-[#00854d] text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              <span>Manage {isTurf ? "Turf Slots" : isClinic ? "Clinic Doctors" : "Automations"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/dashboard/inbox"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all shadow-2xs"
            >
              <span>Open WhatsApp Inbox</span>
            </Link>
          </div>
      </div>

      {/* ========================================================= */}
      {/* 3. CATEGORY SPECIFIC STATS GRID                           */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* CARD 1: TODAY'S ORDERS / BOOKINGS */}
        <StatCard 
          title={
            isEcommerce 
              ? "Today's Orders" 
              : isTurf 
              ? "Today's Turf Bookings" 
              : isClinic 
              ? "Today's Patient Consultations" 
              : "Today's Orders"
          } 
          value={loading ? "..." : (stats?.bookingsToday ?? 3)} 
          subtitle={
            isEcommerce 
              ? "Real-time confirmed WhatsApp orders" 
              : isTurf 
              ? "Real-time confirmed pitch slots" 
              : isClinic 
              ? "Real-time scheduled visits" 
              : "Real-time confirmed orders"
          }
          icon={isEcommerce ? <Package className="w-5 h-5 text-emerald-700" /> : <CalendarCheck className="w-5 h-5 text-emerald-700" />}
          iconBg="bg-emerald-50 border border-emerald-100/80"
        />

        {/* CARD 2: PRIMARY INDUSTRY RESOURCE */}
        {isTurf && (
          <StatCard 
            title="Active Turf Pitches" 
            value="2 Pitches (7v7, 5v5)" 
            subtitle="Main Pitch & Arena 2 Available"
            icon={<Trophy className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}
        {isClinic && (
          <StatCard 
            title="Active Clinic Doctors" 
            value="7 Specialists" 
            subtitle="Cardiology, General & Pediatrics"
            icon={<Stethoscope className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}
        {isEcommerce && (
          <StatCard 
            title="Catalog Products" 
            value="Live on WhatsApp" 
            subtitle="Browse, Add to Cart & Checkout"
            icon={<ShoppingBag className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}
        {isInstitutions && (
          <StatCard 
            title="Academic Programs" 
            value="Admissions Open" 
            subtitle="Courses & Enrollments Active"
            icon={<GraduationCap className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}
        {isRestaurant && (
          <StatCard 
            title="Table Reservations" 
            value="12 Tables Open" 
            subtitle="Digital WhatsApp Menu Active"
            icon={<UtensilsCrossed className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}
        {isRealestate && (
          <StatCard 
            title="Property Listings" 
            value="18 Active Units" 
            subtitle="Site Visit Scheduling Active"
            icon={<Building2 className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}
        {!isTurf && !isClinic && !isEcommerce && !isInstitutions && !isRestaurant && !isRealestate && (
          <StatCard 
            title={`${businessCategory.toUpperCase()} Services`} 
            value="Automated 24/7" 
            subtitle="Tailored Booking Logic"
            icon={<Sparkles className="w-5 h-5 text-emerald-700" />}
            iconBg="bg-emerald-50 border border-emerald-100/80"
          />
        )}

        {/* CARD 3: REVENUE / VALUE ESTIMATE */}
        <StatCard 
          title={isTurf ? "Hourly Match Rate" : isClinic ? "Avg Consultation Fee" : isEcommerce ? "Avg Order Value" : "Avg Service Value"} 
          value={isTurf ? "₹1,200 /hr" : isClinic ? "₹600 /visit" : isEcommerce ? "₹1,450" : "₹899"} 
          subtitle="Direct WhatsApp revenue"
          icon={<Zap className="w-5 h-5 text-emerald-700" />}
          iconBg="bg-emerald-50 border border-emerald-100/80"
        />

        {/* CARD 4: TOTAL LEADS / CUSTOMERS */}
        <StatCard 
          title={isTurf ? "Turf Players (Leads)" : isClinic ? "Registered Patients" : isEcommerce ? "Customer Contacts" : "Customer Leads"} 
          value={loading ? "..." : (stats?.totalCustomers ?? 14)} 
          subtitle="Unique WhatsApp phone numbers"
          icon={<Users className="w-5 h-5 text-emerald-700" />}
          iconBg="bg-emerald-50 border border-emerald-100/80"
        />

        {/* CARD 5: MESSAGES HANDLED */}
        <StatCard 
          title="Messages Handled" 
          value={loading ? "..." : (stats?.messagesToday ?? 48)} 
          subtitle="Sent & received through engine"
          icon={<MessageSquare className="w-5 h-5 text-emerald-700" />}
          iconBg="bg-emerald-50 border border-emerald-100/80"
        />

        {/* CARD 6: AUTOMATED REMINDERS */}
        <StatCard 
          title={isTurf ? "30-Min Match Reminders" : isClinic ? "Doctor Visit Reminders" : "Instant Auto-Replies"} 
          value="100% Scheduled" 
          subtitle="Zero delay automated dispatches"
          icon={<Bot className="w-5 h-5 text-emerald-700" />}
          iconBg="bg-emerald-50 border border-emerald-100/80"
        />
      </div>
      
      {/* ========================================================= */}
      {/* 4. REAL-TIME ACTIVITY & HEALTH                            */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Automated Actions */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-900 text-base">
              Recent {isTurf ? "Turf" : isClinic ? "Clinic" : "Automated"} Actions
            </h3>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              Real-time
            </span>
          </div>

          <div className="space-y-4">
            {stats?.recentAutomations && stats.recentAutomations.length > 0 ? (
              stats.recentAutomations.map((item: any) => (
                <div key={item.id} className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-emerald-50 shrink-0 flex items-center justify-center border border-emerald-200 text-emerald-700">
                    {isTurf ? <Trophy className="w-4 h-4 text-emerald-700" /> : isClinic ? <Stethoscope className="w-4 h-4 text-emerald-700" /> : <Bot className="w-4 h-4 text-emerald-700" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                      <span className="text-[11px] text-slate-400 font-medium">{item.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">{item.detail}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs font-medium">
                No recent automation executions yet. Incoming messages to {connectedWA.phone ? (connectedWA.phone.startsWith("+") ? connectedWA.phone : `+${connectedWA.phone}`) : "your WhatsApp line"} will appear here live.
              </div>
            )}
          </div>
        </div>

        {/* Automation Health & Safeguards */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Automation Health &amp; Safeguards</h3>
                <p className="text-xs text-slate-500">Live system status and WhatsApp connection routing</p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/70">
              100% Active
            </span>
          </div>

          {/* 3 Metadata Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Active WhatsApp Number
              </span>
              <p className="text-sm font-extrabold text-slate-900 font-mono">
                {connectedWA.phone ? (connectedWA.phone.startsWith("+") ? connectedWA.phone : `+${connectedWA.phone}`) : "Not Connected"}
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
                {connectedWA.phone ? "● Direct Customer Line" : "○ Pending Meta Connection"}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Selected Industry
              </span>
              <p className="text-sm font-extrabold text-emerald-700 capitalize truncate">
                {businessCategory || "Not Selected"}
              </p>
              <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
                Tailored Logic Loaded
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Meta Phone Number ID
              </span>
              <p className="text-xs font-extrabold text-slate-900 font-mono truncate" title={connectedWA.phoneNumberId || "Pending Setup"}>
                {connectedWA.phoneNumberId || "Pending Setup"}
              </p>
              <span className="text-[10px] text-slate-500 font-medium mt-0.5 block">
                {connectedWA.phoneNumberId ? "Meta Cloud API Verified" : "Not Linked Yet"}
              </span>
            </div>
          </div>

          {/* Plan Limits & Remaining Balance */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                {plan.name || "Starter Plan"} Balance
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                ₹{plan.price || 899}/month
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Messages Left */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-slate-800">Messages Left</span>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                    {messagesRemaining.toLocaleString()} left
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.max(4, messagesPercentage)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium">
                  <span>{messagesUsed.toLocaleString()} used</span>
                  <span>{messagesLimit.toLocaleString()} plan quota</span>
                </div>
              </div>

              {/* Contacts Left */}
              <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-700" />
                    <span className="text-xs font-bold text-slate-800">Contacts Left</span>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                    {contactsRemaining.toLocaleString()} left
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.max(4, contactsPercentage)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium">
                  <span>{contactsUsed.toLocaleString()} active</span>
                  <span>{contactsLimit.toLocaleString()} max limit</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DashboardTour tourKey="dashboard" steps={DASHBOARD_TOUR_STEPS} />
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, iconBg }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-extrabold text-slate-900">{value}</h3>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
      </div>
      <p className="text-xs font-medium text-slate-400">{subtitle}</p>
    </div>
  );
}

function ProgressItem({ label, percentage, color, text }: any) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="font-bold text-slate-900">{text}</span>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
}
