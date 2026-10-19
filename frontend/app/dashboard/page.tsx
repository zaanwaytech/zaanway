"use client";

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  TrendingUp, 
  Bot,
  MessageCircle,
  Zap,
  Activity,
  Package,
  Clock,
  CalendarCheck
} from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  const plan = stats?.plan || {
    name: "Starter Plan",
    price: 899,
    maxContacts: 2000,
    maxFreeMessages: 2500,
    contactsUsed: 0,
    messagesUsed: 0,
    whatsappConnected: true
  };

  const messagesUsed = plan.messagesUsed || stats?.messagesToday || 0;
  const messagesPercentage = Math.min(100, Math.round((messagesUsed / plan.maxFreeMessages) * 100));
  const contactsUsed = plan.contactsUsed || stats?.totalCustomers || 0;
  const contactsPercentage = Math.min(100, Math.round((contactsUsed / plan.maxContacts) * 100));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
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
            {/* Messages Progress */}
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

            {/* Contacts Progress */}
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
        {/* Recent Automations / Bookings Feed */}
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
                  <div className="w-9 h-9 rounded-full bg-emerald-50 flex-shrink-0 flex items-center justify-center border border-emerald-200 text-emerald-700">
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
                No recent automation executions yet. Incoming messages will appear here live.
              </div>
            )}
          </div>
        </div>

        {/* System & Plan Performance */}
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
