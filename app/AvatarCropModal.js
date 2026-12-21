"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, RotateCw, ZoomIn, ZoomOut, Check } from "lucide-react";

const VIEW_SIZE = 260;
const EXPORT_SIZE = 320;

export default function AvatarCropModal({ src, onCancel, onSave }) {
  const [imgEl, setImgEl] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, ox: 0, oy: 0 });

  useEffect(() => {
    if (!src) {
      setImgEl(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
    };
    img.src = src;
  }, [src]);

  if (!src) return null;

  const naturalW = imgEl ? imgEl.naturalWidth : 1;
  const naturalH = imgEl ? imgEl.naturalHeight : 1;
  const isRotated = rotation % 180 !== 0;
  const effW = isRotated ? naturalH : naturalW;
  const effH = isRotated ? naturalW : naturalH;
  const baseScale = Math.max(VIEW_SIZE / effW, VIEW_SIZE / effH);
  const drawW = naturalW * baseScale * zoom;
  const drawH = naturalH * baseScale * zoom;

  const onPointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    if (e.currentTarget.setPointerCapture) {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxX = Math.max(0, (effW * baseScale * zoom - VIEW_SIZE) / 2);
    const maxY = Math.max(0, (effH * baseScale * zoom - VIEW_SIZE) / 2);
    setOffset({
      x: Math.max(-maxX, Math.min(maxX, dragRef.current.ox + dx)),
      y: Math.max(-maxY, Math.min(maxY, dragRef.current.oy + dy)),
    });
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const handleSave = () => {
    if (!imgEl) return;
    const canvas = document.createElement("canvas");
    canvas.width = EXPORT_SIZE;
    canvas.height = EXPORT_SIZE;
    const ctx = canvas.getContext("2d");
    const ratio = EXPORT_SIZE / VIEW_SIZE;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);

    ctx.save();
    ctx.translate(EXPORT_SIZE / 2 + offset.x * ratio, EXPORT_SIZE / 2 + offset.y * ratio);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(
      imgEl,
      (-drawW * ratio) / 2,
      (-drawH * ratio) / 2,
      drawW * ratio,
      drawH * ratio
    );
    ctx.restore();

    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    onSave(dataUrl);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/90 flex flex-col items-center justify-between p-5 text-white">
      {/* Top Bar */}
      <div className="w-full max-w-sm flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
          aria-label="Cancel crop"
        >
          <X className="w-5 h-5" />
        </button>
        <p className="text-[15px] font-black">Crop Profile Photo</p>
        <button
          type="button"
          onClick={() => {
            setRotation((r) => (r + 90) % 360);
            setOffset({ x: 0, y: 0 });
          }}
          className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
          aria-label="Rotate"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      {/* Circular Drag Area */}
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative overflow-hidden rounded-full border-4 border-[#F6D48A] shadow-2xl bg-[#111827] touch-none select-none cursor-grab active:cursor-grabbing"
          style={{ width: VIEW_SIZE, height: VIEW_SIZE }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {imgEl && (
            <img
              src={src}
              alt="Crop preview"
              draggable={false}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: drawW,
                height: drawH,
                maxWidth: "none",
                transform:
                  "translate(calc(-50% + " +
                  offset.x +
                  "px), calc(-50% + " +
                  offset.y +
                  "px)) rotate(" +
                  rotation +
                  "deg)",
              }}
            />
          )}
        </div>
        <p className="text-[12px] text-white/75 font-medium">
          Drag photo to adjust position
        </p>
      </div>

      {/* Zoom + Save Controls */}
      <div className="w-full max-w-sm space-y-4">
        <div className="flex items-center gap-3 bg-white/10 rounded-2xl px-4 py-3">
          <ZoomOut className="w-4 h-4 text-white/75 shrink-0" />
          <input
            type="range"
            min="1"
            max="3.5"
            step="0.05"
            value={zoom}
            onChange={(e) => {
              const nextZoom = Number(e.target.value);
              setZoom(nextZoom);
              if (nextZoom <= 1.01) setOffset({ x: 0, y: 0 });
            }}
            className="flex-1 accent-[#F6D48A]"
          />
          <ZoomIn className="w-4 h-4 text-white/75 shrink-0" />
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-3.5 rounded-2xl bg-[#0C831F] hover:bg-[#096918] text-white text-[15px] font-black flex items-center justify-center gap-2 transition"
        >
          <Check className="w-5 h-5" />
          <span>Set Profile Photo</span>
        </button>
      </div>
    </div>
  );
}
