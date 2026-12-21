"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  ShoppingCart,
  ShoppingBag,
  Home,
  LayoutGrid,
  Printer,
  User,
  Wallet,
  Mic,
  Sparkles,
  Leaf,
  Milk,
  Cookie,
  CupSoda,
  Brush,
  Flame,
  Navigation,
  X,
  Clock,
  Star,
  Plus,
  Minus,
  Heart,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import CheckoutView from "./CheckoutView";
import ProductGalleryModal from "./ProductGalleryModal";
import LocationPermissionModal from "./LocationPermissionModal";
import ProfileView from "./ProfileView";
import LocationPickerSheet, {
  loadSavedAddresses,
  upsertSavedAddress,
  removeSavedAddress,
} from "./LocationPickerSheet";

const QUICK_LOCATIONS = [
  "Basant Vihar, Alwar",
  "Scheme No. 2, Alwar",
  "Malviya Nagar, Alwar",
  "Manu Marg, Alwar",
  "Motidungri, Alwar",
  "Lajpat Nagar, Alwar",
];

const TOP_TABS = [
  { id: "All", label: "All", Icon: Sparkles },
  { id: "Vegetables & Fruits", label: "Fresh", Icon: Leaf },
  { id: "Dairy & Bread", label: "Dairy", Icon: Milk },
  { id: "Snacks & Namkeen", label: "Snacks", Icon: Cookie },
  { id: "Drinks & Juices", label: "Drinks", Icon: CupSoda },
  { id: "Bath & Body", label: "Care", Icon: Brush },
  { id: "Spiritual Needs", label: "Pooja", Icon: Flame },
];

const CATEGORY_SECTIONS = [
  {
    title: "Grocery & Kitchen",
    items: [
      { name: "Vegetables & Fruits", img: "/categories/veg-fruits.jpg" },
      { name: "Atta, Rice & Dal", img: "/categories/atta-rice-dal.jpg" },
      { name: "Oil, Ghee & Masala", img: "/categories/oil-ghee-masala.jpg" },
      { name: "Dairy & Bread", img: "/categories/dairy-bread.jpg" },
      { name: "Dry Fruits & Cereals", img: "/categories/dry-fruits-cereals.jpg" },
      { name: "Tea, Coffee & Breakfast", img: "/categories/tea-coffee-breakfast.jpg" },
      { name: "Sauces & Spreads", img: "/categories/sauces-spreads.jpg" },
      { name: "Kitchen & Appliances", img: "/categories/kitchen-appliances.jpg" },
    ],
  },
  {
    title: "Snacks & Drinks",
    items: [
      { name: "Snacks & Namkeen", img: "/categories/snacks-namkeen.jpg" },
      { name: "Sweets & Chocolates", img: "/categories/sweets-chocolates.jpg" },
      { name: "Drinks & Juices", img: "/categories/drinks-juices.jpg" },
      { name: "Ice Creams", img: "/categories/ice-creams.jpg" },
      { name: "Paan Wala", img: "/categories/paan-wala.jpg" },
      { name: "Baby Care", img: "/categories/baby-care.jpg" },
      { name: "Kids Corner", img: "/categories/kids-corner.jpg" },
      { name: "Stationery & Toys", img: "/categories/stationery-toys.jpg" },
    ],
  },
  {
    title: "Beauty & Personal Care",
    items: [
      { name: "Bath & Body", img: "/categories/bath-body.jpg" },
      { name: "Hair", img: "/categories/hair.jpg" },
      { name: "Skin & Face Care", img: "/categories/skin-face.jpg" },
      { name: "Baby Care", img: "/categories/baby-care.jpg" },
    ],
  },
  {
    title: "Household Essentials",
    items: [
      { name: "Cleaners & Household", img: "/categories/cleaners-household.jpg" },
      { name: "Electronics", img: "/categories/electronics.jpg" },
      { name: "Pet Store", img: "/categories/pet-store.jpg" },
      { name: "Photo Print & Copy", img: "/categories/photo-print.jpg" },
    ],
  },
];

const ALL_CATEGORIES = [
  "Vegetables & Fruits",
  "Dairy & Bread",
  "Atta, Rice & Dal",
  "Oil, Ghee & Masala",
  "Dry Fruits & Cereals",
  "Snacks & Namkeen",
  "Drinks & Juices",
  "Tea, Coffee & Breakfast",
  "Sauces & Spreads",
  "Sweets & Chocolates",
  "Ice Creams",
  "Bath & Body",
  "Cleaners & Household",
  "Spiritual Needs",
  "Baby Care",
  "Pet Store",
  "Electronics",
  "Stationery & Toys",
  "Kitchen & Appliances",
];

const BESTSELLER_GROUPS = [
  { label: "Chips & Namkeen", cat: "Snacks & Namkeen", extra: "+42 more" },
  { label: "Dairy & Bread", cat: "Dairy & Bread", extra: "+19 more" },
  { label: "Sweets & Chocolates", cat: "Sweets & Chocolates", extra: "+28 more" },
  { label: "Vegetables & Fruits", cat: "Vegetables & Fruits", extra: "+54 more" },
  { label: "Drinks & Juices", cat: "Drinks & Juices", extra: "+36 more" },
  { label: "Oil, Ghee & Masala", cat: "Oil, Ghee & Masala", extra: "+31 more" },
];

const SPOTLIGHT_STORES = [
  { title: "Fresh Store", cat: "Vegetables & Fruits", img: "/categories/veg-fruits.jpg", bg: "bg-[#E6F4EE]" },
  { title: "Dairy Corner", cat: "Dairy & Bread", img: "/categories/dairy-bread.jpg", bg: "bg-[#E8F1F8]" },
  { title: "Snack Zone", cat: "Snacks & Namkeen", img: "/categories/snacks-namkeen.jpg", bg: "bg-[#FDF3E3]" },
  { title: "Home Care", cat: "Cleaners & Household", img: "/categories/cleaners-household.jpg", bg: "bg-[#EFEBF8]" },
];

