"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Camera,
  Package,
  Wallet,
  HelpCircle,
  MapPin,
  Heart,
  FileText,
  CreditCard,
  Gift,
  Share2,
  Info,
  LogOut,
  ChevronRight,
  User,
  Sun,
  Moon,
  Store,
  Lock,
  Bell,
} from "lucide-react";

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
}) {
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(userName || "");
  const [tempPhone, setTempPhone] = useState(userPhone || "");
  const [myOrders, setMyOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [aboutSection, setAboutSection] = useState(null);
  const [theme, setTheme] = useState("light");

  // Photo Cropper States
  const [cropSrc, setCropSrc] = useState(null);
  const [cropDims, setCropDims] = useState({ w: 1, h: 1 });
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("zavik_theme") || "light";
    setTheme(saved);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("zavik_theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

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

  function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const img = new window.Image();
        img.onload = () => {
          setCropDims({ w: img.naturalWidth, h: img.naturalHeight });
          setCropSrc(reader.result);
          setZoom(1);
          setOffsetX(0);
          setOffsetY(0);
        };
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function saveCroppedPhoto() {
    if (!cropSrc) return;
    const PREVIEW_SIZE = 220;
    const EXPORT_SIZE = 300;
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = EXPORT_SIZE;
      canvas.height = EXPORT_SIZE;
      const ctx = canvas.getContext("2d");

      const baseScale = PREVIEW_SIZE / Math.min(img.naturalWidth, img.naturalHeight);
      const dispW = img.naturalWidth * baseScale * zoom;
      const dispH = img.naturalHeight * baseScale * zoom;
      const ratio = EXPORT_SIZE / PREVIEW_SIZE;

      const drawW = dispW * ratio;
      const drawH = dispH * ratio;
      const drawX = (EXPORT_SIZE - drawW) / 2 + offsetX * ratio;
      const drawY = (EXPORT_SIZE - drawH) / 2 + offsetY * ratio;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      onPhotoChange(canvas.toDataURL("image/jpeg", 0.88));
      setCropSrc(null);
    };
    img.src = cropSrc;
  }

  async function handleShareApp() {
    const shareData = {
      title: "Zavik — Groceries in Minutes",
      text: "Order fresh groceries and daily essentials in 20 minutes on Zavik!",
      url: window.location.origin,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {}
    } else {
      navigator.clipboard?.writeText(window.location.origin);
      alert("App link copied to clipboard!");
    }
  }

  if (showAbout) {
    return (
      <div className="min-h-screen bg-slate-50 pb-12 font-sans">
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
          <button
            onClick={() => {
              setShowAbout(false);
              setAboutSection(null);
            }}
            className="w-9 h-9 rounded-full bg-slate-50 border border-gray-200 flex items-center justify-center text-gray-800"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="text-base font-extrabold text-gray-900">About Us</h1>
        </div>

        <div className="max-w-lg mx-auto bg-white mt-2 p-5 space-y-4 border-y border-gray-100">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-2xl font-extrabold text-gray-900">About Us</h2>
            <span className="text-sm font-semibold text-gray-500">v1.0.0</span>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            <strong>Zavik</strong> is Alwar&apos;s fast and reliable online grocery shopping
            platform, built to bring everyday essentials right to your doorstep in minutes. From
            atta, rice, dals, cooking oils, and spices to fresh dairy, snacks, beverages, and
            household care, you can order everything at fair local prices in just a few taps.
          </p>

          <p className="text-sm text-gray-600 leading-relaxed">
            Our superfast delivery service aims to save your time and fulfill your daily needs in a
            way that is simple and frictionless—whether you pick items from our catalog or simply
            upload a photo of your handwritten ration slip.
          </p>

          <p className="text-sm text-gray-600 leading-relaxed">
            &apos;Zavik&apos; is owned and operated locally by{" "}
            <strong>Zavik Grocery Store (Alwar)</strong>, committed to quality products, honest
            pricing, and quick neighborhood delivery.
          </p>
        </div>

        <div className="max-w-lg mx-auto bg-white mt-3 divide-y border-y border-gray-100">
          <div>
            <button
              onClick={() => setAboutSection(aboutSection === "privacy" ? null : "privacy")}
              className="w-full px-5 py-4 flex items-center justify-between text-left text-base font-semibold text-gray-800"
            >
              <span>Privacy Policy</span>
              <ChevronRight
                className={`w-4 h-4 text-gray-400 transition ${
                  aboutSection === "privacy" ? "rotate-90" : ""
                }`}
              />
            </button>
            {aboutSection === "privacy" && (
              <div className="px-5 pb-4 text-xs text-gray-600 space-y-2 leading-relaxed">
                <p>
                  • Zavik collects only the details needed to deliver your order, such as your name,
                  phone number, delivery address, optional GPS location pin, and uploaded ration
                  slips.
                </p>
                <p>
                  • Your profile photo and theme preferences are stored locally on your device. We
                  never sell or share your personal information with third-party marketers.
                </p>
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => setAboutSection(aboutSection === "terms" ? null : "terms")}
              className="w-full px-5 py-4 flex items-center justify-between text-left text-base font-semibold text-gray-800"
            >
              <span>Terms &amp; Conditions</span>
              <ChevronRight
                className={`w-4 h-4 text-gray-400 transition ${
                  aboutSection === "terms" ? "rotate-90" : ""
                }`}
              />
            </button>
            {aboutSection === "terms" && (
              <div className="px-5 pb-4 text-xs text-gray-600 space-y-2 leading-relaxed">
                <p>
                  • Delivery is currently available in local Alwar areas between 7:00 AM and 10:00
                  PM. Orders of ₹199 and above qualify for FREE delivery (₹20 delivery fee applies
                  below ₹199).
                </p>
                <p>
                  • Payments can be made via Cash on Delivery (COD) or UPI. In case of a damaged
                  or incorrect item, please contact support within 2 hours of delivery for a quick
                  replacement.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const previewBaseScale = 220 / Math.min(cropDims.w, cropDims.h);
  const previewW = cropDims.w * previewBaseScale * zoom;
  const previewH = cropDims.h * previewBaseScale * zoom;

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
          <div className="w-24 h-24 rounded-full bg-white shadow-md overflow-hidden flex items-center justify-center border-2 border-amber-300">
            {userPhoto ? (
              <img src={userPhoto} alt="User" className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-teal-800" />
            )}
          </div>
          <label className="cursor-pointer absolute bottom-0 right-0 bg-amber-400 text-teal-950 p-1.5 rounded-full shadow border border-white">
            <Camera className="w-4 h-4" />
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>

        <h1 className="text-xl font-black text-gray-900 mt-3">
          {userName || "Your account"}
        </h1>
        <p className="text-xs font-semibold text-gray-600">
          {userPhone || "Tap below to add your name & phone"}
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
              placeholder="Your full name"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="w-full border p-2 rounded-lg text-xs"
            />
            <input
              type="tel"
              placeholder="10-digit mobile number"
              value={tempPhone}
              onChange={(e) => setTempPhone(e.target.value)}
              className="w-full border p-2 rounded-lg text-xs"
            />
            <button
              onClick={() => {
                onSaveUser(tempName.trim(), tempPhone.trim());
                setEditing(false);
              }}
              className="w-full bg-teal-800 text-white py-1.5 rounded-lg text-xs font-bold"
            >
              Save
            </button>
          </div>
        )}
      </div>

      <div className="max-w-lg mx-auto px-4 space-y-4">
        {/* 3 Quick Action Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            onClick={() => {
              setShowOrders(!showOrders);
              setShowHelp(false);
            }}
            className="bg-white p-3 rounded-2xl shadow-xs border border-gray-100 flex flex-col items-center gap-1.5"
          >
            <Package className="w-6 h-6 text-teal-800" />
            <span className="text-xs font-bold text-gray-800">Your orders</span>
          </button>
          <button
            onClick={() => alert("Enjoy FREE delivery on all orders of ₹199 and above!")}
            className="bg-white p-3 rounded-2xl shadow-xs border border-gray-100 flex flex-col items-center gap-1.5"
          >
            <Wallet className="w-6 h-6 text-amber-500" />
            <span className="text-xs font-bold text-gray-800">Zavik Offers</span>
          </button>
          <button
            onClick={() => {
              setShowHelp(!showHelp);
              setShowOrders(false);
            }}
            className="bg-white p-3 rounded-2xl shadow-xs border border-gray-100 flex flex-col items-center gap-1.5"
          >
            <HelpCircle className="w-6 h-6 text-teal-800" />
            <span className="text-xs font-bold text-gray-800">Need help?</span>
          </button>
        </div>

        {/* My Orders Expandable */}
        {showOrders && (
          <div className="bg-white rounded-2xl p-4 border border-teal-200 space-y-2">
            <h3 className="text-xs font-extrabold text-teal-900">Your Past Orders</h3>
            {!userPhone ? (
              <p className="text-xs text-gray-500">
                Save your 10-digit phone number in &quot;Edit Profile&quot; above to view orders.
              </p>
            ) : myOrders.length === 0 ? (
              <p className="text-xs text-gray-500">No orders found for this number yet.</p>
            ) : (
              myOrders.map((o) => (
                <div key={o.id} className="text-xs border-t pt-2 flex justify-between">
                  <span>
                    Order #{o.id} • {o.status || "Pending"}
                  </span>
                  <span className="font-bold">₹{o.total_amount}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* In-App Help Center */}
        {showHelp && (
          <div className="bg-white rounded-2xl p-4 border border-teal-200 space-y-2 text-xs text-gray-700">
            <h3 className="font-extrabold text-teal-900">Zavik Help Center</h3>
            <p>• <strong>Delivery Hours:</strong> 7:00 AM to 10:00 PM (20–30 minutes)</p>
            <p>• <strong>Payments:</strong> Cash on Delivery (COD) and UPI available</p>
            <p>• <strong>Replacements:</strong> Wrong or damaged items replaced within 2 hours</p>
            <a
              href="tel:8741883697"
              className="inline-block mt-1 bg-teal-800 text-white px-3 py-1.5 rounded-lg font-bold"
            >
              📞 Call Store Support
            </a>
          </div>
        )}

        {/* Appearance Light / Dark Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full bg-white rounded-2xl border border-gray-100 px-4 py-3.5 flex items-center justify-between text-sm text-gray-800"
        >
          <span className="flex items-center gap-3 font-semibold">
            {theme === "dark" ? (
              <Moon className="w-4 h-4 text-amber-400" />
            ) : (
              <Sun className="w-4 h-4 text-teal-800" />
            )}
            Appearance
          </span>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 uppercase">
            {theme === "dark" ? "DARK 🌙" : "LIGHT ☀️"}
          </span>
        </button>

        {/* Your Information */}
        <div className="bg-white rounded-2xl border border-gray-100 divide-y overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-extrabold text-gray-500 bg-slate-50">
            Your information
          </p>
          <button
            onClick={onOpenLocation}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <MapPin className="w-4 h-4 text-teal-800" />
              Address book ({selectedLoc?.label || "Alwar"})
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => {
              onBack();
              onOpenParchi();
            }}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <FileText className="w-4 h-4 text-teal-800" />
              Upload Ration Slip
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => alert("Wishlist feature is coming soon!")}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Heart className="w-4 h-4 text-teal-800" />
              Your wishlist
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Payment and Coupons */}
        <div className="bg-white rounded-2xl border border-gray-100 divide-y overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-extrabold text-gray-500 bg-slate-50">
            Payment and coupons
          </p>
          <div className="px-4 py-3 flex items-center justify-between text-sm text-gray-800">
            <span className="flex items-center gap-3 font-semibold">
              <CreditCard className="w-4 h-4 text-teal-800" />
              Payment settings (COD / UPI)
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
          <div className="px-4 py-3 flex items-center justify-between text-sm text-gray-800">
            <span className="flex items-center gap-3 font-semibold">
              <Gift className="w-4 h-4 text-teal-800" />
              Your collected rewards
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        {/* Other Information */}
        <div className="bg-white rounded-2xl border border-gray-100 divide-y overflow-hidden">
          <p className="px-4 py-2.5 text-xs font-extrabold text-gray-500 bg-slate-50">
            Other Information
          </p>
          <button
            onClick={handleShareApp}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Share2 className="w-4 h-4 text-teal-800" />
              Share the app
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => setShowAbout(true)}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Info className="w-4 h-4 text-teal-800" />
              About us
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => alert("To sell on Zavik, contact our store team at 8741883697.")}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Store className="w-4 h-4 text-teal-800" />
              Sell on Zavik
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => {
              setShowAbout(true);
              setAboutSection("privacy");
            }}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Lock className="w-4 h-4 text-teal-800" />
              Account privacy
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => alert("Order status and offer notifications are enabled.")}
            className="w-full px-4 py-3 flex items-center justify-between text-sm text-gray-800 hover:bg-slate-50"
          >
            <span className="flex items-center gap-3 font-semibold">
              <Bell className="w-4 h-4 text-teal-800" />
              Notification preferences
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* Log out */}
        <button
          onClick={() => {
            localStorage.removeItem("zavik_user_photo");
            localStorage.removeItem("zavik_user_info");
            onPhotoChange(null);
            onSaveUser("", "");
            onBack();
          }}
          className="w-full bg-white rounded-2xl border border-gray-100 px-4 py-3.5 flex items-center justify-between text-sm font-bold text-red-600"
        >
          <span className="flex items-center gap-3">
            <LogOut className="w-4 h-4" /> Log out / Reset Profile
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>

        {/* Bottom Zavik Branding */}
        <div className="pt-4 pb-2 text-center select-none">
          <p className="text-3xl font-black tracking-tight text-gray-400/70">zavik</p>
          <p className="text-xs font-bold text-gray-400">v1.0.0</p>
        </div>
      </div>

      {/* Profile Photo Cropper Modal */}
      {cropSrc && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-sm text-gray-900">Crop Profile Photo</h2>
              <button
                onClick={() => setCropSrc(null)}
                className="text-xs font-bold text-gray-500"
              >
                Cancel ✕
              </button>
            </div>

            <div className="relative w-[220px] h-[220px] mx-auto bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src={cropSrc}
                alt="Crop preview"
                style={{
                  width: `${previewW}px`,
                  height: `${previewH}px`,
                  maxWidth: "none",
                  transform: `translate(${offsetX}px, ${offsetY}px)`,
                }}
              />
              <div className="pointer-events-none absolute inset-0 rounded-full border-4 border-amber-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>

            <div className="space-y-2.5 text-xs font-bold text-gray-700">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Zoom</span>
                  <span>{zoom.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-teal-800"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Left / Right</span>
                  <span>{offsetX}px</span>
                </div>
                <input
                  type="range"
                  min="-120"
                  max="120"
                  step="2"
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-teal-800"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Up / Down</span>
                  <span>{offsetY}px</span>
                </div>
                <input
                  type="range"
                  min="-120"
                  max="120"
                  step="2"
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-teal-800"
                />
              </div>
            </div>

            <button
              onClick={saveCroppedPhoto}
              className="w-full bg-teal-800 hover:bg-teal-900 text-white py-3 rounded-xl font-extrabold text-sm shadow"
            >
              Save Photo ✅
            </button>
          </div>
        </div>
      )}
    </div>
  );
}