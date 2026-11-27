"use client";

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreHorizontal, 
  MessageSquare, 
  Mail, 
  Phone, 
  Tag, 
  Download, 
  FileText,
  FileSpreadsheet,
  ChevronDown,
  X, 
  User,
  Check,
  RotateCcw,
  SlidersHorizontal,
  ArrowUpDown
} from 'lucide-react';

const CONTACTS_DATA = [
  {
    id: 1,
    name: "Sarah Jenkins",
    email: "sarah.j@example.com",
    phone: "+1 (555) 123-4567",
    avatar: "https://ui-avatars.com/api/?name=Sarah+Jenkins&background=FCE7F3&color=DB2777",
    tags: ["VIP", "Customer"],
    status: "Active",
    lastActive: "2 hours ago"
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@example.com",
    phone: "+1 (555) 987-6543",
    avatar: "https://ui-avatars.com/api/?name=Michael+Chen&background=DBEAFE&color=2563EB",
    tags: ["Lead"],
    status: "Active",
    lastActive: "1 day ago"
  },
  {
    id: 3,
    name: "Emma Watson",
    email: "emma.w@example.com",
    phone: "+44 7700 900077",
    avatar: "https://ui-avatars.com/api/?name=Emma+Watson&background=D1FAE5&color=059669",
    tags: ["Customer"],
    status: "Inactive",
    lastActive: "1 week ago"
  },
  {
    id: 4,
    name: "David Smith",
    email: "david.smith@example.com",
    phone: "+1 (555) 321-4321",
    avatar: "https://ui-avatars.com/api/?name=David+Smith&background=FEF3C7&color=D97706",
    tags: ["Lead", "Cold"],
    status: "Active",
    lastActive: "3 days ago"
  },
  {
    id: 5,
    name: "Olivia Martinez",
    email: "olivia.m@example.com",
    phone: "+1 (555) 654-0987",
    avatar: "https://ui-avatars.com/api/?name=Olivia+Martinez&background=E0E7FF&color=4338CA",
    tags: ["Partner"],
    status: "Active",
    lastActive: "Just now"
  }
];

export interface ContactItem {
  id: string | number;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  tags: string[];
  status: string;
  lastActive: string;
}

