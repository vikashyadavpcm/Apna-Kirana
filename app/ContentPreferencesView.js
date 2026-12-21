"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, EyeOff, Egg, Pill, PawPrint, X } from "lucide-react";

const STORAGE_KEY = "zavik_content_prefs";

const DEFAULT_PREFS = {
  hideSensitive: false,
  vegOnly: false,
  allowEgg: false,
  allowNonVegWellness: false,
  allowNonVegPet: false,
};

export function loadContentPrefs() {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function Toggle({ checked, onChange, ariaLabel }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={
        "w-12 h-7 rounded-full p-0.5 transition-colors flex items-center shrink-0 " +
        (checked ? "bg-[#0C831F] justify-end" : "bg-[#94A3B8] justify-start")
      }
    >
      <span className="w-6 h-6 rounded-full bg-white shadow-sm" />
    </button>
  );
}

function CheckboxRow({ Icon, label, checked, disabled, onChange }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={
        "w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition " +
        (disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-[#F5FAF7]")
      }
    >
      <div className="flex items-center gap-3 min-w-0">
        <Icon className="w-5 h-5 text-[#64748B] shrink-0" />
        <span className="text-[13.5px] font-semibold text-[#334155] leading-snug">
          {label}
        </span>
      </div>
      <span
        className={
          "w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition " +
          (checked && !disabled
            ? "bg-[#0C831F] border-[#0C831F] text-white"
            : "border-[#CBD5E1] bg-white")
        }
      >
        {checked && !disabled && (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none">
            <path d="M3 8.5L6.5 12L13 4.5" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </button>
  );
}

export default function ContentPreferencesView({ onBack }) {
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    setPrefs(loadContentPrefs());
  }, []);

  const update = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("zavik-prefs-updated"));
    } catch {}
  };

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-[#0F172A]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-[#E6EEEA] px-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#E6EEEA] flex items-center justify-center shadow-xs hover:bg-[#F5FAF7]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 text-[#0F172A]" />
        </button>
        <h1 className="text-[17px] font-black text-[#0F172A]">Content preferences</h1>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 space-y-4">
        <p className="text-[13px] font-medium text-[#64748B] text-center leading-relaxed px-2">
          Choose your preferences so we can customise what you see across the Zavik app
        </p>

        {/* Hide sensitive items card */}
        <div className="bg-white rounded-2xl border border-[#E6EEEA] overflow-hidden shadow-xs">
          <div className="px-4 py-4 flex items-center justify-between gap-3 border-b border-[#F1F5F3]">
            <div className="flex items-center gap-3">
              <EyeOff className="w-5 h-5 text-[#0C831F]" />
              <span className="text-[15px] font-black text-[#0F172A]">
                Hide sensitive items
              </span>
            </div>
            <Toggle
              checked={prefs.hideSensitive}
              onChange={(val) => update({ hideSensitive: val })}
              ariaLabel="Hide sensitive items"
            />
          </div>
          <div className="px-4 py-3.5 space-y-1.5">
            <p className="text-[13px] font-medium text-[#475569] leading-relaxed">
              Sexual wellness, nicotine products and other sensitive items will be hidden
            </p>
            <button
              type="button"
              onClick={() => setShowInfo(true)}
              className="text-[13px] font-extrabold text-[#0C831F] underline decoration-dotted underline-offset-4"
            >
              Know more
            </button>
          </div>
        </div>

        {/* Show only vegetarian items card */}
        <div className="bg-white rounded-2xl border border-[#E6EEEA] overflow-hidden shadow-xs divide-y divide-[#F1F5F3]">
          <div className="px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 rounded-sm border-2 border-[#0C831F] flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0C831F]" />
              </span>
              <span className="text-[15px] font-black text-[#0F172A]">
                Show only vegetarian items
              </span>
            </div>
            <Toggle
              checked={prefs.vegOnly}
              onChange={(val) =>
                update(
                  val
                    ? { vegOnly: true }
                    : { vegOnly: false, allowEgg: false, allowNonVegWellness: false, allowNonVegPet: false }
                )
              }
              ariaLabel="Show only vegetarian items"
            />
          </div>

          <CheckboxRow
            Icon={Egg}
            label="Allow egg based items"
            checked={prefs.allowEgg}
            disabled={!prefs.vegOnly}
            onChange={(val) => update({ allowEgg: val })}
          />
          <CheckboxRow
            Icon={Pill}
            label="Allow nutraceuticals and wellness items containing non-vegetarian ingredients"
            checked={prefs.allowNonVegWellness}
            disabled={!prefs.vegOnly}
            onChange={(val) => update({ allowNonVegWellness: val })}
          />
          <CheckboxRow
            Icon={PawPrint}
            label="Allow pet-related items containing non-vegetarian ingredients"
            checked={prefs.allowNonVegPet}
            disabled={!prefs.vegOnly}
            onChange={(val) => update({ allowNonVegPet: val })}
          />
        </div>

        <p className="text-[11.5px] text-[#64748B] text-center leading-relaxed px-4 pt-2">
          By continuing, you acknowledge that while Zavik strives for complete accuracy,
          some unintended items may still be displayed
        </p>
      </main>

      {showInfo && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
          onClick={() => setShowInfo(false)}
        >
          <div
            className="bg-white w-full max-w-xs rounded-2xl p-5 space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-black text-[#0F172A]">Sensitive Items Filter</h3>
              <button type="button" onClick={() => setShowInfo(false)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>
            <p className="text-[13px] text-[#475569] leading-relaxed">
              When turned on, Zavik hides adult wellness, paan/nicotine, and similar
              sensitive categories from your home screen and search results.
            </p>
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="w-full py-2.5 rounded-xl bg-[#0B4D3C] text-white text-xs font-black"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
