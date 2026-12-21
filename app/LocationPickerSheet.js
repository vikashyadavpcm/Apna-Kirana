"use client";

import React, { useMemo, useState } from "react";
import {
  X,
  Search,
  Crosshair,
  Plus,
  ChevronRight,
  Home,
  Briefcase,
  MapPin,
  Share2,
  Trash2,
  MessageCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";

const STORAGE_KEY = "zavik_saved_addresses";

export function loadSavedAddresses() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function upsertSavedAddress(entry) {
  if (typeof window === "undefined" || !entry || !entry.address) return [];
  const cleanAddr = String(entry.address).trim();
  if (!cleanAddr) return loadSavedAddresses();

  const existing = loadSavedAddresses();
  const key = cleanAddr.toLowerCase();
  const filtered = existing.filter(
    (item) => String(item.address || "").trim().toLowerCase() !== key
  );

  const newItem = {
    id: entry.id || "addr_" + Date.now(),
    label: entry.label || "Home",
    address: cleanAddr,
    phone: entry.phone || "",
    lat: entry.lat ?? null,
    lng: entry.lng ?? null,
    mapsUrl: entry.mapsUrl || "",
    lastUsedAt: Date.now(),
  };

  const next = [newItem, ...filtered].slice(0, 15);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function removeSavedAddress(id) {
  const next = loadSavedAddresses().filter((item) => item.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

function formatTimeAgo(ts) {
  if (!ts) return "";
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 2) return "Just now";
  if (diffMin < 60) return "Used " + diffMin + "m ago";
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return "Used " + diffHr + "h ago";
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return "Last ordered " + diffDays + "d ago";
  const diffMo = Math.floor(diffDays / 30);
  return "Last ordered " + diffMo + " month" + (diffMo > 1 ? "s" : "") + " ago";
}

function AddressIcon({ label }) {
  const l = String(label || "").toLowerCase();
  if (l === "work" || l === "office") {
    return (
      <div className="w-10 h-10 rounded-xl bg-[#EBF3FA] text-[#1D4ED8] flex items-center justify-center shrink-0">
        <Briefcase className="w-5 h-5" />
      </div>
    );
  }
  if (l === "other") {
    return (
      <div className="w-10 h-10 rounded-xl bg-[#FDF6DC] text-[#A16207] flex items-center justify-center shrink-0">
        <MapPin className="w-5 h-5" />
      </div>
    );
  }
  return (
    <div className="w-10 h-10 rounded-xl bg-[#EDF5F1] text-[#0B4D3C] flex items-center justify-center shrink-0">
      <Home className="w-5 h-5" />
    </div>
  );
}

export default function LocationPickerSheet({
  open,
  activeLocation,
  hasGpsCoords,
  detecting,
  quickLocations,
  savedAddresses,
  onClose,
  onEnableGPS,
  onSelectAddress,
  onSaveNewAddress,
  onDeleteAddress,
}) {
  const [query, setQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState("Home");
  const [addressText, setAddressText] = useState("");
  const [phoneText, setPhoneText] = useState("");

  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return savedAddresses || [];
    return (savedAddresses || []).filter(
      (a) =>
        String(a.address || "").toLowerCase().includes(q) ||
        String(a.label || "").toLowerCase().includes(q) ||
        String(a.phone || "").toLowerCase().includes(q)
    );
  }, [savedAddresses, query]);

  const filteredQuick = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickLocations || [];
    return (quickLocations || []).filter((loc) => loc.toLowerCase().includes(q));
  }, [quickLocations, query]);

  if (!open) return null;

  const handleSaveForm = (e) => {
    e.preventDefault();
    if (!addressText.trim()) return;
    onSaveNewAddress({
      label,
      address: addressText.trim(),
      phone: phoneText.trim(),
    });
    setAddressText("");
    setPhoneText("");
    setLabel("Home");
    setShowAddForm(false);
  };

  const handleRequestWhatsApp = () => {
    const msg = encodeURIComponent(
      "Hi! Please share your delivery address / live location pin for my Zavik order."
    );
    window.open("https://wa.me/?text=" + msg, "_blank", "noopener,noreferrer");
  };

  const handleShareAddress = (item) => {
    const text =
      item.label +
      ": " +
      item.address +
      (item.phone ? " (Phone: " + item.phone + ")" : "") +
      (item.mapsUrl ? " " + item.mapsUrl : "");
    if (navigator.share) {
      navigator.share({ title: "Delivery Address", text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  return (
    <div
      className="fixed inset-0 z-[55] bg-black/50 flex flex-col justify-end md:items-center md:justify-center"
      onClick={onClose}
    >
      {/* Floating X Close Button */}
      <div className="flex justify-center mb-3 md:hidden">
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-[#1E293B] text-white flex items-center justify-center shadow-lg"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Bottom Sheet */}
      <div
        className="w-full md:max-w-lg bg-[#F5F7F6] rounded-t-3xl md:rounded-3xl max-h-[82vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Soft warning banner when GPS not enabled */}
        {!hasGpsCoords && (
          <div className="bg-[#FCE8EC] px-4 py-3 flex items-center justify-between gap-3 border-b border-[#F5CBD3]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none" aria-hidden="true">
                  <path
                    d="M24 8C17.1 8 11.5 13.6 11.5 20.5C11.5 29.7 24 41 24 41C24 41 36.5 29.7 36.5 20.5C36.5 13.6 30.9 8 24 8Z"
                    stroke="#1E293B"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  <circle cx="24" cy="20" r="4.8" stroke="#1E293B" strokeWidth="2.8" />
                  <line x1="10" y1="38" x2="38" y2="10" stroke="#DC2626" strokeWidth="3.8" strokeLinecap="round" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-black text-[#0F172A] leading-tight">
                  Device location not enabled
                </p>
                <p className="text-[11px] font-medium text-[#64748B] truncate">
                  Enable for a better delivery experience
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onEnableGPS}
              disabled={detecting}
              className="px-3.5 py-1.5 rounded-lg bg-[#0C831F] text-white text-[12px] font-extrabold shrink-0 hover:bg-[#096918] disabled:opacity-60 flex items-center gap-1"
            >
              {detecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Enable"}
            </button>
          </div>
        )}

        {/* Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between bg-[#F5F7F6]">
          <div className="flex items-center gap-2">
            {showAddForm && (
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="p-1 rounded-lg hover:bg-white"
                aria-label="Back"
              >
                <ArrowLeft className="w-5 h-5 text-[#0F172A]" />
              </button>
            )}
            <h2 className="text-[18px] font-black text-[#0F172A]">
              {showAddForm ? "Add new address" : "Select delivery location"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="hidden md:flex w-8 h-8 rounded-full bg-white border border-[#E2EAE6] items-center justify-center"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-[#475569]" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
          {showAddForm ? (
            <form onSubmit={handleSaveForm} className="bg-white rounded-2xl p-4 border border-[#E2EAE6] space-y-3.5">
              <div>
                <p className="text-[11px] font-extrabold text-[#64748B] uppercase mb-2">Save as</p>
                <div className="flex gap-2">
                  {["Home", "Work", "Other"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setLabel(opt)}
                      className={
                        "px-4 py-1.5 rounded-full text-xs font-extrabold border transition " +
                        (label === opt
                          ? "bg-[#0B4D3C] text-white border-[#0B4D3C]"
                          : "bg-white text-[#475569] border-[#E2EAE6]")
                      }
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#64748B] uppercase mb-1">
                  Complete address *
                </label>
                <textarea
                  rows={3}
                  required
                  value={addressText}
                  onChange={(e) => setAddressText(e.target.value)}
                  placeholder="House no., street, landmark, colony, Alwar"
                  className="w-full rounded-xl border border-[#DCE8E2] bg-[#F8FAF9] px-3 py-2.5 text-[13px] font-medium focus:outline-none focus:border-[#0B4D3C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-[#64748B] uppercase mb-1">
                  Phone number (optional)
                </label>
                <input
                  type="tel"
                  value={phoneText}
                  onChange={(e) => setPhoneText(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-[#DCE8E2] bg-[#F8FAF9] px-3 py-2.5 text-[13px] font-medium focus:outline-none focus:border-[#0B4D3C]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0C831F] text-white text-[14px] font-black hover:bg-[#096918] transition"
              >
                Save & use this address
              </button>
            </form>
          ) : (
            <>
              {/* Search Box */}
              <div className="flex items-center gap-2.5 bg-white border border-[#E2EAE6] rounded-2xl px-3.5 h-12 shadow-sm">
                <Search className="w-4 h-4 text-[#0B4D3C] shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for area, street name..."
                  className="flex-1 bg-transparent text-[13.5px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery("")} aria-label="Clear">
                    <X className="w-4 h-4 text-[#64748B]" />
                  </button>
                )}
              </div>

              {/* Action Options Card */}
              <div className="bg-white rounded-2xl border border-[#E2EAE6] divide-y divide-[#EFF3F1] overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={onEnableGPS}
                  disabled={detecting}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F5FAF7] transition"
                >
                  <div className="flex items-center gap-3">
                    <Crosshair className="w-5 h-5 text-[#0C831F]" />
                    <span className="text-[14px] font-extrabold text-[#0C831F]">
                      {detecting ? "Detecting current location..." : "Use current location"}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (query.trim()) setAddressText(query.trim());
                    setShowAddForm(true);
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F5FAF7] transition"
                >
                  <div className="flex items-center gap-3">
                    <Plus className="w-5 h-5 text-[#0C831F]" />
                    <span className="text-[14px] font-extrabold text-[#0C831F]">
                      Add new address
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                </button>

                <button
                  type="button"
                  onClick={handleRequestWhatsApp}
                  className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#F5FAF7] transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-md bg-[#25D366] text-white flex items-center justify-center">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <span className="text-[13.5px] font-bold text-[#0F172A]">
                      Request address from someone else
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                </button>
              </div>

              {/* Typed Quick Save Option */}
              {query.trim().length >= 3 && (
                <button
                  type="button"
                  onClick={() =>
                    onSaveNewAddress({
                      label: "Other",
                      address: query.trim(),
                      phone: "",
                    })
                  }
                  className="w-full bg-[#EDF5F1] border border-[#CBE0D6] rounded-2xl px-4 py-3 text-left flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-[#0B4D3C] uppercase">
                      Use typed address
                    </p>
                    <p className="text-[13px] font-bold text-[#0F172A] truncate">{query.trim()}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#0B4D3C] shrink-0" />
                </button>
              )}

              {/* Saved Addresses List */}
              {filteredSaved.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-[12.5px] font-bold text-[#64748B] px-1">
                    Your saved addresses
                  </p>
                  {filteredSaved.map((item) => {
                    const isActive =
                      String(activeLocation || "").trim().toLowerCase() ===
                      String(item.address || "").trim().toLowerCase();
                    return (
                      <div
                        key={item.id}
                        className={
                          "bg-white rounded-2xl p-3.5 border shadow-sm transition " +
                          (isActive ? "border-[#0C831F] ring-1 ring-[#0C831F]/20" : "border-[#E2EAE6]")
                        }
                      >
                        <button
                          type="button"
                          onClick={() => onSelectAddress(item)}
                          className="w-full flex items-start gap-3 text-left"
                        >
                          <AddressIcon label={item.label} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[14.5px] font-black text-[#0F172A]">
                                {item.label}
                              </p>
                              <MapPin
                                className={
                                  "w-4 h-4 shrink-0 " +
                                  (isActive ? "text-[#0C831F]" : "text-[#94A3B8]")
                                }
                              />
                            </div>
                            <p className="text-[12.5px] font-medium text-[#475569] leading-snug mt-0.5">
                              {item.address}
                            </p>
                            {item.phone && (
                              <p className="text-[12px] font-bold text-[#334155] mt-1">
                                Phone number: {item.phone}
                              </p>
                            )}
                          </div>
                        </button>

                        <div className="mt-2.5 pt-2 border-t border-[#F1F5F3] flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleShareAddress(item)}
                              className="w-7 h-7 rounded-full border border-[#E2EAE6] text-[#0C831F] flex items-center justify-center hover:bg-[#F3FAF4]"
                              aria-label="Share address"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteAddress(item.id)}
                              className="w-7 h-7 rounded-full border border-[#E2EAE6] text-[#DC2626] flex items-center justify-center hover:bg-[#FEF2F2]"
                              aria-label="Delete address"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-[10.5px] font-medium text-[#94A3B8]">
                            {formatTimeAgo(item.lastUsedAt)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Popular Alwar Areas */}
              {filteredQuick.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11.5px] font-bold text-[#64748B] px-1 uppercase">
                    Popular Areas in Alwar
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {filteredQuick.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          onSaveNewAddress({
                            label: "Home",
                            address: loc,
                            phone: "",
                          })
                        }
                        className="px-3 py-1.5 rounded-full bg-white border border-[#E2EAE6] text-[12px] font-semibold text-[#334155] hover:border-[#0B4D3C] hover:text-[#0B4D3C] flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" /> {loc}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
