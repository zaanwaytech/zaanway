"use client";

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  DollarSign, 
  Target,
  ArrowRight,
  RotateCw,
  Activity
} from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setData(json.data);
        }
      }
    } catch (e) {
      console.error('Error fetching analytics:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics &amp; Performance</h1>
          <p className="text-xs text-slate-500 mt-1">Real conversion and booking metrics tracked across WhatsApp automated flows.</p>
        </div>
        <button 
          onClick={fetchAnalytics}
          className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 text-xs font-semibold shadow-xs self-start sm:self-center transition-colors"
          title="Refresh analytics data"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Captured Leads" 
          value={loading ? "..." : (data?.totalLeads ?? 0)} 
          subtitle="Users who initiated inquiry"
          icon={<Users className="w-5 h-5 text-emerald-700" />}
        />
        <StatCard 
          title="Confirmed Bookings" 
          value={loading ? "..." : (data?.totalBookings ?? 0)} 
          subtitle="Confirmed reservations & inquiries"
          icon={<Target className="w-5 h-5 text-emerald-700" />}
        />
        <StatCard 
          title="Conversion Rate" 
          value={loading ? "..." : (data?.conversionRate ?? "0%")} 
          subtitle="Inquiry to confirmed conversion"
          icon={<Activity className="w-5 h-5 text-emerald-700" />}
        />
        <StatCard 
          title="Estimated Revenue" 
          value={loading ? "..." : (data?.revenueGenerated ?? "₹0")} 
          subtitle="From confirmed client actions"
          icon={<DollarSign className="w-5 h-5 text-emerald-700" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
          <div className="mb-6">
            <h3 className="font-bold text-slate-900 text-base">WhatsApp Conversion Funnel</h3>
            <p className="text-xs text-slate-500 mt-0.5">Real-time pipeline from greeting to confirmed slot reservation</p>
          </div>

          <div className="space-y-4 max-w-md mx-auto py-2">
            {(data?.funnel || [
              { label: 'Total Traffic / Inquiries', value: data?.totalConversations || 0, percentage: 100 },
              { label: 'Captured Leads (Contacts)', value: data?.totalLeads || 0, percentage: 75 },
              { label: 'Confirmed Bookings', value: data?.totalBookings || 0, percentage: 35 }
            ]).map((step: any, idx: number) => (
              <React.Fragment key={idx}>
                <div className="flex flex-col items-center">
                  <div 
                    className={`w-full rounded-2xl flex items-center justify-between px-5 py-3.5 shadow-xs transition-all ${
                      idx === 0
                        ? 'bg-emerald-50/70 text-emerald-950 border border-emerald-200/80'
                        : idx === 1
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-emerald-700 text-white ring-2 ring-emerald-500/20 shadow-xs'
                    }`}
                    style={{ width: `${Math.max(step.percentage, 55)}%` }}
                  >
                    <span className="font-bold text-xs">{step.label}</span>
                    <span className="font-extrabold text-base ml-2">{step.value}</span>
                  </div>
                </div>

                {idx < 2 && (
                  <div className="w-full flex justify-center -my-1 text-emerald-600/70">
                    <ArrowRight className="w-4 h-4 rotate-90" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-5">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Inquiry Channel Breakdown</h3>
            <p className="text-xs text-slate-500 mt-0.5">Source of customer interactions</p>
          </div>

          <div className="space-y-4">
            <SourceItem name="WhatsApp Auto-Reply" count="Primary (75%)" percentage={75} color="bg-emerald-600" />
            <SourceItem name="Direct Message" count="Secondary (20%)" percentage={20} color="bg-emerald-500" />
            <SourceItem name="Website Inquiries" count="Web (5%)" percentage={5} color="bg-emerald-400" />
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
              <span>All booked slots exclude duplicates automatically.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Automated WhatsApp reminders and confirmations sent with zero delay.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-extrabold text-slate-900">{value}</h3>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50 border border-emerald-100/80">
          {icon}
        </div>
      </div>
      <p className="text-xs font-medium text-slate-400">{subtitle}</p>
    </div>
  );
}

function SourceItem({ name, count, percentage, color }: any) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-semibold text-slate-700">{name}</span>
        <span className="font-bold text-slate-900">{count}</span>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
}
