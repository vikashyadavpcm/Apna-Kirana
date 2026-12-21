"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  User,
  ShoppingBag,
  Wallet,
  MessageCircleQuestion,
  Sun,
  Moon,
  SlidersHorizontal,
  BookOpen,
  Utensils,
  Heart,
  ReceiptText,
  Gift,
  FileText,
  CreditCard,
  Ticket,
  HandHeart,
  Share2,
  Info,
  Store,
  Lock,
  Bell,
  Smartphone,
  LogOut,
  ChevronRight,
  Cake,
  ChevronDown,
  X,
  Camera,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import AvatarCropModal from "./AvatarCropModal";
import AboutLegalView from "./AboutLegalView";
import ContentPreferencesView from "./ContentPreferencesView";

function Row({ Icon, label, right, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F5FAF7] active:bg-[#EDF5F1] transition text-left"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <Icon className="w-[19px] h-[19px] text-[#334155] shrink-0" />
        <span className="text-[14px] font-semibold text-[#0F172A] truncate">{label}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {right}
        <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
      </div>
    </button>
  );
}

function SectionCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E6EEEA] overflow-hidden shadow-xs">
      {title && (
        <div className="px-4 pt-4 pb-2">
          <h3 className="text-[16px] font-black text-[#0F172A]">{title}</h3>
        </div>
      )}
      <div className="divide-y divide-[#F1F5F3]">{children}</div>
    </div>
  );
}

