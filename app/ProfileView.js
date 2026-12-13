"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Package,
  HelpCircle,
  MapPin,
  FileText,
  Gift,
  Share2,
  Info,
  LogOut,
  ChevronRight,
  ChevronDown,
  User,
  Sun,
  Moon,
  Phone,
  MessageCircle,
  X,
  Check,
  Shield,
  ScrollText,
} from "lucide-react";

const CROP_VIEWPORT = 260;
const OUTPUT_SIZE = 300;

export default function ProfileView({
  onBack,
  userPhoto,
  onPhotoChange,
  userName,
  userPhone,
  onSaveUser,
  selectedLoc,
  onOpenLocation,
  onOpenParchi,
  theme = "light",
  onThemeChange,
}) {
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(userName || "");
  const [tempPhone, setTempPhone] = useState(userPhone || "");
  const [myOrders, setMyOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showOffers, setShowOffers] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [aboutTab, setAboutTab] = useState(null);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);

  // Touch Cropper States
  const [cropSrc, setCropSrc] = useState(null);
  const [imgSize, setImgSize] = useState({ w: 1, h: 1 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const gestureRef = useRef({
    mode: null,
    startX: 0,
    startY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    startDist: 0,
    startZoom: 1,
  });
  const cropImgRef = useRef(null);

  useEffect(() => {
    setTempName(userName || "");
    setTempPhone(userPhone || "");
  }, [userName, userPhone]);

  useEffect(() => {
    if (showOrders && userPhone) {
      supabase
        .from("orders")
        .select("*")
        .eq("phone", userPhone)
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          if (data) setMyOrders(data);
        });
    }
  }, [showOrders, userPhone]);

  function getBaseScale(w, h) {
    return Math.max(CROP_VIEWPORT / w, CROP_VIEWPORT / h);
  }

  function clampOffset(nextX, nextY, nextZoom, w = imgSize.w, h = imgSize.h) {
    const base = getBaseScale(w, h);
    const dispW = w * base * nextZoom;
    const dispH = h * base * nextZoom;
    const maxX = Math.max(0, (dispW - CROP_VIEWPORT) / 2);
    const maxY = Math.max(0, (dispH - CROP_VIEWPORT) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nextX)),
      y: Math.min(maxY, Math.max(-maxY, nextY)),
    };
  }

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    setShowPhotoPicker(false);
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let targetW = img.naturalWidth || 1;
        let targetH = img.naturalHeight || 1;
        if (targetW > maxDim || targetH > maxDim) {
          const scale = maxDim / Math.max(targetW, targetH);
          targetW = Math.round(targetW * scale);
          targetH = Math.round(targetH * scale);
        }
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = targetW;
        tempCanvas.height = targetH;
        tempCanvas.getContext("2d").drawImage(img, 0, 0, targetW, targetH);

        setImgSize({ w: targetW, h: targetH });
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setCropSrc(tempCanvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function getTouchDist(t1, t2) {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  }

  function handleTouchStart(e) {
    if (e.touches.length === 1) {
      gestureRef.current = {
        ...gestureRef.current,
        mode: "drag",
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
      };
    } else if (e.touches.length === 2) {
      gestureRef.current = {
        ...gestureRef.current,
        mode: "pinch",
        startDist: getTouchDist(e.touches[0], e.touches[1]),
        startZoom: zoom,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
      };
    }
  }

  function handleTouchMove(e) {
    if (e.touches.length === 1 && gestureRef.current.mode === "drag") {
      const dx = e.touches[0].clientX - gestureRef.current.startX;
      const dy = e.touches[0].clientY - gestureRef.current.startY;
      setOffset(
        clampOffset(
          gestureRef.current.startOffsetX + dx,
          gestureRef.current.startOffsetY + dy,
          zoom
        )
      );
    } else if (e.touches.length === 2 && gestureRef.current.mode === "pinch") {
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      if (gestureRef.current.startDist > 0) {
        const nextZoom = Math.min(
          4,
          Math.max(
            1,
            gestureRef.current.startZoom * (dist / gestureRef.current.startDist)
          )
        );
        setZoom(nextZoom);
        setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
      }
    }
  }

  function handleTouchEnd(e) {
    if (e.touches.length === 1) {
      gestureRef.current = {
        ...gestureRef.current,
        mode: "drag",
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        startOffsetX: offset.x,
        startOffsetY: offset.y,
      };
    } else if (e.touches.length === 0) {
      gestureRef.current.mode = null;
    }
  }

  function handleMouseDown(e) {
    e.preventDefault();
    gestureRef.current = {
      ...gestureRef.current,
      mode: "drag",
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
    };
  }

  function handleMouseMove(e) {
    if (gestureRef.current.mode !== "drag") return;
    const dx = e.clientX - gestureRef.current.startX;
    const dy = e.clientY - gestureRef.current.startY;
    setOffset(
      clampOffset(
        gestureRef.current.startOffsetX + dx,
        gestureRef.current.startOffsetY + dy,
        zoom
      )
    );
  }

  function handleMouseUp() {
    gestureRef.current.mode = null;
  }

  function handleWheel(e) {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    const nextZoom = Math.min(4, Math.max(1, zoom + delta));
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  }

  function handleSaveCroppedPhoto() {
    const imgEl = cropImgRef.current;
    if (!imgEl) return;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");

    const base = getBaseScale(imgSize.w, imgSize.h);
    const dispW = imgSize.w * base * zoom;
    const dispH = imgSize.h * base * zoom;
    const ratio = OUTPUT_SIZE / CROP_VIEWPORT;

    const drawW = dispW * ratio;
    const drawH = dispH * ratio;
    const drawX = (OUTPUT_SIZE - drawW) / 2 + offset.x * ratio;
    const drawY = (OUTPUT_SIZE - drawH) / 2 + offset.y * ratio;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.drawImage(imgEl, drawX, drawY, drawW, drawH);

    onPhotoChange(canvas.toDataURL("image/jpeg", 0.9));
    setCropSrc(null);
  }

  function handleToggleTheme(nextTheme) {
    if (onThemeChange) {
      onThemeChange(nextTheme);
    } else {
      localStorage.setItem("zavik_theme", nextTheme);
      document.documentElement.setAttribute("data-theme", nextTheme);
    }
  }

  async function handleShareApp() {
    const shareData = {
      title: "Zavik — Groceries in minutes",
      text: "Order fresh groceries in 20 minutes from Zavik!",
      url: window.location.origin,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {}
    } else {
      navigator.clipboard?.writeText(window.location.origin);
      alert("App link copied!");
    }
  }

  function handleLogout() {
    localStorage.removeItem("zavik_user");
    onSaveUser("", "");
    onPhotoChange("");
    onBack();
  }

  if (showAbout) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-900 pb-12 font-sans">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => {
              setShowAbout(false);
              setAboutTab(null);
            }}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-gray-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-bold text-gray-900">About Us</h1>
        </div>

        <div className="p-5 max-w-xl mx-auto space-y-4">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-2xl font-black text-teal-900">About Us</h2>
            <span className="text-xs font-semibold text-gray-500">v1.0.0</span>
          </div>

          <div className="text-sm text-gray-600 leading-relaxed space-y-3">
            <p>
              Zavik is your neighborhood&apos;s trusted instant grocery shopping
              platform. Our app is transforming the way customers shop for daily
              essentials — delivering fresh staples, atta, rice, pulses, cooking
              oils, dairy, snacks, and household items straight to your doorstep
              in just 20 minutes.
            </p>
            <p>
              Whether it&apos;s milk for your morning chai, spices for dinner,
              or a handwritten ration slip (parchi), Zavik brings quality
              products at fair kirana prices so you can save time for what
              matters most.
            </p>
            <p className="text-xs text-gray-500 pt-1">
              Zavik Grocery Wala operates locally in Alwar, Rajasthan with
              direct doorstep delivery from 7:00 AM to 10:00 PM daily.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 overflow-hidden mt-4">
            <button
              onClick={() =>
                setAboutTab(aboutTab === "privacy" ? null : "privacy")
              }
              className="w-full px-4 py-3.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-gray-800">
                <Shield className="w-4 h-4 text-teal-700" />
                Privacy Policy
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  aboutTab === "privacy" ? "rotate-180" : ""
                }`}
              />
            </button>
            {aboutTab === "privacy" && (
              <div className="px-4 py-3 bg-slate-50 text-xs text-gray-600 leading-relaxed space-y-2">
                <p>
                  We collect only your name, phone number, delivery address/GPS
                  location, and uploaded ration slips solely to fulfill and
                  deliver your orders accurately.
                </p>
                <p>
                  Your profile photo and preferences stay stored locally on your
                  device, and your contact details are never sold or shared with
                  third-party marketers.
                </p>
              </div>
            )}

            <button
              onClick={() => setAboutTab(aboutTab === "terms" ? null : "terms")}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left"
            >
              <span className="flex items-center gap-2.5 text-sm font-semibold text-gray-800">
                <ScrollText className="w-4 h-4 text-teal-700" />
                Terms &amp; Conditions
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform ${
                  aboutTab === "terms" ? "rotate-180" : ""
                }`}
              />
            </button>
            {aboutTab === "terms" && (
              <div className="px-4 py-3 bg-slate-50 text-xs text-gray-600 leading-relaxed space-y-2">
                <p>
                  Orders above ₹199 qualify for free doorstep delivery; a flat
                  ₹20 delivery fee applies to orders below ₹199.
                </p>
                <p>
                  Estimated delivery time is 20–30 minutes depending on distance
                  and traffic. Cash on Delivery (COD) and UPI payments are
                  accepted upon verification.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const baseScale = getBaseScale(imgSize.w, imgSize.h);
  const previewW = imgSize.w * baseScale * zoom;
  const previewH = imgSize.h * baseScale * zoom;

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans">
      {/* Top Profile Banner */}
      <div className="bg-gradient-to-b from-teal-900 via-teal-800 to-teal-50/20 pt-4 pb-6 px-4 text-center relative">
        <button
          onClick={onBack}
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-gray-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative w-24 h-24 mx-auto mt-2">
          <button
            type="button"
            onClick={() => setShowPhotoPicker(true)}
            className="w-24 h-24 rounded-full bg-white shadow-md overflow-hidden flex items-center justify-center border-2 border-amber-300"
          >
            {userPhoto ? (
              <img
                src={userPhoto}
                alt="User"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 text-teal-800" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowPhotoPicker(true)}
            className="absolute bottom-0 right-0 bg-amber-400 text-teal-950 p-1.5 rounded-full shadow border border-white"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        <h1 className="text-xl font-black text-gray-900 mt-3">
          {userName || "Your account"}
        </h1>
        <p className="text-xs font-semibold text-gray-600">
          {userPhone || "Tap edit below to add your name & number"}
        </p>

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="mt-2 text-xs font-bold text-teal-800 underline"
          >
            Edit Profile
          </button>
        ) : (
          <div className="max-w-xs mx-auto mt-3 bg-white p-3 rounded-2xl shadow-sm space-y-2">
            <input
              type="text"
              placeholder="Your Name"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="w-full border p-2 rounded-lg text-xs"
            />
            <input
              type="tel"
              placeholder="10-digit Mobile Number"
              value={tempPhone}
              onChange={(e) => setTempPhone(e.target.value)}
              className="w-full border p-2 rounded-lg text-xs"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onSaveUser(tempName.trim(), tempPhone.trim());
                  setEditing(false);
                }}
                className="flex-1 bg-teal-900 text-white py-2 rounded-lg text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="px-4 max-w-xl mx-auto space-y-4">
        {/* Quick Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            onClick={() => setShowOrders(!showOrders)}
            className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-1.5"
          >
            <Package className="w-5 h-5 text-teal-800" />
            <span className="text-[11px] font-bold text-gray-800">
              Your orders
            </span>
          </button>

          <button
            onClick={() => setShowOffers(!showOffers)}
            className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-1.5"
          >
            <Gift className="w-5 h-5 text-amber-500" />
            <span className="text-[11px] font-bold text-gray-800">
              Zavik Offers
            </span>
          </button>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-1.5"
          >
            <HelpCircle className="w-5 h-5 text-teal-800" />
            <span className="text-[11px] font-bold text-gray-800">
              Need help?
            </span>
          </button>
        </div>

        {/* Orders Drawer */}
        {showOrders && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-gray-900">Recent Orders</h3>
              <button
                onClick={() => setShowOrders(false)}
                className="text-xs text-gray-400"
              >
                Close
              </button>
            </div>
            {!userPhone ? (
              <p className="text-xs text-gray-500">
                Save your mobile number in Edit Profile to view past orders.
              </p>
            ) : myOrders.length === 0 ? (
              <p className="text-xs text-gray-500">No orders found yet.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {myOrders.map((o) => (
                  <div
                    key={o.id}
                    className="p-2.5 rounded-xl bg-slate-50 border border-gray-100 text-xs flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold text-gray-900">
                        ₹{o.total_amount} • {o.status || "Pending"}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {new Date(o.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-900 font-semibold text-[10px]">
                      {o.status || "Placed"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Offers Drawer */}
        {showOffers && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-amber-950">
                Active Store Offers
              </h3>
              <button
                onClick={() => setShowOffers(false)}
                className="text-xs text-amber-700"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-amber-900">
              • Free doorstep delivery on all orders ₹199 and above!
            </p>
            <p className="text-xs text-amber-900">
              • Flat ₹20 delivery fee on orders under ₹199.
            </p>
          </div>
        )}

        {/* Need Help Center */}
        {showHelp && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-gray-900">
                Zavik Help Center
              </h3>
              <button
                onClick={() => setShowHelp(false)}
                className="text-xs text-gray-400"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Store Hours: 7:00 AM – 10:00 PM • Delivery within 20–30 mins
            </p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href="tel:8741883697"
                className="flex items-center justify-center gap-1.5 bg-teal-900 text-white py-2.5 rounded-xl text-xs font-bold"
              >
                <Phone className="w-3.5 h-3.5" /> Call Support
              </a>
              <a
                href="https://wa.me/918741883697?text=Hi%20Zavik%20Support%2C%20I%20need%20help%20with%20my%20order."
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Us
              </a>
            </div>
          </div>
        )}

        {/* Appearance Section */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {theme === "dark" ? (
              <Moon className="w-5 h-5 text-amber-400" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <div>
              <p className="text-sm font-bold text-gray-900">Appearance</p>
              <p className="text-[11px] text-gray-500">
                {theme === "dark" ? "Dark theme active" : "Light theme active"}
              </p>
            </div>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => handleToggleTheme("light")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                theme === "light"
                  ? "bg-white text-teal-900 shadow-sm"
                  : "text-gray-500"
              }`}
            >
              Light
            </button>
            <button
              onClick={() => handleToggleTheme("dark")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                theme === "dark"
                  ? "bg-teal-900 text-white shadow-sm"
                  : "text-gray-500"
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        {/* Account Preferences */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
          <button
            onClick={onOpenLocation}
            className="w-full px-4 py-3.5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3 text-left">
              <MapPin className="w-5 h-5 text-teal-800" />
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Saved Address
                </p>
                <p className="text-[11px] text-gray-500 line-clamp-1">
                  {typeof selectedLoc === "string" ? selectedLoc : selectedLoc?.label || "Set your delivery location"}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          <button
            onClick={onOpenParchi}
            className="w-full px-4 py-3.5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-teal-800" />
              <span className="text-sm font-semibold text-gray-800">
                Upload Ration Slip (Parchi)
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Other Information */}
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 px-1 mb-2">
            Other Information
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100 overflow-hidden">
            <button
              onClick={handleShareApp}
              className="w-full px-4 py-3.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Share2 className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-semibold text-gray-800">
                  Share the app
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            <button
              onClick={() => setShowAbout(true)}
              className="w-full px-4 py-3.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-semibold text-gray-800">
                  About us
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Log out */}
        <button
          onClick={handleLogout}
          className="w-full bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-gray-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5 text-red-500" />
            <span className="text-sm font-semibold text-red-600">Log out</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>

        {/* Bottom Branding */}
        <div className="text-center pt-4 pb-2 select-none">
          <p className="text-2xl font-black tracking-tight text-gray-300">
            zavik
          </p>
          <p className="text-[11px] font-semibold text-gray-400">v1.0.0</p>
        </div>
      </div>

      {/* Camera / Gallery Picker Sheet (Same reliable pattern as Parchi) */}
      {showPhotoPicker && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">
                Change Profile Photo
              </h3>
              <button
                onClick={() => setShowPhotoPicker(false)}
                className="text-gray-400 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border border-teal-700 bg-teal-50 text-teal-900 text-xs font-bold">
                <Camera className="w-4 h-4" /> Camera
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <label className="cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-800 text-xs font-bold">
                <ImageIcon className="w-4 h-4" /> Gallery
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Professional Touch-First Circular Photo Cropper Modal */}
      {cropSrc && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 select-none">
          <div className="flex items-center justify-between text-white pt-1">
            <button
              onClick={() => setCropSrc(null)}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-sm font-bold tracking-wide">Move and Scale</h3>
            <div className="w-10" />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <div
              style={{ width: CROP_VIEWPORT, height: CROP_VIEWPORT }}
              className="relative overflow-hidden rounded-full border-2 border-white shadow-2xl touch-none cursor-grab active:cursor-grabbing bg-black"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={handleWheel}
            >
              <img
                ref={cropImgRef}
                src={cropSrc}
                alt="Crop preview"
                draggable={false}
                style={{
                  width: previewW,
                  height: previewH,
                  maxWidth: "none",
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
                }}
              />
            </div>
            <p className="text-xs text-white/60 font-medium">
              Drag with 1 finger • Pinch with 2 fingers to zoom
            </p>
          </div>

          <div className="flex gap-3 pb-2 max-w-sm w-full mx-auto">
            <button
              onClick={() => setCropSrc(null)}
              className="flex-1 py-3 rounded-xl bg-white/15 text-white text-sm font-bold"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveCroppedPhoto}
              className="flex-1 py-3 rounded-xl bg-amber-400 text-teal-950 text-sm font-black flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Set Profile Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}