export default function ContactsPage() {
  const [contactsList, setContactsList] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);

  useEffect(() => {
    async function fetchContacts() {
      try {
        const res = await fetch("/api/contacts");
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data)) {
            setContactsList(json.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch contacts:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchContacts();
  }, []);

  // Filter & Label dropdown states
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isLabelsOpen, setIsLabelsOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "Active" | "Inactive">("all");
  const [sortBy, setSortBy] = useState<"recent" | "name-asc" | "name-desc">("recent");
  const [selectedLabel, setSelectedLabel] = useState<string>("all");

  // New Contact Form State
  const [newFirstName, setNewFirstName] = useState("");
  const [newLastName, setNewLastName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newTags, setNewTags] = useState("");

  // Dynamically extract all unique labels across contacts
  const allAvailableLabels = Array.from(
    new Set(contactsList.flatMap((c) => c.tags))
  );

  // Filter & Sort Pipeline
  const filteredContacts = contactsList
    .filter((contact) => {
      // 1. Search Filter (by name, email, or phone)
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        contact.name.toLowerCase().includes(term) ||
        contact.email.toLowerCase().includes(term) ||
        contact.phone.toLowerCase().includes(term);

      // 2. Status Filter
      const matchesStatus =
        statusFilter === "all" || contact.status === statusFilter;

      // 3. Label Filter
      const matchesLabel =
        selectedLabel === "all" || contact.tags.includes(selectedLabel);

      return matchesSearch && matchesStatus && matchesLabel;
    })
    .sort((a, b) => {
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      if (sortBy === "name-desc") return b.name.localeCompare(a.name);
      return 0; // Default: recent
    });

  const isFilterActive = statusFilter !== "all" || sortBy !== "recent";
  const isLabelActive = selectedLabel !== "all";

  const clearAllFilters = () => {
    setStatusFilter("all");
    setSortBy("recent");
    setSelectedLabel("all");
    setSearchTerm("");
  };

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone.trim()) return;
    const fullName = `${newFirstName.trim()} ${newLastName.trim()}`.trim() || "New Contact";
    const tagsArray = newTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const newContact = {
      id: Date.now(),
      name: fullName,
      email: newEmail.trim() || `${newPhone.trim().replace(/[^0-9]/g, "")}@whatsapp.user`,
      phone: newPhone.trim().startsWith("+") ? newPhone.trim() : `+1 ${newPhone.trim()}`,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=d1fae5&color=059669`,
      tags: tagsArray.length > 0 ? tagsArray : ["Lead"],
      status: "Active",
      lastActive: "Just now",
    };

    setContactsList([newContact, ...contactsList]);
    setNewFirstName("");
    setNewLastName("");
    setNewPhone("");
    setNewEmail("");
    setNewTags("");
    setIsModalOpen(false);
  };

  // Export Handlers
  const handleExportPDF = () => {
    setIsExportDropdownOpen(false);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Contacts Export - Fixvil</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 32px; color: #0f172a; margin: 0; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #059669; padding-bottom: 16px; margin-bottom: 24px; }
            .title { font-size: 24px; font-weight: 800; color: #0f172a; }
            .subtitle { font-size: 13px; color: #64748b; margin-top: 4px; }
            .badge { display: inline-block; background: #ecfdf5; color: #047857; font-weight: 700; padding: 4px 10px; border-radius: 9999px; font-size: 11px; margin-top: 6px; }
            table { width: 100%; border-collapse: collapse; text-align: left; font-size: 12px; }
            th { background: #f8fafc; padding: 12px; border-bottom: 2px solid #e2e8f0; font-weight: 700; color: #475569; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; }
            .tag { display: inline-block; padding: 2px 8px; border-radius: 9999px; background: #f1f5f9; color: #475569; font-size: 10px; font-weight: 600; margin-right: 4px; }
            .status { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 700; }
            .status-active { background: #dcfce7; color: #15803d; }
            .status-inactive { background: #f1f5f9; color: #64748b; }
            .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; display: flex; justify-content: space-between; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">Fixvil Customer Contacts</div>
              <div class="subtitle">Exported from Fixvil Dashboard</div>
              <div class="badge">Total Contacts: ${filteredContacts.length}</div>
            </div>
            <div style="text-align: right; font-size: 11px; color: #64748b;">
              <strong>Date:</strong> ${new Date().toLocaleDateString()}<br/>
              <strong>Export Format:</strong> PDF Document
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 40px;">#</th>
                <th>Name</th>
                <th>Email Address</th>
                <th>WhatsApp Phone</th>
                <th>Status</th>
                <th>Tags &amp; Labels</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              ${filteredContacts.map((c, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${c.name}</strong></td>
                  <td>${c.email}</td>
                  <td>${c.phone}</td>
                  <td><span class="status ${c.status === 'Active' ? 'status-active' : 'status-inactive'}">${c.status}</span></td>
                  <td>${c.tags ? c.tags.map((t: string) => `<span class="tag">${t}</span>`).join('') : ''}</td>
                  <td>${c.lastActive}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <span>Fixvil WhatsApp Automation Platform</span>
            <span>Confidential · Generated by Fixvil Client</span>
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleExportXLSX = () => {
    setIsExportDropdownOpen(false);
    const rows = filteredContacts.map(
      (c) => `
   <Row ss:StyleID="Default">
    <Cell><Data ss:Type="Number">${c.id}</Data></Cell>
    <Cell><Data ss:Type="String">${c.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</Data></Cell>
    <Cell><Data ss:Type="String">${c.email.replace(/&/g, "&amp;")}</Data></Cell>
    <Cell><Data ss:Type="String">${c.phone}</Data></Cell>
    <Cell><Data ss:Type="String">${c.status}</Data></Cell>
    <Cell><Data ss:Type="String">${c.tags.join(", ")}</Data></Cell>
    <Cell><Data ss:Type="String">${c.lastActive}</Data></Cell>
   </Row>`
    ).join("");

    const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#059669" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="Default">
   <Alignment ss:Vertical="Center"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Fixvil Contacts">
  <Table>
   <Column ss:Width="40"/>
   <Column ss:Width="140"/>
   <Column ss:Width="180"/>
   <Column ss:Width="140"/>
   <Column ss:Width="80"/>
   <Column ss:Width="140"/>
   <Column ss:Width="100"/>
   <Row ss:StyleID="Header">
    <Cell><Data ss:Type="String">ID</Data></Cell>
    <Cell><Data ss:Type="String">Name</Data></Cell>
    <Cell><Data ss:Type="String">Email</Data></Cell>
    <Cell><Data ss:Type="String">Phone</Data></Cell>
    <Cell><Data ss:Type="String">Status</Data></Cell>
    <Cell><Data ss:Type="String">Tags</Data></Cell>
    <Cell><Data ss:Type="String">Last Active</Data></Cell>
   </Row>
   ${rows}
  </Table>
 </Worksheet>
</Workbook>`;

    const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fixvil_contacts_${new Date().toISOString().split("T")[0]}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full space-y-6 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Contacts</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1">Manage your customers and leads.</p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Export Dropdown Button with PDF & XLSX format choices */}
          <div className="relative flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => {
                setIsExportDropdownOpen(!isExportDropdownOpen);
                setIsFilterOpen(false);
                setIsLabelsOpen(false);
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors text-xs sm:text-sm font-medium shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
              <span>Export</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isExportDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {isExportDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setIsExportDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 p-1.5 space-y-1 animate-in fade-in slide-in-from-top-1">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Export Format
                  </div>

                  {/* Format 1: PDF Document */}
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-emerald-700 flex items-center gap-2.5 transition-colors"
                  >
                    <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                    <div className="text-left">
                      <div className="font-bold">PDF Document</div>
                      <div className="text-[10px] text-slate-400">Print or Save as .pdf</div>
                    </div>
                  </button>

                  {/* Format 2: Excel / XLSX */}
                  <button
                    type="button"
                    onClick={handleExportXLSX}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-emerald-700 flex items-center gap-2.5 transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div className="text-left">
                      <div className="font-bold">Excel (.xlsx)</div>
                      <div className="text-[10px] text-slate-400">Microsoft Excel Workbook</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-xs sm:text-sm font-bold shadow-xs shadow-emerald-200"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Add Contact
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-3 sm:p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by name, email, or phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            {/* 1. Fully Functional Filter Button & Popover */}
            <div className="relative flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => {
                  setIsFilterOpen(!isFilterOpen);
                  setIsLabelsOpen(false);
                  setIsExportDropdownOpen(false);
                }}
                className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shadow-2xs ${
                  isFilterActive
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Filter className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFilterActive ? "text-emerald-700" : "text-slate-500"}`} />
                <span>Filter</span>
                {isFilterActive && (
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                )}
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isFilterOpen ? "rotate-180" : ""}`} />
              </button>

              {isFilterOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsFilterOpen(false)} />
                  <div className="absolute right-0 sm:left-0 sm:right-auto mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 p-3 space-y-3 animate-in fade-in slide-in-from-top-1 text-xs">
                    {/* Status Section */}
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                        <span>Filter by Status</span>
                      </div>
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setStatusFilter("all")}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            statusFilter === "all" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>All Statuses</span>
                          <span className="text-[10px] text-slate-400">({contactsList.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusFilter("Active")}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            statusFilter === "Active" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span>Active</span>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ({contactsList.filter(c => c.status === "Active").length})
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStatusFilter("Inactive")}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            statusFilter === "Inactive" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                            <span>Inactive</span>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ({contactsList.filter(c => c.status === "Inactive").length})
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Sort Order Section */}
                    <div className="border-t border-slate-100 pt-2">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                        <span>Sort Order</span>
                      </div>
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setSortBy("recent")}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            sortBy === "recent" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>Recently Active</span>
                          {sortBy === "recent" && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSortBy("name-asc")}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            sortBy === "name-asc" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>Name (A → Z)</span>
                          {sortBy === "name-asc" && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSortBy("name-desc")}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            sortBy === "name-desc" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>Name (Z → A)</span>
                          {sortBy === "name-desc" && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                        </button>
                      </div>
                    </div>

                    {isFilterActive && (
                      <div className="border-t border-slate-100 pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setStatusFilter("all");
                            setSortBy("recent");
                          }}
                          className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> Reset Filters
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* 2. Fully Functional Labels Button & Popover */}
            <div className="relative flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => {
                  setIsLabelsOpen(!isLabelsOpen);
                  setIsFilterOpen(false);
                  setIsExportDropdownOpen(false);
                }}
                className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shadow-2xs ${
                  isLabelActive
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Tag className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLabelActive ? "text-emerald-700" : "text-slate-500"}`} />
                <span>{selectedLabel === "all" ? "Labels" : `Tag: ${selectedLabel}`}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isLabelsOpen ? "rotate-180" : ""}`} />
              </button>

              {isLabelsOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsLabelsOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 p-2.5 space-y-1.5 animate-in fade-in slide-in-from-top-1 text-xs">
                    <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Tag className="w-3 h-3 text-slate-400" />
                      <span>Filter by Label</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLabel("all");
                        setIsLabelsOpen(false);
                      }}
                      className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                        selectedLabel === "all" ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span>All Labels</span>
                      <span className="text-[10px] text-slate-400">({contactsList.length})</span>
                    </button>

                    {allAvailableLabels.map((lbl) => {
                      const count = contactsList.filter(c => c.tags.includes(lbl)).length;
                      return (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() => {
                            setSelectedLabel(lbl);
                            setIsLabelsOpen(false);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                            selectedLabel === lbl ? "bg-emerald-50 text-emerald-900 font-bold" : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold">
                              {lbl}
                            </span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {count} contact{count === 1 ? "" : "s"}
                          </span>
                        </button>
                      );
                    })}

                    {isLabelActive && (
                      <div className="border-t border-slate-100 pt-1.5 mt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLabel("all");
                            setIsLabelsOpen(false);
                          }}
                          className="w-full text-center py-1 text-[11px] font-bold text-rose-600 hover:text-rose-700"
                        >
                          Clear Label Filter
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Active Filter Chips Bar (if any filter is selected) */}
        {(statusFilter !== "all" || selectedLabel !== "all" || searchTerm.trim()) && (
          <div className="px-3 sm:px-4 py-2 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400 text-[11px] font-medium">Active filters:</span>
            {searchTerm.trim() && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[11px] font-medium">
                Search: &quot;{searchTerm}&quot;
                <button type="button" onClick={() => setSearchTerm("")} className="hover:text-rose-600 ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {statusFilter !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                Status: {statusFilter}
                <button type="button" onClick={() => setStatusFilter("all")} className="hover:text-rose-600 ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedLabel !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                Tag: {selectedLabel}
                <button type="button" onClick={() => setSelectedLabel("all")} className="hover:text-rose-600 ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[11px] font-bold text-emerald-700 hover:underline ml-auto"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Empty State when filters produce no match */}
        {filteredContacts.length === 0 && (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No contacts found</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              No contacts match your current search, status, or label filters.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-bold transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Mobile View: Clean, Spacious Contact Cards (sm:hidden) */}
        {filteredContacts.length > 0 && (
          <div className="sm:hidden divide-y divide-slate-100">
            {filteredContacts.map((contact) => (
              <div key={contact.id} className="p-4 space-y-3 hover:bg-slate-50/60 transition-colors">
                {/* Top Row: Avatar + Name + Status + Quick Actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <img src={contact.avatar} alt={contact.name} className="w-10 h-10 rounded-full shrink-0 shadow-2xs" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-tight">{contact.name}</h3>
                      <span
                        className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full mt-1 ${
                          contact.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {contact.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <a
                      href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors"
                      title="Send WhatsApp Message"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </a>
                    <button
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                      title="More Options"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Middle Section: Clean info chips */}
                <div className="bg-slate-50 rounded-xl p-2.5 space-y-1.5 text-xs text-slate-600 border border-slate-100">
                  <div className="flex items-center gap-2 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{contact.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{contact.phone}</span>
                  </div>
                </div>

                {/* Bottom Row: Tags + Last Active */}
                <div className="flex items-center justify-between pt-0.5">
                  <div className="flex flex-wrap gap-1">
                    {contact.tags.map((tag) => (
                      <span
                        key={tag}
                        onClick={() => setSelectedLabel(tag)}
                        className={`px-2 py-0.5 text-[10px] font-medium rounded-lg border cursor-pointer transition-colors ${
                          selectedLabel === tag
                            ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold"
                            : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 ml-2">{contact.lastActive}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Desktop & Tablet View: Full Data Table (hidden sm:block) */}
        {filteredContacts.length > 0 && (
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider font-semibold text-slate-500">
                  <th className="p-4 pl-6 font-medium">Contact</th>
                  <th className="p-4 font-medium">Contact Info</th>
                  <th className="p-4 font-medium">Tags</th>
                  <th className="p-4 font-medium">Last Active</th>
                  <th className="p-4 pr-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <img src={contact.avatar} alt={contact.name} className="w-10 h-10 rounded-full shadow-2xs" />
                        <div>
                          <p className="font-semibold text-slate-900">{contact.name}</p>
                          <span className={`inline-flex items-center gap-1 mt-0.5 text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            contact.status === 'Active' 
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}>
                            {contact.status}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 text-sm">
                        <span className="flex items-center gap-2 text-slate-600 text-xs">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {contact.email}
                        </span>
                        <span className="flex items-center gap-2 text-slate-600 text-xs">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {contact.phone}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {contact.tags.map(tag => (
                          <span 
                            key={tag} 
                            onClick={() => setSelectedLabel(tag)}
                            className={`px-2 py-1 text-xs font-medium rounded-lg border cursor-pointer transition-colors ${
                              selectedLabel === tag
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold"
                                : "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200"
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-slate-500">{contact.lastActive}</span>
                    </td>
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a
                          href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors tooltip-trigger" 
                          title="Send Message"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </a>
                        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors" title="More Options">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Pagination Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 bg-slate-50/50">
          <p className="text-center sm:text-left">
            Showing <span className="font-semibold text-slate-900">{filteredContacts.length}</span> of <span className="font-semibold text-slate-900">{contactsList.length}</span> contacts
          </p>
          <div className="flex gap-2">
            <button className="px-3.5 py-1.5 border border-slate-200 rounded-xl text-slate-400 text-xs font-semibold cursor-not-allowed">
              Previous
            </button>
            <button className="px-3.5 py-1.5 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-2xs transition-colors">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add Contact Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Add New Contact</h2>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateContact} className="flex-1 overflow-y-auto p-6 space-y-5">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">First Name</label>
                  <input 
                    type="text" 
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    placeholder="e.g. John" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Last Name</label>
                  <input 
                    type="text" 
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                    placeholder="e.g. Doe" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Phone Number <span className="text-rose-500">*</span></label>
                <div className="flex relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium text-sm">+</span>
                  <input 
                    type="tel" 
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="15551234567" 
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Required for WhatsApp automation (with country code).</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" 
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="e.g. john@example.com" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">Tags / Labels</label>
                <input 
                  type="text" 
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="e.g. VIP, Customer, Lead (comma separated)" 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
                <div className="flex gap-2 mt-2">
                  <span 
                    onClick={() => setNewTags(prev => prev ? `${prev}, VIP` : "VIP")}
                    className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors"
                  >
                    + VIP
                  </span>
                  <span 
                    onClick={() => setNewTags(prev => prev ? `${prev}, Lead` : "Lead")}
                    className="px-2 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
                  >
                    + Lead
                  </span>
                  <span 
                    onClick={() => setNewTags(prev => prev ? `${prev}, Customer` : "Customer")}
                    className="px-2 py-1 bg-purple-50 text-purple-600 text-[10px] font-bold rounded-lg cursor-pointer hover:bg-purple-100 transition-colors"
                  >
                    + Customer
                  </span>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-medium text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium shadow-sm shadow-emerald-200 text-sm"
                >
                  Add Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
