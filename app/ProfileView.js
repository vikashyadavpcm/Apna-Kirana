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
        onPhotoChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleShareApp() {
    const shareData = {
      title: "Zavik — मिनटों में राशन, घर आंगन",
      text: "Zavik से 20 मिनट में घर बैठे राशन मंगवाएं!",
      url: window.location.origin,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {}
    } else {
      navigator.clipboard?.writeText(window.location.origin);
      alert("ऐप का लिंक कॉपी हो गया है!");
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
            <strong>Zavik</strong> (मिनटों में राशन, घर आंगन) अलवर का अपना तेज़ ऑनलाइन किराना और
            ग्रॉसरी डिलीवरी प्लेटफॉर्म है। हमारा मकसद है कि आपको घर की रोज़मर्रा की ज़रूरत का
            सामान—जैसे आटा, चावल, दालें, सरसों तेल, घी, मसाले, दूध-दही, बिस्कुट, स्नैक्स और
            सफाई का सामान—बाज़ार से सस्ते रेट पर सीधे 20 से 30 मिनट में आपके घर आंगन तक मिले।
          </p>

          <p className="text-sm text-gray-600 leading-relaxed">
            चाहे आप ऐप से सामान चुनें या अपनी हाथ से लिखी राशन की पर्ची (Slip) की फोटो भेजें,
            Zavik आपकी हर छोटी-बड़ी ज़रूरत को आसान, तेज़ और भरोसेमंद बनाता है।
          </p>

          <p className="text-sm text-gray-600 leading-relaxed">
            Zavik का संचालन और प्रबंधन स्थानीय <strong>Zavik Grocery Store (Alwar)</strong> द्वारा
            किया जाता है।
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
                  • Zavik केवल आपका नाम, मोबाइल नंबर, डिलीवरी पता, GPS लोकेशन और अपलोड की गई
                  राशन की पर्ची का उपयोग आपके ऑर्डर की डिलीवरी के लिए करता है।
                </p>
                <p>
                  • आपकी प्रोफाइल फोटो और पसंदीदा थीम आपके फोन में ही सुरक्षित रहती है। हम आपका
                  कोई भी डेटा किसी तीसरे पक्ष को नहीं बेचते।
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
                  • डिलीवरी सेवा अभी अलवर लोकल क्षेत्र में सुबह 7:00 बजे से रात 10:00 बजे तक उपलब्ध
                  है। ₹199 से ऊपर के ऑर्डर पर डिलीवरी FREE है (₹199 से कम पर ₹20 शुल्क)।
                </p>
                <p>
                  • पेमेंट Cash on Delivery (COD) या UPI द्वारा किया जा सकता है। गलत या खराब सामान
                  मिलने पर डिलीवरी के 2 घंटे के अंदर बदलाव किया जा सकता है।
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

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
          {userPhone || "नाम और नंबर जोड़ने के लिए नीचे एडिट करें"}
        </p>

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="mt-2 text-xs font-bold text-teal-800 underline"
          >
            प्रोफाइल एडिट करें
          </button>
        ) : (
          <div className="max-w-xs mx-auto mt-3 bg-white p-3 rounded-2xl shadow-sm space-y-2">
            <input
              type="text"
              placeholder="आपका नाम"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="w-full border p-2 rounded-lg text-xs"
            />
            <input
              type="tel"
              placeholder="10 अंकों का मोबाइल नंबर"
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
              सेव करें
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
            onClick={() => alert("₹199 से ऊपर के हर ऑर्डर पर FREE डिलीवरी मिलती है!")}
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
            <h3 className="text-xs font-extrabold text-teal-900">आपके पिछले ऑर्डर</h3>
            {!userPhone ? (
              <p className="text-xs text-gray-500">
                ऑर्डर देखने के लिए ऊपर "प्रोफाइल एडिट करें" में अपना 10 अंकों का नंबर सेव करें।
              </p>
            ) : myOrders.length === 0 ? (
              <p className="text-xs text-gray-500">इस नंबर से अभी कोई ऑर्डर नहीं मिला।</p>
            ) : (
              myOrders.map((o) => (
                <div key={o.id} className="text-xs border-t pt-2 flex justify-between">
                  <span>
                    ऑर्डर #{o.id} • {o.status || "Pending"}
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
            <h3 className="font-extrabold text-teal-900">Zavik सहायता केंद्र (Help)</h3>
            <p>• <strong>डिलीवरी समय:</strong> सुबह 7:00 से रात 10:00 बजे तक (20–30 मिनट)</p>
            <p>• <strong>पेमेंट:</strong> Cash on Delivery और UPI दोनों उपलब्ध</p>
            <p>• <strong>समान बदलना:</strong> गलत या खराब सामान होने पर 2 घंटे में बदलाव</p>
            <a
              href="tel:8741883697"
              className="inline-block mt-1 bg-teal-800 text-white px-3 py-1.5 rounded-lg font-bold"
            >
              📞 स्टोर पर कॉल करें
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
              Upload Ration Slip (पर्ची)
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={() => alert("जल्द ही Wishlist सुविधा आ रही है!")}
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
            onClick={() => alert("Zavik पर सामान बेचने के लिए स्टोर से संपर्क करें: 8741883697")}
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
            onClick={() => alert("ऑर्डर अपडेट्स और ऑफर्स के नोटिफिकेशन चालू हैं।")}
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

        {/* Blinkit-Style Bottom Zavik Branding */}
        <div className="pt-4 pb-2 text-center select-none">
          <p className="text-3xl font-black tracking-tight text-gray-400/70">zavik</p>
          <p className="text-xs font-bold text-gray-400">v1.0.0</p>
        </div>
      </div>
    </div>
  );
}