const LIFESTYLE_PICKS = [
  { title: "Spiritual Needs", cat: "Spiritual Needs", img: "/categories/spiritual-needs.jpg", bg: "bg-[#F9F3E5]" },
  { title: "Pet Store", cat: "Pet Store", img: "/categories/pet-store.jpg", bg: "bg-[#E9F5EE]" },
  { title: "Electronics", cat: "Electronics", img: "/categories/electronics.jpg", bg: "bg-[#EBF1FA]" },
  { title: "Stationery & Toys", cat: "Stationery & Toys", img: "/categories/stationery-toys.jpg", bg: "bg-[#FCEEEB]" },
  { title: "Baby Care", cat: "Baby Care", img: "/categories/baby-care.jpg", bg: "bg-[#EDF5F1]" },
  { title: "Kitchen Needs", cat: "Kitchen & Appliances", img: "/categories/kitchen-appliances.jpg", bg: "bg-[#E6F3F6]" },
  { title: "Kids Corner", cat: "Kids Corner", img: "/categories/kids-corner.jpg", bg: "bg-[#FBF5DC]" },
  { title: "Photo Print", cat: "Photo Print & Copy", img: "/categories/photo-print.jpg", bg: "bg-[#F5EBF5]" },
];

function getProductImages(item) {
  if (!item) return [];
  const arr = [];
  if (Array.isArray(item.images)) {
    item.images.forEach((u) => {
      if (u && typeof u === "string" && !arr.includes(u)) arr.push(u);
    });
  }
  if (item.image_url && typeof item.image_url === "string" && !arr.includes(item.image_url)) {
    arr.unshift(item.image_url);
  }
  return arr;
}

function getProductImage(item) {
  return getProductImages(item)[0] || "";
}

function getDiscountPct(mrp, price) {
  const m = Number(mrp || 0);
  const p = Number(price || 0);
  if (m <= p || m <= 0) return 0;
  return Math.round(((m - p) / m) * 100);
}

