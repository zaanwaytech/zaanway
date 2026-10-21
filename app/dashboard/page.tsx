"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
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
  ShieldCheck
} from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [disconnecting, setDisconnecting] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setStats(json.data);
        }
      }
    } catch (e) {
      console.error('Error fetching dashboard stats:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect this WhatsApp number? Automations will be paused until reconnected.")) {
      return;
    }

    setDisconnecting(true);
    setActionMessage(null);
    try {
      const res = await fetch("/api/dashboard/whatsapp/disconnect", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setActionMessage({ type: "success", text: "WhatsApp number disconnected successfully." });
        await fetchStats();
      } else {
        setActionMessage({ type: "error", text: json.error || "Failed to disconnect WhatsApp number." });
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
          text: json.error || "Meta registration check failed. Ensure your Phone Number ID and Access Token are saved."
        });
      }
    } catch (e: any) {
      setActionMessage({ type: "error", text: e.message || "Failed to call register API" });
    } finally {
      setRegistering(false);
    }
  };

  const plan = stats?.plan || {
    name: "Starter Plan",
    price: 899,
    maxContacts: 2000,
    maxFreeMessages: 2500,
    contactsUsed: 0,
    messagesUsed: 0,
    whatsappConnected: true
  };

  const connectedWA = stats?.connectedWhatsApp || {
    phone: "",
    phoneNumberId: "",
    wabaId: "",
    isConnected: false
  };

  const messagesUsed = plan.messagesUsed || stats?.messagesToday || 0;
  const messagesPercentage = Math.min(100, Math.round((messagesUsed / plan.maxFreeMessages) * 100));
  const contactsUsed = plan.contactsUsed || stats?.totalCustomers || 0;
  const contactsPercentage = Math.min(100, Math.round((contactsUsed / plan.maxContacts) * 100));

  return (
    <div className="max-w-7xl mx-auto space-y-6">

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

      {/* Welcome Banner & Starter Plan (₹899) Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-6 lg:p-8 flex flex-col justify-center border border-emerald-100">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold w-fit mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            WhatsApp Automation Engine Active
          </div>
          <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900">
            Welcome, {stats?.businessName || "Admin"}!
          </h2>
          <p className="text-slate-600 mt-1 font-medium text-sm">
            Automating customer replies for <strong className="text-emerald-700 capitalize">{stats?.businessCategory || "Clinic & Turf"}</strong> with zero delay.
          </p>
        </div>
        
        {/* Starter Plan ₹899 Card */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute -right-6 -top-6 w-28 h-28 bg-emerald-500/20 rounded-full blur-2xl"></div>
          
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Current Active Plan</p>
              <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-400" /> {plan.name} (₹{plan.price}/mo)
              </h3>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-500/30">
              Active
            </span>
          </div>
          
          <div className="space-y-4 relative z-10 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 font-medium mb-1">
                <span>Free Messages</span>
                <span className="text-white font-bold">{messagesUsed} / {plan.maxFreeMessages}</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                  style={{ width: `${messagesPercentage}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-medium mb-1">
                <span>Contacts Saved</span>
                <span className="text-white font-bold">{contactsUsed} / {plan.maxContacts}</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-teal-400 rounded-full transition-all duration-500" 
                  style={{ width: `${contactsPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONNECTED CLIENT WHATSAPP DETAILS & DISCONNECT CARD */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-xs ${
              connectedWA.isConnected ? "bg-[#25D366]" : "bg-slate-300"
            }`}>
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Client Connected WhatsApp Account
                </h3>
                {connectedWA.isConnected ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    Live &amp; Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    <AlertCircle className="w-3.5 h-3.5" />
                    No Number Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Client&apos;s individual Meta Cloud API credentials routing live customer conversations and auto-replies.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {connectedWA.isConnected ? (
              <>
                <button
                  type="button"
                  onClick={handleRegisterDoubleTicks}
                  disabled={registering}
                  title="Registers phone number on Meta Cloud API so incoming messages receive double ticks"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>{registering ? "Verifying..." : "Verify / Activate Double Ticks"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{disconnecting ? "Disconnecting..." : "Disconnect WhatsApp"}</span>
                </button>
              </>
            ) : (
              <Link
                href="/onboarding?plan=starter"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md transition-all"
              >
                <span>Connect WhatsApp Number →</span>
              </Link>
            )}
          </div>
        </div>

        {connectedWA.isConnected ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Connected Phone Number
              </span>
              <p className="text-base font-extrabold text-slate-900 font-mono">
                {connectedWA.phone ? (connectedWA.phone.startsWith("+") ? connectedWA.phone : `+${connectedWA.phone}`) : "+91 8943139694"}
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
                ● Direct incoming line
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Client Phone Number ID
              </span>
              <p className="text-sm font-extrabold text-slate-900 font-mono truncate">
                {connectedWA.phoneNumberId || "104928374829102"}
              </p>
              <span className="text-[10px] text-slate-500 font-medium mt-1 block">
                Meta Cloud API Identity
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                WABA Account ID
              </span>
              <p className="text-sm font-extrabold text-slate-900 font-mono truncate">
                {connectedWA.wabaId || "1405070211688783"}
              </p>
              <span className="text-[10px] text-slate-500 font-medium mt-1 block">
                WhatsApp Business Account
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Webhook Routing &amp; Flow
              </span>
              <p className="text-sm font-extrabold text-emerald-700 capitalize truncate">
                {stats?.businessCategory || "Clinic & Turf"} Auto-Bot
              </p>
              <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                /api/webhook (Active)
              </span>
            </div>
          </div>
        ) : (
          <div className="py-6 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">
              No WhatsApp number connected to this client account yet.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Choose your Starter Plan (₹899), enter your WhatsApp Phone Number (e.g. 8943139694) and Phone Number ID to start automated bookings.
            </p>
            <div className="pt-2">
              <Link
                href="/onboarding?plan=starter"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#009b5a] hover:bg-[#00854d] transition-all shadow-sm"
              >
                <span>Launch WhatsApp Setup Wizard &rarr;</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Main Stats Grid with Real Live Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Total Customers (Leads)" 
          value={loading ? "..." : (stats?.totalCustomers ?? 0)} 
          subtitle="Real unique WhatsApp users"
          icon={<Users className="w-5 h-5 text-blue-600" />}
          iconBg="bg-blue-100"
        />
        <StatCard 
          title="Total Conversations" 
          value={loading ? "..." : (stats?.totalConversations ?? 0)} 
          subtitle="Live WhatsApp message threads"
          icon={<MessageCircle className="w-5 h-5 text-purple-600" />}
          iconBg="bg-purple-100"
        />
        <StatCard 
          title="Messages Handled" 
          value={loading ? "..." : (stats?.messagesToday ?? 0)} 
          subtitle="Sent & received through engine"
          icon={<MessageSquare className="w-5 h-5 text-emerald-600" />}
          iconBg="bg-emerald-100"
        />
        <StatCard 
          title="Confirmed Bookings" 
          value={loading ? "..." : (stats?.totalBookings ?? 0)} 
          subtitle="Doctor appointments & Turf slots"
          icon={<CalendarCheck className="w-5 h-5 text-amber-600" />}
          iconBg="bg-amber-100"
        />
        <StatCard 
          title="Automated Replies" 
          value={loading ? "..." : (stats?.automationExecutions ?? 0)} 
          subtitle="Instant interactive responses"
          icon={<Bot className="w-5 h-5 text-indigo-600" />}
          iconBg="bg-indigo-100"
        />
        <StatCard 
          title="Response Time" 
          value="< 1 sec" 
          subtitle="Zero delay automated replies"
          icon={<Zap className="w-5 h-5 text-emerald-600" />}
          iconBg="bg-emerald-100"
        />
      </div>
      
      {/* Real Live Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-900 text-base">Recent Automated Actions</h3>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              Real-time
            </span>
          </div>

          <div className="space-y-4">
            {stats?.recentAutomations && stats.recentAutomations.length > 0 ? (
              stats.recentAutomations.map((item: any) => (
                <div key={item.id} className="flex items-start gap-3.5 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100">
                  <div className="w-9 h-9 rounded-full bg-emerald-50 shrink-0 flex items-center justify-center border border-emerald-200 text-emerald-700">
                    <Bot className="w-4 h-4" />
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
                No recent automation executions yet. Incoming messages to your connected number will appear here live.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-900 text-base">Automation Health &amp; Speed</h3>
            <Activity className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="space-y-5">
            <ProgressItem 
              label="Interactive Automated Replies" 
              percentage={100} 
              color="bg-emerald-500" 
              text="100% Uptime" 
            />
            <ProgressItem 
              label="Conflict Prevention (Booked Slots Exclusion)" 
              percentage={100} 
              color="bg-teal-500" 
              text="Active" 
            />
            <ProgressItem 
              label="Turf 30-Min Automated Reminders" 
              percentage={100} 
              color="bg-indigo-500" 
              text="Scheduled" 
            />
            <ProgressItem 
              label="Starter Plan Contact Usage" 
              percentage={contactsPercentage} 
              color="bg-amber-500" 
              text={`${contactsUsed} / 2,000`} 
            />
          </div>
        </div>
      </div>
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