async function syncProfileToServer(payload) {
  const cleanPhone = String(payload.phone || "").replace(/\D/g, "").slice(-10);
  if (cleanPhone.length < 10) return;
  let savedAddresses = [];
  try {
    const raw = localStorage.getItem("zavik_saved_addresses");
    savedAddresses = raw ? JSON.parse(raw) : [];
  } catch {}
  try {
    await supabase.from("customer_profiles").upsert(
      {
        phone: cleanPhone,
        name: payload.name || "",
        birthday: payload.birthday || "",
        avatar_url: payload.avatar_url || "",
        appearance: payload.appearance || "LIGHT",
        saved_addresses: Array.isArray(savedAddresses) ? savedAddresses : [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: "phone" }
    );
  } catch {}
}

async function fetchProfileFromServer(phoneInput) {
  const cleanPhone = String(phoneInput || "").replace(/\D/g, "").slice(-10);
  if (cleanPhone.length < 10) return null;
  try {
    const { data, error } = await supabase
      .from("customer_profiles")
      .select("*")
      .eq("phone", cleanPhone)
      .maybeSingle();
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

export default function ProfileView({
  onBack,
  onOpenAddressBook,
  onOpenOrdersTab,
}) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [appearance, setAppearance] = useState("LIGHT");
  const [showAppearanceModal, setShowAppearanceModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginPhone, setLoginPhone] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [otpStep, setOtpStep] = useState("phone");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [showOrders, setShowOrders] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showContentPrefs, setShowContentPrefs] = useState(false);
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [infoModal, setInfoModal] = useState(null);
  const [avatar, setAvatar] = useState("");
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);
  const [cropSrc, setCropSrc] = useState("");
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    try {
      setPhone(localStorage.getItem("zavik_user_phone") || "");
      setName(localStorage.getItem("zavik_user_name") || "");
      setBirthday(localStorage.getItem("zavik_user_birthday") || "");
      const savedTheme = (localStorage.getItem("zavik_appearance") || "LIGHT").toUpperCase() === "DARK" ? "DARK" : "LIGHT";
      setAppearance(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme === "DARK" ? "dark" : "light");
      setAvatar(localStorage.getItem("zavik_user_avatar") || "");
    } catch {}
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 110);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const t = setTimeout(() => setOtpCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [otpCooldown]);

  const sendOtpCode = async () => {
    const cleanPhone = String(loginPhone || "").replace(/\D/g, "").slice(-10);
    if (cleanPhone.length < 10) {
      setOtpError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLoggingIn(true);
    setOtpError("");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: "+91" + cleanPhone,
      });
      if (error) {
        setOtpError(error.message || "Could not send OTP. Check Supabase Phone Auth settings.");
      } else {
        setOtpStep("otp");
        setOtpCooldown(30);
      }
    } catch (err) {
      setOtpError(err.message || "Could not send OTP.");
    } finally {
      setLoggingIn(false);
    }
  };

  const verifyOtpCode = async () => {
    const cleanPhone = String(loginPhone || "").replace(/\D/g, "").slice(-10);
    const cleanOtp = String(otpCode || "").replace(/\D/g, "").trim();
    if (cleanOtp.length < 4) {
      setOtpError("Please enter the OTP received via SMS.");
      return;
    }
    setLoggingIn(true);
    setOtpError("");
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: "+91" + cleanPhone,
        token: cleanOtp,
        type: "sms",
      });
      if (error) {
        setOtpError(error.message || "Invalid or expired OTP.");
        setLoggingIn(false);
        return;
      }

      const serverData = await fetchProfileFromServer(cleanPhone);
      setPhone(cleanPhone);
      try {
        localStorage.setItem("zavik_user_phone", cleanPhone);
        if (serverData) {
          setName(serverData.name || "");
          setBirthday(serverData.birthday || "");
          setAvatar(serverData.avatar_url || "");
          setAppearance(serverData.appearance || "LIGHT");
          localStorage.setItem("zavik_user_name", serverData.name || "");
          localStorage.setItem("zavik_user_birthday", serverData.birthday || "");
          const restoredTheme = String(serverData.appearance || "LIGHT").toUpperCase() === "DARK" ? "DARK" : "LIGHT";
          localStorage.setItem("zavik_appearance", restoredTheme);
          document.documentElement.setAttribute("data-theme", restoredTheme === "DARK" ? "dark" : "light");
          if (serverData.avatar_url) {
            localStorage.setItem("zavik_user_avatar", serverData.avatar_url);
          } else {
            localStorage.removeItem("zavik_user_avatar");
          }
          if (Array.isArray(serverData.saved_addresses) && serverData.saved_addresses.length > 0) {
            localStorage.setItem("zavik_saved_addresses", JSON.stringify(serverData.saved_addresses));
          }
          window.dispatchEvent(new Event("zavik-avatar-updated"));
        }
      } catch {}

      setShowLogin(false);
      setOtpStep("phone");
      setOtpCode("");
      setLoginPhone("");
      setOtpError("");

      if (serverData) {
        setInfoModal({
          title: "Verified & Welcome back!",
          body: "OTP verified. Aapki purani profile, photo aur saved addresses server se restore ho gaye hain.",
        });
      } else {
        await syncProfileToServer({ phone: cleanPhone, name: "", birthday: "", avatar_url: "", appearance });
        setShowEditProfile(true);
      }
    } catch (err) {
      setOtpError(err.message || "Verification failed.");
    } finally {
      setLoggingIn(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);
    setPhone(cleanPhone);
    try {
      localStorage.setItem("zavik_user_phone", cleanPhone);
      localStorage.setItem("zavik_user_name", name.trim());
      localStorage.setItem("zavik_user_birthday", birthday.trim());
    } catch {}
    await syncProfileToServer({
      phone: cleanPhone,
      name: name.trim(),
      birthday: birthday.trim(),
      avatar_url: avatar,
      appearance,
    });
    if (typeof window !== "undefined" && window.zavikSyncUser) window.zavikSyncUser();
    setShowEditProfile(false);
  };

  const openMyOrders = async () => {
    setShowOrders(true);
    setLoadingOrders(true);
    try {
      const savedPhone = (phone || localStorage.getItem("zavik_user_phone") || "").trim();
      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      if (savedPhone) query = query.eq("phone", savedPhone);
      const { data } = await query;
      setMyOrders(Array.isArray(data) ? data : []);
    } catch {
      setMyOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  const shareApp = () => {
    const url = "https://apna-kirana-flame.vercel.app";
    const text = "Order fresh groceries in 10 minutes in Alwar on Zavik! " + url;
    if (navigator.share) {
      navigator.share({ title: "Zavik - Alwar Grocery", text, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
      setInfoModal({ title: "Link copied!", body: "App link copied: " + url });
    }
  };

  const openSupport = (msg) => {
    window.open(
      "https://wa.me/?text=" + encodeURIComponent(msg),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const comingSoon = (title, body) => {
    setInfoModal({ title, body });
  };

  const handleLogout = async () => {
    if (phone) {
      await syncProfileToServer({ phone, name, birthday, avatar_url: avatar, appearance });
    }
    try {
      try { await supabase.auth.signOut(); } catch {}
      localStorage.removeItem("zavik_user_phone");
      localStorage.removeItem("zavik_user_name");
      localStorage.removeItem("zavik_user_birthday");
      localStorage.removeItem("zavik_user_avatar");
      window.dispatchEvent(new Event("zavik-avatar-updated"));
    } catch {}
    setPhone("");
    setName("");
    setBirthday("");
    setAvatar("");
    setInfoModal({
      title: "Logged out safely",
      body: "Aapka data server par surakshit hai. Dubara us mobile number se login karte hi sab detail wapas aa jayegi.",
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = String(loginPhone || "").replace(/\D/g, "").slice(-10);
    if (cleanPhone.length < 10) {
      setInfoModal({ title: "Invalid number", body: "Please enter a valid 10-digit mobile number." });
      return;
    }
    setLoggingIn(true);
    const serverData = await fetchProfileFromServer(cleanPhone);
    setPhone(cleanPhone);
    try {
      localStorage.setItem("zavik_user_phone", cleanPhone);
      if (serverData) {
        setName(serverData.name || "");
        setBirthday(serverData.birthday || "");
        setAvatar(serverData.avatar_url || "");
        setAppearance(serverData.appearance || "LIGHT");
        localStorage.setItem("zavik_user_name", serverData.name || "");
        localStorage.setItem("zavik_user_birthday", serverData.birthday || "");
        localStorage.setItem("zavik_appearance", serverData.appearance || "LIGHT");
        if (serverData.avatar_url) {
          localStorage.setItem("zavik_user_avatar", serverData.avatar_url);
        } else {
          localStorage.removeItem("zavik_user_avatar");
        }
        if (Array.isArray(serverData.saved_addresses) && serverData.saved_addresses.length > 0) {
          localStorage.setItem("zavik_saved_addresses", JSON.stringify(serverData.saved_addresses));
        }
        window.dispatchEvent(new Event("zavik-avatar-updated"));
      }
    } catch {}
    setLoggingIn(false);
    setShowLogin(false);
    setLoginPhone("");
    if (serverData) {
      setInfoModal({
        title: "Welcome back!",
        body: "Aapki purani profile, photo aur saved addresses server se wapas aa gaye hain.",
      });
    } else {
      await syncProfileToServer({ phone: cleanPhone, name: "", birthday: "", avatar_url: "", appearance });
      setShowEditProfile(true);
    }
  };

  if (showContentPrefs) {
    return <ContentPreferencesView onBack={() => setShowContentPrefs(false)} />;
  }

  if (showAbout) {
    return <AboutLegalView onBack={() => setShowAbout(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F6F5] pb-10">
      {/* Sticky Top Header (turns crisp white on scroll just like Blinkit) */}
      <header
        className={
          "fixed top-0 left-0 right-0 z-40 h-14 px-3 flex items-center gap-3 transition-colors " +
          (scrolled ? "bg-white border-b border-[#E6EEEA] shadow-xs" : "bg-transparent")
        }
      >
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border border-[#E6EEEA] flex items-center justify-center shadow-xs hover:bg-[#F5FAF7]"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 text-[#0F172A]" />
        </button>
        {scrolled && (
          <span className="text-[17px] font-black text-[#0F172A]">Profile</span>
        )}
      </header>

      {/* Top Emerald-Teal Gradient Profile Hero */}
      <div className="bg-gradient-to-b from-[#0B4D3C] via-[#136E56] to-[#F4F6F5] pt-14 pb-6 px-4 text-center">
        <div className="relative w-24 h-24 mx-auto">
          <button
            type="button"
            onClick={() => setShowPhotoSheet(true)}
            className="w-24 h-24 rounded-full bg-white shadow-md flex items-center justify-center border-4 border-white/90 overflow-hidden"
            aria-label="Change profile photo"
          >
            {avatar ? (
              <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-[#334155]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowPhotoSheet(true)}
            className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-[#0C831F] text-white border-2 border-white flex items-center justify-center shadow-md"
            aria-label="Upload photo"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              setShowPhotoSheet(false);
              setCropSrc(String(reader.result || ""));
            };
            reader.readAsDataURL(file);
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="user"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              setShowPhotoSheet(false);
              setCropSrc(String(reader.result || ""));
            };
            reader.readAsDataURL(file);
          }}
        />
        <h1 className="text-[24px] font-black text-[#0F172A] mt-3 leading-tight">
          {name ? name : "Your account"}
        </h1>
        <button
          type="button"
          onClick={() => (phone ? setShowEditProfile(true) : setShowLogin(true))}
          className="text-[13.5px] font-extrabold text-[#0B4D3C] mt-0.5"
        >
          {phone ? phone : "Login with mobile number >"}
        </button>

        {/* Birthday Banner */}
        <button
          type="button"
          onClick={() => setShowEditProfile(true)}
          className="mt-4 w-full max-w-md mx-auto rounded-2xl bg-gradient-to-r from-[#FFF9EA] via-[#FBF1D1] to-[#F6E2A8] border border-[#F0D999] px-4 py-3 flex items-center justify-between text-left shadow-xs"
        >
          <div>
            <p className="text-[14px] font-black text-[#0F172A]">
              {birthday ? "Birthday: " + birthday : "Add your birthday"}
            </p>
            <p className="text-[12px] font-extrabold text-[#0C831F] mt-0.5">
              {birthday ? "Edit details >" : "Enter details >"}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/70 flex items-center justify-center text-[#0B4D3C]">
            <Cake className="w-7 h-7" />
          </div>
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-lg mx-auto px-3.5 space-y-3.5">
        {/* 3 Quick Action Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={openMyOrders}
            className="bg-white rounded-2xl border border-[#E6EEEA] py-4 px-2 flex flex-col items-center gap-2 shadow-xs hover:bg-[#F5FAF7]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#EDF5F1] text-[#0B4D3C] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="text-[12px] font-bold text-[#0F172A]">Your orders</span>
          </button>

          <button
            type="button"
            onClick={() => comingSoon("Zavik Money", "Current wallet balance: ₹0. Cashback & refunds will appear here.")}
            className="bg-white rounded-2xl border border-[#E6EEEA] py-4 px-2 flex flex-col items-center gap-2 shadow-xs hover:bg-[#F5FAF7]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#EDF5F1] text-[#0B4D3C] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[12px] font-bold text-[#0F172A]">Zavik Money</span>
          </button>

          <button
            type="button"
            onClick={() => openSupport("Hi Zavik team, I need help with my order.")}
            className="bg-white rounded-2xl border border-[#E6EEEA] py-4 px-2 flex flex-col items-center gap-2 shadow-xs hover:bg-[#F5FAF7]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#EDF5F1] text-[#0B4D3C] flex items-center justify-center">
              <MessageCircleQuestion className="w-5 h-5" />
            </div>
            <span className="text-[12px] font-bold text-[#0F172A]">Need help?</span>
          </button>
        </div>

        {/* Appearance */}
        <SectionCard>
          <Row
            Icon={appearance === "DARK" ? Moon : Sun}
            label="Appearance"
            right={
              <span className="text-[11.5px] font-extrabold text-[#0B4D3C] flex items-center gap-0.5">
                {appearance} <ChevronDown className="w-3.5 h-3.5" />
              </span>
            }
            onClick={() => setShowAppearanceModal(true)}
          />

        </SectionCard>

        {/* Content preferences */}
        <SectionCard>
          <Row
            Icon={SlidersHorizontal}
            label="Content preferences"
            onClick={() => setShowContentPrefs(true)}
          />
        </SectionCard>

        {/* Your information */}
        <SectionCard title="Your information">
          <Row Icon={BookOpen} label="Address book" onClick={onOpenAddressBook} />
          <Row
            Icon={Utensils}
            label="Bookmarked recipes"
            onClick={() => comingSoon("Bookmarked recipes", "Saved recipes will appear here soon.")}
          />
          <Row
            Icon={Heart}
            label="Your wishlist"
            onClick={() => {
              if (onOpenOrdersTab) onOpenOrdersTab();
              else onBack();
            }}
          />
          <Row
            Icon={ReceiptText}
            label="GST details"
            onClick={() => comingSoon("GST details", "Add your business GSTIN during checkout for invoices.")}
          />
          <Row
            Icon={Gift}
            label="E-gift cards"
            onClick={() => comingSoon("E-gift cards", "Zavik gift cards are coming soon to Alwar.")}
          />
          <Row
            Icon={FileText}
            label="Your prescriptions"
            onClick={() => comingSoon("Your prescriptions", "Uploaded prescriptions will be stored safely here.")}
          />
        </SectionCard>

        {/* Payment and coupons */}
        <SectionCard title="Payment and coupons">
          <Row
            Icon={CreditCard}
            label="Payment settings"
            onClick={() => comingSoon("Payment settings", "Currently supported: Cash on Delivery & UPI on delivery.")}
          />
          <Row
            Icon={Wallet}
            label="Zavik Money"
            onClick={() => comingSoon("Zavik Money", "Wallet balance: ₹0")}
          />
          <Row
            Icon={Gift}
            label="Claim Gift card"
            onClick={() => comingSoon("Claim Gift card", "Gift card redemption will be available soon.")}
          />
          <Row
            Icon={Ticket}
            label="Your collected rewards"
            onClick={() => comingSoon("Rewards", "Free delivery on all orders ₹199+ in Alwar!")}
          />
        </SectionCard>

        {/* Zavik Impact */}
        <SectionCard title="Zavik Impact">
          <Row
            Icon={HandHeart}
            label="Feeding Alwar impact"
            onClick={() => comingSoon("Zavik Impact", "Thank you for supporting local groceries & community donations.")}
          />
          <Row
            Icon={ReceiptText}
            label="Get donation receipt"
            onClick={() => comingSoon("Donation receipt", "Contact support on WhatsApp for any donation receipt.")}
          />
        </SectionCard>

        {/* Other Information */}
        <SectionCard title="Other Information">
          <Row Icon={Share2} label="Share the app" onClick={shareApp} />
          <Row
            Icon={Info}
            label="About us"
            onClick={() => setShowAbout(true)}
          />
          <Row
            Icon={Store}
            label="Sell on Zavik"
            onClick={() => openSupport("Hi, I want to partner / sell my products on Zavik.")}
          />
          <Row
            Icon={Lock}
            label="Account privacy"
            onClick={() => comingSoon("Account privacy", "Your phone and address are used only for order delivery.")}
          />
          <Row
            Icon={Bell}
            label="Notification preferences"
            onClick={() => comingSoon("Notifications", "Order updates are shown live inside the app.")}
          />
          <Row
            Icon={Smartphone}
            label="Manage beta program"
            onClick={() => comingSoon("Beta program", "You are using the latest Zavik web app (v1.0.0).")}
          />
        </SectionCard>

        {/* Log out */}
        <SectionCard>
          <Row Icon={LogOut} label={phone ? "Log out" : "Login with mobile number"} onClick={phone ? handleLogout : () => setShowLogin(true)} />
        </SectionCard>

        {/* Footer */}
        <div className="pt-4 pb-2 text-center">
          <img src="/logo.png" alt="Zavik Grocery Wala" className="w-12 h-12 rounded-xl object-contain bg-white border border-[#E6EEEA] p-0.5 mx-auto mb-1" />
          <p className="text-[15px] font-black tracking-tight text-[#0B4D3C]/60">Zavik Grocery Wala</p>
          <p className="text-[11px] font-bold text-[#94A3B8]">v1.0.0</p>
        </div>
      </div>

      {/* Login by Mobile Number + Real SMS OTP Modal */}
      {showLogin && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => {
            setShowLogin(false);
            setOtpStep("phone");
            setOtpError("");
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (otpStep === "phone") sendOtpCode();
              else verifyOtpCode();
            }}
            className="bg-white w-full max-w-md rounded-t-3xl md:rounded-2xl p-5 space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-black text-[#0F172A]">
                {otpStep === "phone" ? "Login with OTP" : "Enter SMS OTP"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowLogin(false);
                  setOtpStep("phone");
                  setOtpError("");
                }}
              >
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>

            {otpStep === "phone" ? (
              <>
                <p className="text-[12.5px] text-[#475569]">
                  Enter your 10-digit mobile number. We will send a verification OTP to securely restore your account.
                </p>
                <div className="flex items-center border border-[#DCE8E2] rounded-xl overflow-hidden bg-[#F8FAF9]">
                  <span className="px-3 py-3 text-sm font-black text-[#0B4D3C] border-r border-[#DCE8E2]">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile number"
                    className="flex-1 bg-transparent px-3 py-3 text-sm font-semibold focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                <p className="text-[12.5px] text-[#475569]">
                  Enter the 6-digit OTP sent to <strong>+91 {loginPhone}</strong>
                </p>
                <input
                  type="tel"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full border border-[#DCE8E2] rounded-xl px-3.5 py-3 text-center text-lg tracking-[0.35em] font-black focus:outline-none focus:border-[#0B4D3C]"
                />
                <div className="flex items-center justify-between text-[12px] font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep("phone");
                      setOtpCode("");
                      setOtpError("");
                    }}
                    className="text-[#475569]"
                  >
                    Change number
                  </button>
                  <button
                    type="button"
                    disabled={otpCooldown > 0 || loggingIn}
                    onClick={sendOtpCode}
                    className="text-[#0C831F] disabled:text-[#94A3B8]"
                  >
                    {otpCooldown > 0 ? "Resend in " + otpCooldown + "s" : "Resend OTP"}
                  </button>
                </div>
              </>
            )}

            {otpError && (
              <p className="text-[12px] font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2">
                {otpError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-xl bg-[#0C831F] text-white text-sm font-black disabled:opacity-60"
            >
              {loggingIn
                ? otpStep === "phone"
                  ? "Sending OTP..."
                  : "Verifying..."
                : otpStep === "phone"
                ? "Send OTP"
                : "Verify & Login"}
            </button>
          </form>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowEditProfile(false)}
        >
          <form
            onSubmit={saveProfile}
            className="bg-white w-full max-w-md rounded-t-3xl md:rounded-2xl p-5 space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-black text-[#0F172A]">Your profile details</h3>
              <button type="button" onClick={() => setShowEditProfile(false)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>
            <div>
              <label className="text-[11px] font-extrabold text-[#64748B] uppercase">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full mt-1 border border-[#DCE8E2] rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-extrabold text-[#64748B] uppercase">Mobile number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full mt-1 border border-[#DCE8E2] rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-extrabold text-[#64748B] uppercase">Birthday</label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full mt-1 border border-[#DCE8E2] rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#0C831F] text-white text-sm font-black"
            >
              Save Profile
            </button>
          </form>
        </div>
      )}

      {/* Your Orders Modal */}
      {showOrders && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowOrders(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-3xl md:rounded-2xl p-5 max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[16px] font-black text-[#0F172A]">Your orders</h3>
              <button type="button" onClick={() => setShowOrders(false)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5">
              {loadingOrders ? (
                <p className="text-sm text-[#64748B] text-center py-6">Loading orders...</p>
              ) : myOrders.length === 0 ? (
                <p className="text-sm text-[#64748B] text-center py-6">
                  {phone ? "No orders found for " + phone : "Add your phone number in profile to see your orders."}
                </p>
              ) : (
                myOrders.map((o) => (
                  <div key={o.id} className="rounded-xl border border-[#E6EEEA] p-3 bg-[#F8FAF9]">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-black text-[#0F172A]">
                        {"₹" + (o.total_amount || 0)}
                      </span>
                      <span className="text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-[#EDF5F1] text-[#0B4D3C]">
                        {o.status || "Pending"}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#475569] mt-1 line-clamp-2">
                      {String(o.address || "").replace(/s*|s*GPS:.*$/, "")}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gallery / Camera Picker Sheet */}
      {showPhotoSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowPhotoSheet(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-3xl md:rounded-2xl p-5 space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-[16px] font-black text-[#0F172A]">Profile Photo</h3>
              <button type="button" onClick={() => setShowPhotoSheet(false)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              className="w-full py-3 px-4 rounded-xl bg-[#EDF5F1] text-[#0B4D3C] text-[14px] font-extrabold flex items-center gap-3 hover:bg-[#DFEDE6]"
            >
              <ImageIcon className="w-5 h-5" />
              <span>Choose from Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="w-full py-3 px-4 rounded-xl bg-[#EDF5F1] text-[#0B4D3C] text-[14px] font-extrabold flex items-center gap-3 hover:bg-[#DFEDE6]"
            >
              <Camera className="w-5 h-5" />
              <span>Take a Photo (Camera)</span>
            </button>
            {avatar && (
              <button
                type="button"
                onClick={() => {
                  setAvatar("");
                  try {
                    localStorage.removeItem("zavik_user_avatar");
                    window.dispatchEvent(new Event("zavik-avatar-updated"));
                  } catch {}
                  setShowPhotoSheet(false);
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#FEF2F2] text-[#DC2626] text-[14px] font-extrabold flex items-center gap-3"
              >
                <Trash2 className="w-5 h-5" />
                <span>Remove Photo</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Circular Crop Modal */}
      <AvatarCropModal
        src={cropSrc}
        onCancel={() => setCropSrc("")}
        onSave={(dataUrl) => {
          setAvatar(dataUrl);
          try {
            localStorage.setItem("zavik_user_avatar", dataUrl);
            window.dispatchEvent(new Event("zavik-avatar-updated"));
          } catch {}
          syncProfileToServer({ phone, name, birthday, avatar_url: dataUrl, appearance });
          setCropSrc("");
        }}
      />

      {/* Manual Light / Dark Appearance Picker */}
      {showAppearanceModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowAppearanceModal(false)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-t-3xl md:rounded-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-black text-[#0F172A]">Choose Theme</h3>
              <button type="button" onClick={() => setShowAppearanceModal(false)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>
            <p className="text-[12px] text-[#64748B]">
              Your selected theme stays locked until you change it manually.
            </p>
            {[
              { id: "LIGHT", title: "Light Mode", sub: "Bright & clean Zavik look", Icon: Sun },
              { id: "DARK", title: "Dark Mode", sub: "Easy on the eyes emerald-dark look", Icon: Moon },
            ].map(({ id, title, sub, Icon }) => {
              const active = appearance === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setAppearance(id);
                    try {
                      localStorage.setItem("zavik_appearance", id);
                      document.documentElement.setAttribute("data-theme", id === "DARK" ? "dark" : "light");
                    } catch {}
                    if (typeof syncProfileToServer === "function") {
                      syncProfileToServer({ phone, name, birthday, avatar_url: avatar, appearance: id });
                    }
                    setShowAppearanceModal(false);
                  }}
                  className={
                    "w-full p-3.5 rounded-2xl border flex items-center gap-3 text-left transition " +
                    (active
                      ? "border-[#0C831F] bg-[#EDF5F1] ring-1 ring-[#0C831F]/30"
                      : "border-[#E6EEEA] bg-white")
                  }
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0B4D3C] text-[#F6D48A] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-black text-[#0F172A]">{title}</p>
                    <p className="text-[11.5px] text-[#64748B]">{sub}</p>
                  </div>
                  <span
                    className={
                      "w-4 h-4 rounded-full border-2 " +
                      (active ? "border-[#0C831F] bg-[#0C831F]" : "border-[#94A3B8]")
                    }
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Simple Info Popup */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-5"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-white w-full max-w-xs rounded-2xl p-5 text-center space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[16px] font-black text-[#0F172A]">{infoModal.title}</h3>
            <p className="text-[13px] text-[#475569] leading-relaxed">{infoModal.body}</p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="mt-2 w-full py-2.5 rounded-xl bg-[#0B4D3C] text-white text-xs font-black"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
