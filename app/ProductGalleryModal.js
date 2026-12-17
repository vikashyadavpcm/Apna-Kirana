"use client";
import { useState, useEffect, useRef } from "react";
import { X, Plus, Minus } from "lucide-react";

export default function ProductGalleryModal({
  item,
  images,
  qty,
  onClose,
  onAdd,
  onRemove,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const thumbRefs = useRef([]);

  useEffect(() => {
    setActiveIdx(0);
    setPaused(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item || !images || images.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % images.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [item, images, paused]);

  useEffect(() => {
    const el = thumbRefs.current[activeIdx];
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeIdx]);

  if (!item) return null;

  const list = images && images.length > 0 ? images : [];
  const currentImg = list[activeIdx] || list[0] || "";

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null || list.length <= 1) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      if (diff < 0) {
        setActiveIdx((prev) => (prev + 1) % list.length);
      } else {
        setActiveIdx((prev) => (prev - 1 + list.length) % list.length);
      }
    }
    touchStartX.current = null;
  }

  return (
    <div className="fixed inset-0 z-[999] bg-white flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="min-w-0 pr-3">
          <h2 className="text-sm font-extrabold text-gray-900 truncate">
            {item.name}
          </h2>
          {item.category && (
            <p className="text-[11px] text-gray-500 truncate">{item.category}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center shrink-0 shadow-md active:scale-95 transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Area (Auto-slide + Swipe) */}
      <div
        className="flex-1 min-h-0 flex items-center justify-center px-6 py-4 relative select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => list.length > 1 && setPaused((p) => !p)}
      >
        {currentImg ? (
          <img
            key={currentImg + activeIdx}
            src={currentImg}
            alt={item.name}
            className="max-h-full max-w-full object-contain transition-opacity duration-300"
          />
        ) : (
          <div className="text-gray-400 text-sm font-semibold">कोई फोटो नहीं है</div>
        )}

        {list.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
            {activeIdx + 1} / {list.length} {paused ? "• Paused" : ""}
          </div>
        )}
      </div>

      {/* Thumbnail Strip */}
      {list.length > 1 && (
        <div className="border-t border-gray-100 px-4 py-3 flex gap-2.5 overflow-x-auto no-scrollbar">
          {list.map((src, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={idx}
                ref={(el) => { thumbRefs.current[idx] = el; }}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setPaused(true);
                }}
                className={`w-16 h-16 shrink-0 rounded-xl bg-white p-1 border-2 transition ${
                  active
                    ? "border-green-700 ring-1 ring-green-700 shadow-sm"
                    : "border-gray-200 opacity-80"
                }`}
              >
                <img
                  src={src}
                  alt={`${item.name} ${idx + 1}`}
                  className="w-full h-full object-contain rounded-lg"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Sticky Add to Cart Bar */}
      <div className="border-t border-gray-200 bg-white px-4 py-3.5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-gray-800">{item.unit}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-gray-900">
              ₹{item.selling_price}
            </span>
            {item.mrp > item.selling_price && (
              <span className="text-xs text-gray-400 line-through">
                ₹{item.mrp}
              </span>
            )}
          </div>
          <p className="text-[11px] text-gray-500 leading-tight">
            Inclusive of all taxes
          </p>
        </div>

        {qty === 0 ? (
          <button
            type="button"
            onClick={() => onAdd(item)}
            className="bg-green-700 hover:bg-green-800 active:scale-95 text-white font-bold text-sm px-7 py-3 rounded-xl shadow-sm transition"
          >
            Add to cart
          </button>
        ) : (
          <div className="flex items-center gap-3 bg-green-700 text-white px-4 py-2.5 rounded-xl shadow-sm">
            <button type="button" onClick={() => onRemove(item.id)} aria-label="Decrease">
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-extrabold text-sm min-w-[20px] text-center">{qty}</span>
            <button type="button" onClick={() => onAdd(item)} aria-label="Increase">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
