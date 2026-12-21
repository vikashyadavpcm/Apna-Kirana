"use client";

import React from "react";
import { Loader2 } from "lucide-react";

export default function LocationPermissionModal({
  open,
  detecting,
  errorText,
  onEnable,
  onManual,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/45 flex items-center justify-center p-5">
      <div
        className="bg-white w-full max-w-[330px] rounded-3xl shadow-2xl overflow-hidden text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-8 pb-6 flex flex-col items-center">
          {/* Exact pin-with-red-slash icon */}
          <div className="w-20 h-20 flex items-center justify-center mb-4">
            <svg viewBox="0 0 96 96" className="w-20 h-20" fill="none" aria-hidden="true">
              <path
                d="M48 16C34.2 16 23 27.1 23 40.8C23 59.1 48 82 48 82C48 82 73 59.1 73 40.8C73 27.1 61.8 16 48 16Z"
                stroke="#1E293B"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="48" cy="40" r="10" stroke="#1E293B" strokeWidth="5" />
              <line
                x1="20"
                y1="76"
                x2="76"
                y2="20"
                stroke="#DC2626"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line
                x1="20"
                y1="76"
                x2="76"
                y2="20"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.35"
              />
            </svg>
          </div>

          <h2 className="text-[20px] font-black text-[#0F172A] leading-snug">
            Location permission not
            <br />
            enabled
          </h2>

          <p className="text-[13.5px] font-medium text-[#64748B] leading-relaxed mt-2.5 max-w-[250px]">
            Please enable location permission for a better delivery experience
          </p>

          {errorText && (
            <p className="mt-3 text-[11.5px] font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2 leading-snug">
              {errorText}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onEnable}
          disabled={detecting}
          className="w-full py-4 border-t border-[#E6EEEA] text-[15px] font-extrabold text-[#0C831F] hover:bg-[#F3FAF4] active:bg-[#E7F5E9] transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {detecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Detecting location...</span>
            </>
          ) : (
            <span>Enable device location</span>
          )}
        </button>

        <button
          type="button"
          onClick={onManual}
          className="w-full py-4 border-t border-[#E6EEEA] text-[15px] font-bold text-[#475569] hover:bg-[#F8FAFC] active:bg-[#F1F5F9] transition"
        >
          Select location manually
        </button>
      </div>
    </div>
  );
}
