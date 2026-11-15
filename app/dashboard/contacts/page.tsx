"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  MessageSquare, 
  X,
  User,
  RotateCw,
  CalendarCheck
} from 'lucide-react';

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [businessCategory, setBusinessCategory] = useState<string>("institutions");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const localCat = localStorage.getItem("fixvil_business_category");
      if (localCat) {
        setBusinessCategory(localCat.toLowerCase());
      }
    }

    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((res) => {
        if (res.data?.businessCategory) {
          setBusinessCategory(res.data.businessCategory.toLowerCase());
        }
      })
      .catch((e) => console.error("Error fetching business category:", e));
  }, []);

  const isTurf = businessCategory.includes("turf") || businessCategory.includes("sport");
  const isClinic = businessCategory.includes("clinic") || businessCategory.includes("health") || businessCategory.includes("doctor");
  const isInstitutions = businessCategory.includes("institution") || businessCategory.includes("education") || businessCategory.includes("school") || businessCategory.includes("college") || businessCategory.includes("academy") || businessCategory.includes("course");
  const isEcommerce = businessCategory.includes("ecommerce") || businessCategory.includes("retail") || businessCategory.includes("shop") || businessCategory.includes("store");
  const isRestaurant = businessCategory.includes("restaurant") || businessCategory.includes("food") || businessCategory.includes("cafe");
  const isRealestate = businessCategory.includes("realestate") || businessCategory.includes("property");

  const categoryLabel = isInstitutions
    ? "Institutions & Courses"
    : isTurf
    ? "Turf & Sports"
    : isClinic
    ? "Clinic & Healthcare"
    : isEcommerce
    ? "E-Commerce"
    : isRestaurant
    ? "Restaurant"
    : isRealestate
    ? "Real Estate"
    : businessCategory;

  const getCategoryTags = () => {
    if (isInstitutions) {
      return [
        { label: "🎓 Students & Enquiries", tag: "Student" },
        { label: "📚 Course Applicants", tag: "Applicant" },
        { label: "✅ Enrolled Admissions", tag: "Enrolled" },
      ];
    }
    if (isTurf) {
      return [
        { label: "⚽ Turf Players", tag: "Turf Player" },
        { label: "🏆 Slot Bookings", tag: "Slot Booking" },
        { label: "⭐ Regular Teams", tag: "Regular Team" },
      ];
    }
    if (isClinic) {
      return [
        { label: "🏥 Clinic Patients", tag: "Clinic Patient" },
        { label: "🩺 Doctor Appointments", tag: "Appointment" },
        { label: "🔄 Follow-ups", tag: "Follow-up" },
      ];
    }
    if (isEcommerce) {
      return [
        { label: "🛍️ WhatsApp Buyers", tag: "Buyer" },
        { label: "📦 Active Orders", tag: "Order" },
        { label: "⭐ VIP Customers", tag: "VIP" },
      ];
    }
    if (isRestaurant) {
      return [
        { label: "🍽️ Table Bookings", tag: "Table Booking" },
        { label: "🛵 Takeaway Orders", tag: "Takeaway" },
        { label: "⭐ VIP Diners", tag: "VIP Diner" },
      ];
    }
    if (isRealestate) {
      return [
        { label: "🏢 Property Buyers", tag: "Buyer Lead" },
        { label: "📅 Site Visits", tag: "Site Visit" },
        { label: "🔑 Inquiries", tag: "Inquiry" },
      ];
    }
    return [
      { label: "💬 WhatsApp Leads", tag: "WhatsApp Lead" },
      { label: "⚡ Active Inquiries", tag: "Active Inquiry" },
      { label: "⭐ VIP Clients", tag: "VIP Client" },
    ];
  };

  const categoryTags = getCategoryTags();

  // New Contact Form State
  const [newPhone, setNewPhone] = useState("");
  const [newName, setNewName] = useState("");
  const [newTag, setNewTag] = useState("WhatsApp Lead");
  const [saving, setSaving] = useState(false);

  const fetchContacts = async () => {
    try {
      const url = `/api/contacts?search=${encodeURIComponent(searchTerm)}&tag=${encodeURIComponent(selectedTag)}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setContacts(json.data);
        }
      }
    } catch (e) {
      console.error('Error fetching contacts:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [searchTerm, selectedTag]);

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone.trim()) return;

    setSaving(true);
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: newPhone.trim(),
          name: newName.trim(),
          tags: [newTag]
        })
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewPhone("");
        setNewName("");
        fetchContacts();
      }
    } catch (err) {
      console.error('Error adding contact:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 relative font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>Customer Contacts</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              {contacts.length} / 2,000 (Starter Plan)
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">Real WhatsApp contacts captured from automated {categoryLabel} interactions.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button 
            onClick={fetchContacts}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 text-xs font-semibold shadow-xs"
            title="Refresh"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-xs font-bold shadow-sm shadow-emerald-200"
          >
            <Plus className="w-4 h-4" /> Add Contact
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name or WhatsApp number..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
            <button 
              onClick={() => setSelectedTag("")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                !selectedTag ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              All
            </button>
            {categoryTags.map((t) => (
              <button 
                key={t.tag}
                onClick={() => setSelectedTag(selectedTag === t.tag ? "" : t.tag)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  selectedTag === t.tag ? "bg-emerald-100 text-emerald-800 border-emerald-300" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider font-bold text-slate-500">
                <th className="p-4 pl-6">Contact Name</th>
                <th className="p-4">WhatsApp Phone</th>
                <th className="p-4">Tags &amp; Type</th>
                <th className="p-4">Bookings</th>
                <th className="p-4">Last Active</th>
                <th className="p-4 pr-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading customer contacts...</td>
                </tr>
              ) : contacts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No contacts found. Incoming WhatsApp users and bookings will automatically appear here.
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <img src={contact.avatar} alt={contact.name} className="w-9 h-9 rounded-full border border-slate-200" />
                        <div>
                          <p className="font-bold text-slate-900">{contact.name}</p>
                          <span className="text-[10px] text-slate-400 capitalize">{contact.category || "General"}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-medium text-slate-800">
                      {contact.phone}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {(contact.tags || []).map((tag: string) => (
                          <span 
                            key={tag} 
                            className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                        <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {contact.totalBookings || 0}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500">
                      {contact.lastActive}
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <a
                        href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-bold transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Chat
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <p>Total: <span className="font-bold text-slate-900">{contacts.length}</span> contacts captured</p>
          <span className="text-emerald-700 font-semibold text-[11px]">2,000 Contacts Capacity on Starter Plan</span>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" />
                Add WhatsApp Contact
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateContact} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Contact Name</label>
                <input 
                  type="text" 
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Rahul Sharma" 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  WhatsApp Phone Number <span className="text-rose-500">*</span>
                </label>
                <input 
                  type="tel" 
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. 919876543210" 
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">Include country code without + or spaces (e.g. 919876543210)</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Category Tag</label>
                <select 
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  {categoryTags.map((t) => (
                    <option key={t.tag} value={t.tag}>{t.label}</option>
                  ))}
                  <option value="WhatsApp Lead">💬 WhatsApp Lead</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={saving || !newPhone.trim()}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-emerald-200 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