function ProductCard({ item, qty, onAdd, onRemove, onOpen }) {
  const img = getProductImage(item);
  const off = getDiscountPct(item.mrp, item.selling_price);
  const hasMultiple = getProductImages(item).length > 1;

  return (
    <div className="flex flex-col bg-white rounded-2xl overflow-hidden h-full">
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="relative w-full aspect-square bg-[#F4F7F5] rounded-2xl border border-[#E6EEEA] flex items-center justify-center p-2.5 overflow-hidden text-left"
      >
        {img ? (
          <img
            src={img}
            alt={item.name}
            className="w-full h-full object-contain transition-transform duration-200 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <span className="w-8 h-8 rounded-full bg-[#0C831F]/20" />
        )}
        <span className="absolute bottom-2 left-2 flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0B4D3C]" />
          {hasMultiple && <span className="w-1.5 h-1.5 rounded-full bg-[#CBD5E1]" />}
        </span>
        <span className="absolute bottom-2 right-2 w-4 h-4 rounded-sm border border-[#0C831F] bg-white flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-[#0C831F]" />
        </span>
      </button>

      <div className="flex items-center justify-between gap-1 -mt-3 px-1 relative z-10">
        <span className="bg-white/95 border border-[#E2EAE6] text-[10px] font-bold text-[#334155] px-1.5 py-0.5 rounded-md truncate">
          {item.unit || "1 pc"}
        </span>
        {qty > 0 ? (
          <div className="flex items-center bg-[#0C831F] text-white rounded-lg shadow-sm overflow-hidden h-7">
            <button
              type="button"
              onClick={() => onRemove(item)}
              className="w-6 h-full flex items-center justify-center hover:bg-[#096918]"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-[11px] font-extrabold px-1">{qty}</span>
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="w-6 h-full flex items-center justify-center hover:bg-[#096918]"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAdd(item)}
            className="h-7 px-3 rounded-lg bg-white border border-[#0C831F] text-[#0C831F] text-[11px] font-black shadow-sm hover:bg-[#EDF7EE] active:scale-95 transition"
          >
            ADD
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => onOpen(item)}
        className="text-left px-1 pt-1.5 flex-1 flex flex-col"
      >
        <div className="flex items-baseline gap-1.5">
          <span className="text-[13px] font-black text-[#0F172A]">₹{item.selling_price}</span>
          {Number(item.mrp) > Number(item.selling_price) && (
            <span className="text-[10px] text-[#94A3B8] line-through">₹{item.mrp}</span>
          )}
        </div>
        {off > 0 && (
          <span className="text-[10px] font-extrabold text-[#0B4D3C] leading-tight">
            {off}% OFF on MRP
          </span>
        )}
        <p className="text-[11.5px] font-bold text-[#1E293B] leading-snug line-clamp-2 mt-0.5">
          {item.name}
        </p>
        <div className="mt-auto pt-1 flex items-center gap-1 text-[10px] font-semibold text-[#64748B]">
          <Clock className="w-3 h-3 text-[#0B4D3C]" />
          <span>10 mins</span>
        </div>
      </button>
    </div>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeNav, setActiveNav] = useState("home");
  const [cart, setCart] = useState({});
  const [showCheckout, setShowCheckout] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [userAvatar, setUserAvatar] = useState("");
  const [activeProduct, setActiveProduct] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const [location, setLocation] = useState("Basant Vihar, Alwar");
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [customAddr, setCustomAddr] = useState("");
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [locError, setLocError] = useState("");
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [hasGpsCoords, setHasGpsCoords] = useState(false);

  
  useEffect(() => {
    const trackAppUser = async (forceInstalled) => {
      try {
        const ua = navigator.userAgent || "";
        if (/headless|bot|crawler|spider|vercel/i.test(ua)) return;

        let deviceId = localStorage.getItem("zavik_device_id");
        if (!deviceId) {
          deviceId = "dev_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
          localStorage.setItem("zavik_device_id", deviceId);
        }
        const standalone =
          forceInstalled === true ||
          (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
          window.navigator.standalone === true;

        const deviceType = /android/i.test(ua)
          ? "Android"
          : /iphone|ipad|ipod/i.test(ua)
          ? "iPhone/iPad"
          : "Desktop";

        const phone = (localStorage.getItem("zavik_user_phone") || "").trim();
        const name = (localStorage.getItem("zavik_user_name") || "").trim();
        let locLabel = localStorage.getItem("zavik_location") || "";
        try {
          const parsedLoc = JSON.parse(locLabel);
          if (parsedLoc && parsedLoc.label) locLabel = parsedLoc.label;
        } catch {}

        let mapsUrl = "";
        try {
          const c = JSON.parse(localStorage.getItem("zavik_location_coords") || "null");
          if (c && c.mapsUrl) mapsUrl = c.mapsUrl;
          else if (c && c.lat && c.lng) mapsUrl = "https://www.google.com/maps?q=" + c.lat + "," + c.lng;
        } catch {}

        const { data: existing } = await supabase
          .from("app_users")
          .select("visits,is_installed")
          .eq("device_id", deviceId)
          .maybeSingle();

        await supabase.from("app_users").upsert(
          {
            device_id: deviceId,
            phone,
            name,
            is_installed: standalone || !!(existing && existing.is_installed),
            device_type: deviceType,
            location_label: locLabel,
            maps_url: mapsUrl,
            visits: existing ? Number(existing.visits || 0) + (forceInstalled === "sync" ? 0 : 1) : 1,
            last_seen: new Date().toISOString(),
          },
          { onConflict: "device_id" }
        );
      } catch {}
    };

    window.zavikSyncUser = () => trackAppUser("sync");
    trackAppUser(false);
    const onInstalled = () => trackAppUser(true);
    window.addEventListener("zavik-avatar-updated", () => trackAppUser("sync"));
    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem("zavik_location");
      if (savedLoc) {
        try {
          const parsed = JSON.parse(savedLoc);
          setLocation(typeof parsed === "string" ? parsed : parsed.label || "Basant Vihar, Alwar");
        } catch {
          setLocation(savedLoc);
        }
      }
      setSavedAddresses(loadSavedAddresses());
      setUserAvatar(localStorage.getItem("zavik_user_avatar") || "");
      setHasGpsCoords(!!localStorage.getItem("zavik_location_coords"));
      const savedCart = localStorage.getItem("zavik_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("zavik_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    const checkLocationPerm = async () => {
      if (!navigator.geolocation) {
        setHasGpsCoords(false);
        setShowLocationPrompt(true);
        return;
      }

      const probeLiveGPS = () => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const mapsUrl = "https://www.google.com/maps?q=" + lat + "," + lng;
            try {
              const prev = localStorage.getItem("zavik_location") || "Alwar";
              localStorage.setItem(
                "zavik_location_coords",
                JSON.stringify({ label: prev, lat, lng, mapsUrl })
              );
            } catch {}
            setHasGpsCoords(true);
            setShowLocationPrompt(false);
          },
          () => {
            // Fires when device GPS is OFF (POSITION_UNAVAILABLE), denied, or timed out
            setHasGpsCoords(false);
            setShowLocationPrompt(true);
          },
          { enableHighAccuracy: false, timeout: 4500, maximumAge: 10000 }
        );
      };

      try {
        if (navigator.permissions && navigator.permissions.query) {
          const status = await navigator.permissions.query({ name: "geolocation" });
          if (status.state === "denied" || status.state === "prompt") {
            setHasGpsCoords(false);
            setShowLocationPrompt(true);
            return;
          }
          // Even if site permission is "granted", device GPS toggle might be OFF!
          probeLiveGPS();
        } else {
          probeLiveGPS();
        }
      } catch {
        probeLiveGPS();
      }
    };

    checkLocationPerm();

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        checkLocationPerm();
      }
    };
    const onAvatarUpdate = () => {
      try { setUserAvatar(localStorage.getItem("zavik_user_avatar") || ""); } catch {}
    };
    window.addEventListener("zavik-avatar-updated", onAvatarUpdate);
    document.addEventListener("visibilitychange", onVisibility);

    const onScroll = () => setIsScrolled(window.scrollY > 72);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("zavik-avatar-updated", onAvatarUpdate);
    };
  }, []);

  useEffect(() => {
    async function load() {
      setFetching(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("in_stock", true)
        .order("created_at", { ascending: false });
      if (!error && Array.isArray(data)) setProducts(data);
      setFetching(false);
    }
    load();
  }, []);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev[item.id];
      const qty = existing ? existing.qty + 1 : 1;
      return { ...prev, [item.id]: { ...item, qty } };
    });
  };

  const removeFromCart = (item) => {
    setCart((prev) => {
      const existing = prev[item.id];
      if (!existing) return prev;
      if (existing.qty <= 1) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: { ...existing, qty: existing.qty - 1 } };
    });
  };

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const totalItems = useMemo(
    () => cartItems.reduce((sum, ci) => sum + (ci.qty || 0), 0),
    [cartItems]
  );
  const totalAmount = useMemo(
    () => cartItems.reduce((sum, ci) => sum + Number(ci.selling_price || 0) * (ci.qty || 0), 0),
    [cartItems]
  );

  const productsByCategory = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const c = p.category || "Other";
      if (!map[c]) map[c] = [];
      map[c].push(p);
    });
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchQ =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, search, selectedCategory]);

  const saveLocation = (loc) => {
    setLocation(loc);
    try {
      localStorage.setItem("zavik_location", loc);
    } catch {}
    setShowLocationModal(false);
    setCustomAddr("");
  };

  const detectGPS = () => {
    if (!navigator.geolocation) {
      setLocError("Device GPS supported nahi hai. Please select location manually.");
      return;
    }
    setDetectingLoc(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const mapsUrl = "https://www.google.com/maps?q=" + lat + "," + lng;
        let label = "Current Location, Alwar";
        try {
          const res = await fetch(
            "https://nominatim.openstreetmap.org/reverse?format=json&lat=" + lat + "&lon=" + lng
          );
          if (res.ok) {
            const info = await res.json();
            const a = info.address || {};
            const area = a.suburb || a.neighbourhood || a.road || a.village || a.town || "";
            const city = a.city || a.state_district || "Alwar";
            label = area ? area + ", " + city : city;
          }
        } catch {}
        try {
          localStorage.setItem("zavik_location", label);
          localStorage.setItem(
            "zavik_location_coords",
            JSON.stringify({ label, lat, lng, mapsUrl })
          );
        } catch {}
        setLocation(label);
        setHasGpsCoords(true);
        setSavedAddresses(upsertSavedAddress({ label: "Home", address: label, lat, lng, mapsUrl }));
        if (typeof window !== "undefined" && window.zavikSyncUser) window.zavikSyncUser();
        setDetectingLoc(false);
        setLocError("");
        setShowLocationPrompt(false);
        setShowLocationModal(false);
      },
      () => {
        setDetectingLoc(false);
        setLocError("Phone/Browser Settings me Location ON karein, ya manually select karein.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const jumpToCategory = (cat) => {
    setSelectedCategory(cat);
    setActiveNav("home");
    setSearch("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (showProfile) {
    return (
      <>
        <ProfileView
          onBack={() => setShowProfile(false)}
          onOpenAddressBook={() => setShowLocationModal(true)}
          onOpenOrdersTab={() => {
            setShowProfile(false);
            setActiveNav("reorder");
          }}
        />
        <LocationPickerSheet
          open={showLocationModal}
          activeLocation={location}
          hasGpsCoords={hasGpsCoords}
          detecting={detectingLoc}
          quickLocations={QUICK_LOCATIONS}
          savedAddresses={savedAddresses}
          onClose={() => setShowLocationModal(false)}
          onEnableGPS={detectGPS}
          onSelectAddress={(item) => {
            setSavedAddresses(upsertSavedAddress(item));
            setLocation(item.address);
            try {
              localStorage.setItem("zavik_location", item.address);
            if (typeof window !== "undefined" && window.zavikSyncUser) window.zavikSyncUser();
              if (item.lat && item.lng) {
                localStorage.setItem(
                  "zavik_location_coords",
                  JSON.stringify({
                    label: item.address,
                    lat: item.lat,
                    lng: item.lng,
                    mapsUrl: item.mapsUrl || ("https://www.google.com/maps?q=" + item.lat + "," + item.lng),
                  })
                );
                setHasGpsCoords(true);
              }
            } catch {}
            setShowLocationModal(false);
          }}
          onSaveNewAddress={(entry) => {
            setSavedAddresses(upsertSavedAddress(entry));
            setLocation(entry.address);
            try { localStorage.setItem("zavik_location", entry.address);
            if (typeof window !== "undefined" && window.zavikSyncUser) window.zavikSyncUser(); } catch {}
            setShowLocationModal(false);
          }}
          onDeleteAddress={(id) => setSavedAddresses(removeSavedAddress(id))}
        />
      </>
    );
  }

  if (showCheckout) {
    return (
      <CheckoutView
        cartItems={cartItems}
        allProducts={products}
        location={location}
        onBack={() => setShowCheckout(false)}
        onAdd={addToCart}
        onRemove={removeFromCart}
        onClearCart={() => setCart({})}
        onChangeLocation={() => setShowLocationModal(true)}
      />
    );
  }

  const isFiltering = search.trim().length > 0 || selectedCategory !== "All" || activeNav !== "home";

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0F172A] pb-28 md:pb-8">
      {/* === DESKTOP STICKY HEADER === */}
      <header className="hidden md:flex sticky top-0 z-40 bg-white border-b border-[#E2EAE6] h-20 px-6 items-center gap-6">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory("All");
            setSearch("");
            setActiveNav("home");
          }}
          className="flex items-center gap-2 shrink-0"
        >
          <img src="/logo.png" alt="Zavik Grocery Wala" className="h-12 w-12 rounded-xl object-contain bg-white border border-[#E2EAE6] p-0.5" />
          <div className="text-left leading-none">
            <span className="block text-2xl font-black tracking-tight text-[#0B4D3C]">Zavik</span>
            <span className="block text-[9.5px] font-extrabold tracking-widest text-[#0C831F] uppercase">Grocery Wala</span>
          </div>
        </button>

        <div className="h-10 w-px bg-[#E2EAE6]" />

        <button
          type="button"
          onClick={() => setShowLocationModal(true)}
          className="text-left min-w-[200px]"
        >
          <p className="text-sm font-black text-[#0F172A] leading-tight">Delivery in 10 minutes</p>
          <p className="text-xs text-[#475569] flex items-center gap-1 mt-0.5 truncate max-w-[220px]">
            <span>{typeof location === 'string' ? location : (location?.label || 'Alwar')}</span>
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          </p>
        </button>

        <div className="flex-1 max-w-2xl relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search "atta, dal, milk and more"'
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-[#F4F7F5] border border-[#E2EAE6] text-sm font-medium focus:outline-none focus:border-[#0B4D3C] focus:bg-white transition"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowCheckout(true)}
          className="ml-auto h-11 px-5 rounded-xl bg-[#0C831F] text-white font-extrabold text-sm flex items-center gap-2 hover:bg-[#096918] transition"
        >
          <ShoppingCart className="w-4 h-4" />
          {totalItems > 0 ? (
            <span>
              {totalItems} items ? ₹{totalAmount}
            </span>
          ) : (
            <span>My Cart</span>
          )}
        </button>
      </header>

      {/* === MOBILE TOP GRADIENT HEADER (SCROLLS AWAY, EXACT BLINKIT STYLE) === */}
      <div className="md:hidden bg-gradient-to-b from-[#0B4D3C] via-[#136E56] to-[#D7EEE5] text-white px-4 pt-3 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowLocationModal(true)}
            className="text-left min-w-0 flex-1"
          >
            <div className="flex items-center gap-2">
              <img
                src="/logo.png"
                alt="Zavik"
                className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 shadow-sm shrink-0"
              />
              <div className="leading-none"><p className="text-[17px] font-black tracking-tight text-[#F6D48A] leading-none">Zavik</p><p className="text-[9.5px] font-extrabold tracking-[0.14em] uppercase text-white/95 mt-0.5 leading-none">Grocery Wala</p></div>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[22px] font-black tracking-tight leading-none">10 minutes</span>
              <span className="text-[10px] font-bold bg-white/15 border border-white/25 text-white px-2 py-0.5 rounded-full">
                760 m away
              </span>
            </div>
            <p className="text-[12px] font-semibold text-white/90 flex items-center gap-1 mt-1 truncate">
              <span className="font-extrabold">HOME</span>
              <span>- {typeof location === 'string' ? location : (location?.label || 'Alwar')}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            </p>
          </button>

          <div className="flex items-center gap-2 shrink-0 pt-1">
            <div className="bg-white text-[#0B4D3C] rounded-full px-2.5 py-1 flex items-center gap-1 shadow-sm">
              <Wallet className="w-3.5 h-3.5" />
              <span className="text-[11px] font-black">₹0</span>
            </div>
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="w-9 h-9 rounded-full bg-white text-[#0B4D3C] flex items-center justify-center shadow-sm"
              aria-label="Profile"
            >
              {userAvatar ? <img src={userAvatar} alt="Profile" className="w-full h-full object-cover rounded-full" /> : <User className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* === MOBILE STICKY SEARCH + ICON TABS (EXACT BLINKIT SCROLL BEHAVIOR) === */}
      <div
        className={`md:hidden sticky top-0 z-30 transition-colors duration-200 ${
          isScrolled
            ? "bg-white border-b border-[#E2EAE6] shadow-sm"
            : "bg-gradient-to-b from-[#D7EEE5] to-[#E6F4EE]"
        }`}
      >
        <div className="px-3.5 pt-2 pb-2">
          <div
            className={`flex items-center gap-2 h-11 px-3 rounded-xl border transition ${
              isScrolled
                ? "bg-[#F4F7F5] border-[#E2EAE6]"
                : "bg-white border-white/80 shadow-sm"
            }`}
          >
            <Search className="w-4 h-4 text-[#0B4D3C] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search "atta, dal, milk and more"'
              className="flex-1 bg-transparent text-[13px] font-medium text-[#0F172A] placeholder:text-[#64748B] focus:outline-none"
            />
            {search ? (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <X className="w-4 h-4 text-[#64748B]" />
              </button>
            ) : (
              <Mic className="w-4 h-4 text-[#475569] shrink-0" />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between overflow-x-auto no-scrollbar px-2 gap-1">
          {TOP_TABS.map(({ id, label, Icon }) => {
            const active = selectedCategory === id && activeNav === "home";
            return (
              <button
                key={id}
                type="button"
                onClick={() => jumpToCategory(id)}
                className={`flex flex-col items-center justify-center min-w-[54px] px-2 pt-1 pb-2 border-b-[3px] transition shrink-0 ${
                  active
                    ? "border-[#0B4D3C] text-[#0B4D3C]"
                    : "border-transparent text-[#334155]"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
                <span className={`text-[10.5px] mt-0.5 leading-none ${active ? "font-black" : "font-semibold"}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* === MAIN CONTENT === */}
      <main className="max-w-7xl mx-auto">
        {isFiltering ? (
          <section className="px-3.5 md:px-6 pt-4 pb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[17px] font-black text-[#0F172A]">
                {activeNav === "categories"
                  ? "All Categories"
                  : activeNav === "reorder"
                  ? "Order Again"
                  : search.trim()
                  ? `Results for "${search.trim()}"`
                  : selectedCategory}
              </h2>
              {selectedCategory !== "All" && (
                <button
                  type="button"
                  onClick={() => jumpToCategory("All")}
                  className="text-xs font-extrabold text-[#0B4D3C]"
                >
                  Clear filter
                </button>
              )}
            </div>

            {activeNav === "categories" ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {ALL_CATEGORIES.map((cat) => {
                  const slug = cat
                    .toLowerCase()
                    .replace(/&/g, "")
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "");
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => jumpToCategory(cat)}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="w-full aspect-square rounded-2xl bg-[#EDF5F1] border border-[#E2EAE6] p-2 overflow-hidden flex items-center justify-center">
                        <img
                          src={`/categories/${slug}.jpg`}
                          alt={cat}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#1E293B] mt-1.5 leading-tight">
                        {cat}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 md:gap-4">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    item={p}
                    qty={cart[p.id]?.qty || 0}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    onOpen={setActiveProduct}
                  />
                ))}
              </div>
            )}

            {activeNav !== "categories" && !fetching && filteredProducts.length === 0 && (
              <div className="text-center py-12 bg-[#F4F7F5] rounded-2xl mt-2">
                <p className="text-sm font-bold text-[#475569]">No items found here yet.</p>
                <button
                  type="button"
                  onClick={() => jumpToCategory("All")}
                  className="mt-3 px-4 py-2 rounded-xl bg-[#0B4D3C] text-white text-xs font-extrabold"
                >
                  Browse all products
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* === MOBILE WELCOME RIBBON === */}
            <div className="md:hidden bg-gradient-to-b from-[#E6F4EE] via-[#F2F9F6] to-white pt-3 pb-4 text-center px-4">
              <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#0B4D3C]/70 uppercase">
                Freshness at your doorstep
              </p>
              <h1 className="text-[28px] font-black tracking-[0.14em] text-[#0B4D3C] leading-tight mt-0.5">
                ✦ WELCOME ✦
              </h1>
            </div>

            {/* === DESKTOP HERO + 3 PROMO CARDS === */}
            <section className="hidden md:block px-6 pt-5 space-y-4">
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#0B4D3C] via-[#136E56] to-[#0B4D3C] text-white h-[260px] flex items-center">
                <img
                  src="/banners/hero-grocery.jpg"
                  alt="Stock up on daily essentials"
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
                <div className="relative z-10 px-10 max-w-xl">
                  <span className="inline-block text-[11px] font-black tracking-widest uppercase bg-[#F6D48A] text-[#0B4D3C] px-3 py-1 rounded-full mb-3">
                    Alwar 10-min delivery
                  </span>
                  <h1 className="text-4xl font-black leading-tight">
                    Stock up on daily essentials
                  </h1>
                  <p className="text-sm text-white/90 mt-2">
                    Fresh vegetables, dairy, atta, snacks & household needs at everyday prices.
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToCategory("Vegetables & Fruits")}
                    className="mt-4 px-5 py-2.5 rounded-xl bg-[#F6D48A] text-[#0B4D3C] text-sm font-black hover:brightness-95 transition"
                  >
                    Shop Now
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { title: "Personal Care", sub: "Soaps, shampoos & hygiene", img: "/banners/promo-pharmacy.jpg", cat: "Bath & Body" },
                  { title: "Pet Care", sub: "Food, treats & essentials", img: "/banners/promo-pet.jpg", cat: "Pet Store" },
                  { title: "Baby Care", sub: "Diapers, wipes & gentle care", img: "/banners/promo-baby.jpg", cat: "Baby Care" },
                ].map((b) => (
                  <button
                    key={b.title}
                    type="button"
                    onClick={() => jumpToCategory(b.cat)}
                    className="relative h-44 rounded-2xl overflow-hidden text-left bg-[#EDF5F1] border border-[#E2EAE6] group"
                  >
                    <img
                      src={b.img}
                      alt={b.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B4D3C]/90 via-[#0B4D3C]/30 to-transparent p-4 flex flex-col justify-end">
                      <p className="text-lg font-black text-white leading-tight">{b.title}</p>
                      <p className="text-xs text-[#F6D48A] font-semibold mt-0.5">{b.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* === BESTSELLERS 3x2 COLLAGE GRID (EXACT SCREENSHOT 1) === */}
            <section className="px-3.5 md:px-6 pt-3 md:pt-7">
              <h2 className="text-[18px] md:text-[22px] font-black text-[#0F172A] mb-3">
                Bestsellers
              </h2>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 md:gap-3.5">
                {BESTSELLER_GROUPS.map((g) => {
                  const list = productsByCategory[g.cat] || [];
                  const thumbs = list.slice(0, 4);
                  return (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => jumpToCategory(g.cat)}
                      className="flex flex-col items-center text-center group"
                    >
                      <div className="w-full bg-[#EDF5F1] rounded-2xl p-1.5 border border-[#E2EAE6] relative">
                        <div className="grid grid-cols-2 gap-1">
                          {[0, 1, 2, 3].map((idx) => {
                            const prod = thumbs[idx];
                            const src = prod ? getProductImage(prod) : "";
                            return (
                              <div
                                key={idx}
                                className="aspect-square bg-white rounded-lg overflow-hidden flex items-center justify-center p-1"
                              >
                                {src ? (
                                  <img
                                    src={src}
                                    alt=""
                                    className="w-full h-full object-contain"
                                    loading="lazy"
                                  />
                                ) : (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#0C831F]/25" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <span className="inline-block -mt-2 relative z-10 bg-white border border-[#E2EAE6] text-[9.5px] font-extrabold text-[#0B4D3C] px-2 py-0.5 rounded-full shadow-sm">
                          {list.length > 4 ? `+${list.length - 4} more` : g.extra}
                        </span>
                      </div>
                      <span className="text-[11.5px] font-extrabold text-[#1E293B] mt-1.5 leading-tight line-clamp-2">
                        {g.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* === MOBILE SEASONAL / VALUE BANNER (EXACT SCREENSHOT 2) === */}
            <section className="px-3.5 md:px-6 mt-5">
              <div className="rounded-3xl bg-gradient-to-br from-[#0B4D3C] via-[#105F4B] to-[#0A3D30] p-4 text-white overflow-hidden">
                <p className="text-[10.5px] font-bold tracking-[0.2em] uppercase text-[#F6D48A] text-center">
                  Everyday savings in Alwar
                </p>
                <h3 className="text-[22px] md:text-[26px] font-black text-center tracking-wide text-white mt-0.5">
                  ZAVIK SPECIALS
                </h3>

                <div className="grid grid-cols-4 gap-2 mt-3.5">
                  {[
                    { title: "Fresh Picks", cat: "Vegetables & Fruits", img: "/categories/veg-fruits.jpg" },
                    { title: "Sweet Treats", cat: "Sweets & Chocolates", img: "/categories/sweets-chocolates.jpg" },
                    { title: "Snack Box", cat: "Snacks & Namkeen", img: "/categories/snacks-namkeen.jpg" },
                    { title: "Kids Corner", cat: "Kids Corner", img: "/categories/kids-corner.jpg" },
                  ].map((c) => (
                    <button
                      key={c.title}
                      type="button"
                      onClick={() => jumpToCategory(c.cat)}
                      className="rounded-2xl bg-gradient-to-b from-[#FFF7E2] to-[#F6D48A] p-1.5 text-center flex flex-col items-center"
                    >
                      <span className="text-[9.5px] font-black text-[#0B4D3C] leading-tight min-h-[24px] flex items-center">
                        {c.title}
                      </span>
                      <div className="w-full aspect-square bg-white rounded-xl overflow-hidden mt-1 p-1 flex items-center justify-center">
                        <img src={c.img} alt={c.title} className="w-full h-full object-contain" />
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mt-3 rounded-2xl bg-white/10 border border-[#F6D48A]/35 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-black text-white">Free Delivery on orders ₹199+</p>
                    <p className="text-[10.5px] text-[#F6D48A] font-semibold">Fresh groceries delivered in 10 mins</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToCategory("Atta, Rice & Dal")}
                    className="px-3.5 py-1.5 rounded-xl bg-[#F6D48A] text-[#0B4D3C] text-[11px] font-black shrink-0"
                  >
                    Shop
                  </button>
                </div>
              </div>
            </section>

            {/* === 4-COL CATEGORY SECTIONS (EXACT SCREENSHOTS 2, 3, 4) === */}
            {CATEGORY_SECTIONS.map((sec, sIdx) => (
              <React.Fragment key={sec.title}>
                <section className="px-3.5 md:px-6 mt-6">
                  <h2 className="text-[18px] md:text-[22px] font-black text-[#0F172A] mb-3">
                    {sec.title}
                  </h2>
                  <div className="grid grid-cols-4 md:grid-cols-8 gap-2.5 md:gap-3.5">
                    {sec.items.map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => jumpToCategory(cat.name)}
                        className="flex flex-col items-center text-center group"
                      >
                        <div className="w-full aspect-square rounded-2xl bg-[#EDF5F1] border border-[#E2EAE6] overflow-hidden p-1.5 flex items-center justify-center">
                          <img
                            src={cat.img}
                            alt={cat.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition duration-200"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-[11px] font-bold text-[#1E293B] mt-1.5 leading-tight line-clamp-2">
                          {cat.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* === SPOTLIGHT BANNER AFTER HOUSEHOLD (EXACT SCREENSHOT 4) === */}
                {sIdx === 3 && (
                  <section className="px-3.5 md:px-6 mt-5">
                    <button
                      type="button"
                      onClick={() => jumpToCategory("All")}
                      className="w-full rounded-2xl bg-gradient-to-r from-[#0B4D3C] via-[#136E56] to-[#0C831F] px-4 py-3.5 text-left flex items-center justify-between text-white shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[22px] font-black text-[#F6D48A] leading-none">
                          2026
                        </span>
                        <div>
                          <p className="text-[13px] font-black leading-tight">
                            Your Alwar grocery partner
                          </p>
                          <p className="text-[11px] text-white/85">
                            Fast 10-minute doorstep delivery ? Zero hassle
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#F6D48A] shrink-0" />
                    </button>
                  </section>
                )}
              </React.Fragment>
            ))}

            {/* === STORES IN SPOTLIGHT (EXACT SCREENSHOT 5) === */}
            <section className="px-3.5 md:px-6 mt-6">
              <h2 className="text-[18px] md:text-[22px] font-black text-[#0F172A] mb-3">
                Stores in spotlight
              </h2>
              <div className="grid grid-cols-4 gap-2.5 md:gap-3.5">
                {SPOTLIGHT_STORES.map((st) => (
                  <button
                    key={st.title}
                    type="button"
                    onClick={() => jumpToCategory(st.cat)}
                    className={`${st.bg} rounded-2xl p-2 flex flex-col justify-between text-left border border-[#E2EAE6] overflow-hidden min-h-[126px] md:min-h-[170px]`}
                  >
                    <p className="text-[11px] md:text-sm font-black text-[#0B4D3C] leading-tight">
                      {st.title}
                    </p>
                    <div className="w-full aspect-square mt-1 rounded-xl overflow-hidden flex items-center justify-center">
                      <img src={st.img} alt={st.title} className="w-full h-full object-contain" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* === PICKS FOR YOUR LIFESTYLE (EXACT SCREENSHOT 5) === */}
            <section className="px-3.5 md:px-6 mt-6">
              <h2 className="text-[18px] md:text-[22px] font-black text-[#0F172A] mb-3">
                Picks for your lifestyle
              </h2>
              <div className="grid grid-cols-4 md:grid-cols-8 gap-2.5 md:gap-3.5">
                {LIFESTYLE_PICKS.map((st) => (
                  <button
                    key={st.title}
                    type="button"
                    onClick={() => jumpToCategory(st.cat)}
                    className={`${st.bg} rounded-2xl p-2 flex flex-col justify-between text-left border border-[#E2EAE6] overflow-hidden min-h-[120px] md:min-h-[150px]`}
                  >
                    <p className="text-[10.5px] font-black text-[#0F172A] leading-tight">
                      {st.title}
                    </p>
                    <div className="w-full aspect-square mt-1 rounded-lg overflow-hidden flex items-center justify-center">
                      <img src={st.img} alt={st.title} className="w-full h-full object-contain" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* === 3-COLUMN PRODUCT SECTIONS (EXACT SCREENSHOT 6) === */}
            {Object.entries(productsByCategory)
              .slice(0, 6)
              .map(([cat, list]) => (
                <section key={cat} className="px-3.5 md:px-6 mt-7">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[18px] md:text-[22px] font-black text-[#0F172A]">
                      {cat}
                    </h2>
                    <button
                      type="button"
                      onClick={() => jumpToCategory(cat)}
                      className="text-[12px] font-extrabold text-[#0B4D3C] flex items-center gap-0.5"
                    >
                      <span>see all</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 md:gap-4">
                    {list.slice(0, 6).map((p) => (
                      <ProductCard
                        key={p.id}
                        item={p}
                        qty={cart[p.id]?.qty || 0}
                        onAdd={addToCart}
                        onRemove={removeFromCart}
                        onOpen={setActiveProduct}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => jumpToCategory(cat)}
                    className="w-full mt-3.5 py-2.5 rounded-2xl bg-[#EDF5F1] border border-[#DCE8E2] flex items-center justify-center gap-2.5 text-[12.5px] font-extrabold text-[#0B4D3C] hover:bg-[#E2EFE8] transition"
                  >
                    <span className="flex -space-x-2">
                      {list.slice(0, 3).map((ci) => {
                        const s = getProductImage(ci);
                        return (
                          <span
                            key={ci.id}
                            className="w-6 h-6 rounded-full bg-white border border-[#DCE8E2] overflow-hidden flex items-center justify-center"
                          >
                            {s ? (
                              <img src={s} alt="" className="w-full h-full object-contain p-0.5" />
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-[#0C831F]/30" />
                            )}
                          </span>
                        );
                      })}
                    </span>
                    <span>See all products</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </section>
              ))}

            {/* === SIGNATURE FOOTER (EXACT SCREENSHOT 7) === */}
            <footer className="px-5 md:px-6 mt-12 mb-6">
              <div className="max-w-7xl mx-auto">
                <p className="text-[38px] md:text-[52px] font-black leading-[1.05] text-[#CBD5D0] tracking-tight">
                  Alwar&apos;s last
                  <br />
                  minute app{" "}
                  <Heart className="inline-block w-8 h-8 md:w-10 md:h-10 fill-[#EF4444] text-[#EF4444] -mt-2" />
                </p>
                <div className="mt-6 pt-5 border-t border-[#E2EAE6] flex items-center justify-between text-[#94A3B8]">
                  <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="Zavik" className="w-9 h-9 rounded-lg object-contain bg-white border border-[#E2EAE6] p-0.5" />
                    <span className="text-lg font-black tracking-tight text-[#0B4D3C]/70">Zavik</span>
                  </div>
                  <span className="text-xs font-semibold">? 2026 Zavik ? Built for Alwar</span>
                </div>
              </div>
            </footer>
          </>
        )}
      </main>

      {/* === MOBILE FLOATING VIEW CART PILL (EXACT BLINKIT STYLE) === */}
      {totalItems > 0 && (
        <button
          type="button"
          onClick={() => setShowCheckout(true)}
          className="md:hidden fixed bottom-[76px] left-1/2 -translate-x-1/2 z-40 bg-[#0C831F] text-white rounded-full pl-2 pr-3 py-1.5 shadow-xl flex items-center gap-2.5 active:scale-95 transition border border-white/25"
        >
          <div className="flex -space-x-2">
            {cartItems.slice(0, 3).map((ci) => {
              const src = getProductImage(ci);
              return (
                <div
                  key={ci.id}
                  className="w-7 h-7 rounded-full bg-white border border-emerald-200 overflow-hidden flex items-center justify-center"
                >
                  {src ? (
                    <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#0C831F]/30" />
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-left leading-tight">
            <p className="text-[12.5px] font-black">View cart</p>
            <p className="text-[10.5px] text-white/90 font-bold">
              {totalItems} {totalItems === 1 ? "item" : "items"} ? ₹{totalAmount}
            </p>
          </div>
          <span className="w-7 h-7 rounded-full bg-black/15 flex items-center justify-center">
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      )}

      {/* === MOBILE FLOATING PILL BOTTOM NAV === */}
      <nav className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 bg-white/95 backdrop-blur border border-[#E2EAE6] rounded-full shadow-lg px-2 py-1.5 flex items-center justify-around">
        {[
          {
            label: "Home",
            Icon: Home,
            active: activeNav === "home" && selectedCategory === "All",
            onClick: () => {
              setActiveNav("home");
              setSelectedCategory("All");
              setSearch("");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            },
          },
          {
            label: "Order Again",
            Icon: ShoppingBag,
            active: activeNav === "reorder",
            onClick: () => {
              setActiveNav("reorder");
              setSearch("");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            },
          },
          {
            label: "Categories",
            Icon: LayoutGrid,
            active: activeNav === "categories",
            onClick: () => {
              setActiveNav("categories");
              setSearch("");
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            },
          },
          {
            label: "Print",
            Icon: Printer,
            active: false,
            onClick: () => jumpToCategory("Photo Print & Copy"),
          },
        ].map(({ label, Icon, active, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center justify-center px-3.5 py-1 rounded-full transition ${
              active
                ? "text-[#0B4D3C] bg-[#EDF5F1] font-black"
                : "text-[#475569] font-semibold"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">{label}</span>
          </button>
        ))}
      </nav>

      {/* === BLINKIT-STYLE MANUAL LOCATION PICKER SHEET === */}
      <LocationPickerSheet
        open={showLocationModal}
        activeLocation={location}
        hasGpsCoords={hasGpsCoords}
        detecting={detectingLoc}
        quickLocations={QUICK_LOCATIONS}
        savedAddresses={savedAddresses}
        onClose={() => setShowLocationModal(false)}
        onEnableGPS={detectGPS}
        onSelectAddress={(item) => {
          const nextList = upsertSavedAddress(item);
          setSavedAddresses(nextList);
          setLocation(item.address);
          try {
            localStorage.setItem("zavik_location", item.address);
            if (item.lat && item.lng) {
              localStorage.setItem(
                "zavik_location_coords",
                JSON.stringify({
                  label: item.address,
                  lat: item.lat,
                  lng: item.lng,
                  mapsUrl: item.mapsUrl || ("https://www.google.com/maps?q=" + item.lat + "," + item.lng),
                })
              );
              setHasGpsCoords(true);
            }
          } catch {}
          setShowLocationModal(false);
        }}
        onSaveNewAddress={(entry) => {
          const nextList = upsertSavedAddress(entry);
          setSavedAddresses(nextList);
          setLocation(entry.address);
          try {
            localStorage.setItem("zavik_location", entry.address);
          } catch {}
          setShowLocationModal(false);
        }}
        onDeleteAddress={(id) => {
          setSavedAddresses(removeSavedAddress(id));
        }}
      />

      {/* === BLINKIT-STYLE LOCATION PERMISSION POPUP === */}
      <LocationPermissionModal
        open={showLocationPrompt}
        detecting={detectingLoc}
        errorText={locError}
        onEnable={detectGPS}
        onManual={() => {
          setShowLocationPrompt(false);
          setLocError("");
          setShowLocationModal(true);
        }}
      />

      {/* === MULTI-IMAGE PRODUCT GALLERY MODAL === */}
      <ProductGalleryModal
        item={activeProduct}
        images={activeProduct ? getProductImages(activeProduct) : []}
        qty={activeProduct ? cart[activeProduct.id]?.qty || 0 : 0}
        onClose={() => setActiveProduct(null)}
        onAdd={addToCart}
        onRemove={removeFromCart}
      />
    </div>
  );
}
