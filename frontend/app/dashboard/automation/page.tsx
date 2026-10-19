"use client";

import React, { useState, useEffect } from "react";
import {
  Bot,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  Smartphone,
  CalendarCheck,
  Send,
  Zap,
  Activity,
  RotateCw,
  Bell,
  Stethoscope,
  Trophy
} from "lucide-react";

export default function AutomationPage() {
  const [activeTab, setActiveTab] = useState<"clinic" | "turf" | "bookings" | "simulator">("clinic");
  const [doctors, setDoctors] = useState<any[]>([]);
  const [turfSlots, setTurfSlots] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // New Doctor Form
  const [newDocName, setNewDocName] = useState("");
  const [newDocSpecialty, setNewDocSpecialty] = useState("General Medicine");
  const [newDocTimings, setNewDocTimings] = useState("09:00 AM - 01:00 PM");
  const [newDocSlots, setNewDocSlots] = useState("09:30 AM, 10:30 AM, 11:30 AM, 12:30 PM");

  // New Turf Slot Form
  const [newPitchName, setNewPitchName] = useState("Pitch 1 (7v7)");
  const [newSlotTime, setNewSlotTime] = useState("06:00 PM - 07:00 PM");
  const [newSlotPrice, setNewSlotPrice] = useState("1200");

  // Simulator State
  const [simMessages, setSimMessages] = useState<any[]>([
    {
      sender: "bot",
      text: "👋 Welcome to Fixvil WhatsApp Engine! Type 'hi' or click a quick button to test the real-time automation.",
      time: "Just now"
    }
  ]);
  const [simInput, setSimInput] = useState("");
  const [simLoading, setSimLoading] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // Load clinic doctors
      const docRes = await fetch("/api/clinic/doctors");
      if (docRes.ok) {
        const json = await docRes.json();
        if (json.data) setDoctors(json.data);
      }

      // Load turf slots
      const turfRes = await fetch("/api/turf/slots");
      if (turfRes.ok) {
        const json = await turfRes.json();
        if (json.data) setTurfSlots(json.data);
      }

      // Load live bookings
      const bookRes = await fetch("/api/bookings");
      if (bookRes.ok) {
        const json = await bookRes.json();
        if (json.data) setBookings(json.data);
      }
    } catch (e) {
      console.error("Error loading automation data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Add Clinic Doctor
  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;

    try {
      const slotsArr = newDocSlots.split(",").map((s) => s.trim()).filter(Boolean);
      const res = await fetch("/api/clinic/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newDocName.trim(),
          specialty: newDocSpecialty,
          timings: newDocTimings,
          timeSlots: slotsArr
        })
      });

      if (res.ok) {
        showToast("Doctor added to Clinic automation");
        setNewDocName("");
        loadData();
      }
    } catch (err) {
      console.error("Add doctor error:", err);
    }
  };

  // Delete Clinic Doctor
  const handleDeleteDoctor = async (id: string) => {
    try {
      await fetch(`/api/clinic/doctors?id=${id}`, { method: "DELETE" });
      showToast("Doctor removed");
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Turf Slot
  const handleAddTurfSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotTime.trim()) return;

    try {
      const res = await fetch("/api/turf/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pitchName: newPitchName,
          slotTime: newSlotTime,
          price: Number(newSlotPrice) || 1200
        })
      });

      if (res.ok) {
        showToast("Turf slot added to automation");
        setNewSlotTime("");
        loadData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Turf Slot
  const handleDeleteTurfSlot = async (id: string) => {
    try {
      await fetch(`/api/turf/slots?id=${id}`, { method: "DELETE" });
      showToast("Turf slot removed");
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Simulator Message Dispatcher
  const sendSimulatorMessage = async (textToSend?: string, btnId?: string, btnTitle?: string) => {
    const raw = textToSend || simInput;
    if (!raw.trim() && !btnId) return;

    const userText = btnTitle || raw.trim();
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // Append user message immediately
    setSimMessages((prev) => [
      ...prev,
      { sender: "user", text: userText, time: timeStr }
    ]);
    if (!btnId) setSimInput("");
    setSimLoading(true);

    try {
      // Call simulator endpoint
      const res = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entry: [
            {
              changes: [
                {
                  value: {
                    messages: [
                      {
                        from: "919876543210",
                        type: btnId ? "interactive" : "text",
                        text: { body: userText },
                        interactive: btnId
                          ? { button_reply: { id: btnId, title: btnTitle || userText } }
                          : undefined
                      }
                    ],
                    contacts: [{ profile: { name: "WhatsApp Patient/Player" } }]
                  }
                }
              ]
            }
          ]
        })
      });

      if (res.ok) {
        const json = await res.json();
        const botReply = json.reply || "Message received and processed.";
        setSimMessages((prev) => [
          ...prev,
          {
            sender: "bot",
            text: botReply,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          }
        ]);
        // Refresh bookings in case a slot was just reserved
        loadData();
      }
    } catch (err) {
      console.error("Simulator request failed:", err);
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-[#064e2e] to-slate-950 text-white p-7 md:p-9 shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              <Zap className="w-3.5 h-3.5" />
              <span>Real-Time WhatsApp Automation Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Clinic &amp; Turf WhatsApp Automation
            </h1>
            <p className="text-emerald-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
              When a user says <strong>&ldquo;hi&rdquo;</strong>, instantly show interactive options. Book appointments and turf slots in real time. 
              <strong> Already booked slots are dynamically hidden from subsequent users</strong>, and <strong>30-minute match reminders</strong> are sent automatically.
            </p>
          </div>

          <button
            onClick={() => setActiveTab("simulator")}
            className="flex items-center gap-2.5 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-2xl text-xs shadow-lg shadow-emerald-500/25 transition-all self-start md:self-center shrink-0"
          >
            <Smartphone className="w-4 h-4" />
            <span>Test in WhatsApp Simulator</span>
          </button>
        </div>
      </div>

      {/* Clean Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <TabButton 
          active={activeTab === "clinic"} 
          onClick={() => setActiveTab("clinic")}
          icon={<Stethoscope className="w-4 h-4" />}
          label="🏥 Clinic Doctors & Timings"
          badge={doctors.length}
        />
        <TabButton 
          active={activeTab === "turf"} 
          onClick={() => setActiveTab("turf")}
          icon={<Trophy className="w-4 h-4" />}
          label="⚽ Turf Pitches & Slots"
          badge={turfSlots.length}
        />
        <TabButton 
          active={activeTab === "bookings"} 
          onClick={() => setActiveTab("bookings")}
          icon={<CalendarCheck className="w-4 h-4" />}
          label="📋 Live Bookings & 30-Min Reminders"
          badge={bookings.length}
        />
        <TabButton 
          active={activeTab === "simulator"} 
          onClick={() => setActiveTab("simulator")}
          icon={<Smartphone className="w-4 h-4" />}
          label="📱 Test Simulator"
        />
      </div>

      {/* TAB 1: CLINIC AUTOMATION */}
      {activeTab === "clinic" && (
        <div className="space-y-6">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
            <Stethoscope className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong>Clinic WhatsApp Flow:</strong> When a patient taps <em>&ldquo;Dr Appointment&rdquo;</em>, your active doctors and their working hours are displayed as interactive buttons. Clicking a doctor shows their available time slots. Once booked, that slot is <strong>automatically excluded</strong> so no two patients can book the same time!
            </div>
          </div>

          {/* Add Doctor Form */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Add Doctor &amp; Working Hours
            </h3>
            <form onSubmit={handleAddDoctor} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Doctor Name</label>
                <input 
                  type="text" 
                  required
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="e.g. Dr. Roy (MD)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Specialty</label>
                <input 
                  type="text" 
                  value={newDocSpecialty}
                  onChange={(e) => setNewDocSpecialty(e.target.value)}
                  placeholder="e.g. Cardiologist"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Working Hours</label>
                <input 
                  type="text" 
                  value={newDocTimings}
                  onChange={(e) => setNewDocTimings(e.target.value)}
                  placeholder="e.g. 09:00 AM - 01:00 PM"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors"
                >
                  Save Doctor
                </button>
              </div>
            </form>
          </div>

          {/* Doctors List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                Configured Doctors ({doctors.length})
              </h4>
              <button onClick={loadData} className="text-slate-400 hover:text-slate-600">
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {doctors.map((doc) => (
                <div key={doc._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{doc.name}</span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                        {doc.specialty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">
                      ⏰ Working Hours: <strong>{doc.timings}</strong>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-slate-400 font-semibold">Available Slots:</span>
                      {(doc.timeSlots || []).map((s: string) => (
                        <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-mono">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDeleteDoctor(doc._id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors self-end sm:self-center"
                    title="Delete Doctor"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TURF AUTOMATION */}
      {activeTab === "turf" && (
        <div className="space-y-6">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
            <Trophy className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <strong>Turf WhatsApp Flow:</strong> When players send <em>&ldquo;hi&rdquo;</em>, open turf slots for today are displayed in responsive interactive buttons. When a player selects one, the booking is instantly confirmed and <strong>hidden from other players</strong>. An automated WhatsApp reminder is scheduled <strong>30 minutes before match time</strong>!
            </div>
          </div>

          {/* Add Turf Slot Form */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Add Turf Pitch Slot
            </h3>
            <form onSubmit={handleAddTurfSlot} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Pitch / Court</label>
                <input 
                  type="text" 
                  value={newPitchName}
                  onChange={(e) => setNewPitchName(e.target.value)}
                  placeholder="e.g. Pitch 1 (7v7)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Slot Timing</label>
                <input 
                  type="text" 
                  required
                  value={newSlotTime}
                  onChange={(e) => setNewSlotTime(e.target.value)}
                  placeholder="e.g. 06:00 PM - 07:00 PM"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Rate (₹ / hr)</label>
                <input 
                  type="number" 
                  value={newSlotPrice}
                  onChange={(e) => setNewSlotPrice(e.target.value)}
                  placeholder="1200"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors"
                >
                  Save Turf Slot
                </button>
              </div>
            </form>
          </div>

          {/* Turf Slots List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                Configured Turf Slots ({turfSlots.length})
              </h4>
              <button onClick={loadData} className="text-slate-400 hover:text-slate-600">
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {turfSlots.map((slot) => (
                <div key={slot._id} className="p-4 flex items-center justify-between hover:bg-slate-50/60">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{slot.slotTime}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        {slot.pitchName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Price: <strong>₹{slot.price}</strong> • 30-min Reminder: <strong className="text-emerald-700">Automated</strong>
                    </p>
                  </div>

                  <button 
                    onClick={() => handleDeleteTurfSlot(slot._id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Delete Slot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE CONFIRMED BOOKINGS */}
      {activeTab === "bookings" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Real-Time Bookings Feed</h3>
              <p className="text-xs text-slate-500">All Clinic doctor appointments and Turf pitch bookings with 30-minute reminder tracking</p>
            </div>
            <button onClick={loadData} className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50">
              <RotateCw className="w-4 h-4 text-slate-600" />
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 uppercase font-bold text-slate-500 text-[10px] tracking-wider">
                    <th className="p-3 pl-5">Booking Ref</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Customer Phone</th>
                    <th className="p-3">Doctor / Slot</th>
                    <th className="p-3">Date &amp; Time</th>
                    <th className="p-3">30-Min Reminder</th>
                    <th className="p-3 pr-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No bookings yet. New reservations via WhatsApp will display here live.
                      </td>
                    </tr>
                  ) : (
                    bookings.map((b) => (
                      <tr key={b._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3 pl-5 font-bold font-mono text-slate-900">
                          #{b.bookingRef}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            b.category === "clinic" ? "bg-blue-50 text-blue-700" : "bg-emerald-50 text-emerald-700"
                          }`}>
                            {b.category === "clinic" ? "🏥 Clinic" : "⚽ Turf"}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-medium text-slate-800">
                          +{b.customerPhone}
                        </td>
                        <td className="p-3 font-semibold text-slate-800">
                          {b.category === "clinic" ? b.doctorName : (b.turfSlot || b.pitchName)}
                        </td>
                        <td className="p-3 text-slate-600">
                          {b.bookingDate} ({b.timeSlot})
                        </td>
                        <td className="p-3">
                          {b.category === "turf" ? (
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              b.reminderSent 
                                ? "bg-emerald-100 text-emerald-800" 
                                : "bg-amber-100 text-amber-800"
                            }`}>
                              <Bell className="w-3 h-3" />
                              {b.reminderSent ? "Reminder Sent" : "Scheduled (30m before)"}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-[10px] font-medium">N/A</span>
                          )}
                        </td>
                        <td className="p-3 pr-5 text-right">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            Confirmed
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LIVE WHATSAPP SIMULATOR */}
      {activeTab === "simulator" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Quick Test Shortcuts
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Click any shortcut below to simulate sending that exact message or button tap as a customer:
              </p>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => sendSimulatorMessage("hi")}
                  className="w-full text-left px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold transition-all"
                >
                  💬 Send &ldquo;hi&rdquo; (Greeting Menu)
                </button>
                <button
                  type="button"
                  onClick={() => sendSimulatorMessage(undefined, "btn_clinic_appt", "🩺 Dr Appointment")}
                  className="w-full text-left px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 rounded-xl text-xs font-bold transition-all"
                >
                  🩺 Click &ldquo;Dr Appointment&rdquo;
                </button>
                <button
                  type="button"
                  onClick={() => sendSimulatorMessage(undefined, "btn_turf_book", "⚽ Turf Slots")}
                  className="w-full text-left px-3 py-2 bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 rounded-xl text-xs font-bold transition-all"
                >
                  ⚽ Click &ldquo;Turf Slots&rdquo;
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-md flex flex-col h-[520px] overflow-hidden">
            {/* Phone Screen Header */}
            <div className="bg-emerald-700 px-6 py-3.5 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
                  WA
                </div>
                <div>
                  <h4 className="font-bold text-xs leading-tight">Fixvil WhatsApp Bot</h4>
                  <p className="text-[10px] text-emerald-200">Online • Instant automated replies</p>
                </div>
              </div>
              <button 
                onClick={() => setSimMessages([{ sender: "bot", text: "Reset. Type 'hi' to start fresh.", time: "Just now" }])}
                className="text-[10px] font-bold bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg"
              >
                Clear
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-[#eae6df]">
              {simMessages.map((msg, i) => {
                const isUser = msg.sender === "user";
                return (
                  <div key={i} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-xs font-medium whitespace-pre-wrap leading-relaxed shadow-xs ${
                      isUser ? "bg-[#d9fdd3] text-slate-900 rounded-br-sm" : "bg-white text-slate-900 rounded-bl-sm"
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-500 mt-0.5 px-1">{msg.time}</span>
                  </div>
                );
              })}
              {simLoading && (
                <div className="text-[11px] text-slate-500 italic bg-white/80 px-3 py-1 rounded-full w-fit">
                  Bot is typing...
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                value={simInput}
                onChange={(e) => setSimInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendSimulatorMessage()}
                placeholder="Type 'hi' or doctor's name..."
                className="flex-1 px-4 py-2 bg-slate-100 border border-slate-200 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-slate-800"
              />
              <button
                type="button"
                onClick={() => sendSimulatorMessage()}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-colors shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, icon, label, badge }: any) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all ${
        active 
          ? "bg-slate-900 text-white shadow-sm" 
          : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80"
      }`}
    >
      {icon}
      <span>{label}</span>
      {typeof badge === "number" && (
        <span className={`px-2 py-0.5 rounded-full text-[10px] ${
          active ? "bg-emerald-500 text-slate-950 font-extrabold" : "bg-slate-100 text-slate-600"
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
}
