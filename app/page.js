"use client";
import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import ProfileView from "./ProfileView";
import CheckoutView from "./CheckoutView";
import ProductGalleryModal from "./ProductGalleryModal";
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  ShoppingCart,
  User,
  Clock,
  Plus,
  Minus,
  Home,
  LayoutGrid,
  ShoppingBag,
  Sparkles,
  Leaf,
  Milk,
  Cookie,
  CupSoda,
  Brush,
  Flame,
  X,
  CheckCircle2,
  Navigation,
  ArrowLeft,
  Wallet,
  Heart,
} from "lucide-react";

function getProductImage(item) {
  if (item?.image_url && item.image_url.trim()) return item.image_url.trim();
  const n = (item?.name || "").toLowerCase();
  if (n.includes("आटा") || n.includes("atta")) return "/products/atta.jpg";
  if (n.includes("चावल") || n.includes("rice") || n.includes("basmati")) return "/products/rice.jpg";
  if (n.includes("बेसन") || n.includes("besan")) return "/products/besan.jpg";
  if (n.includes("सूजी") || n.includes("suji") || n.includes("rava") || n.includes("sooji")) return "/products/suji.jpg";
  if (n.includes("चाय") || n.includes("tea")) return "/products/tea.jpg";
  if (n.includes("चीनी") || n.includes("sugar")) return "/products/sugar.jpg";
  if (n.includes("कॉफी") || n.includes("coffee")) return "/products/coffee.jpg";
  if (n.includes("मैगी") || n.includes("maggi") || n.includes("noodle")) return "/products/noodles.jpg";
  if (n.includes("दूध") || n.includes("milk")) return "/products/milk.jpg";
  if (n.includes("बटर") || n.includes("butter")) return "/products/butter.jpg";
  if (n.includes("दही") || n.includes("dahi") || n.includes("curd")) return "/products/dahi.jpg";
  if (n.includes("पनीर") || n.includes("paneer")) return "/products/paneer.jpg";
  if (n.includes("घी") || n.includes("ghee")) return "/products/ghee.jpg";
  if (n.includes("सरसों") || n.includes("mustard")) return "/products/mustard-oil.jpg";
  if (n.includes("सोयाबीन") || n.includes("soybean") || n.includes("refined") || n.includes("sunflower")) return "/products/soybean-oil.jpg";
  if (n.includes("चना दाल") || n.includes("chana dal")) return "/products/chana-dal.jpg";
  if (n.includes("तूर") || n.includes("toor") || n.includes("arhar")) return "/products/toor-dal.jpg";
  if (n.includes("मूंग") || n.includes("moong")) return "/products/moong-dal.jpg";
  if (n.includes("राजमा") || n.includes("rajma")) return "/products/rajma.jpg";
  if (n.includes("अगरबत्ती") || n.includes("agarbatti")) return "/products/agarbatti.jpg";
  if (n.includes("कपूर") || n.includes("kapoor")) return "/products/kapoor.jpg";
  if (n.includes("बिस्कुट") || n.includes("biscuit") || n.includes("parle") || n.includes("oreo")) return "/products/biscuits.jpg";
  if (n.includes("चिप्स") || n.includes("chips") || n.includes("lay")) return "/products/chips.jpg";
  if (n.includes("भुजिया") || n.includes("bhujia") || n.includes("namkeen")) return "/products/bhujia.jpg";
  if (n.includes("नमक") || n.includes("salt")) return "/products/salt.jpg";
  if (n.includes("धनिया") || n.includes("dhania")) return "/products/dhania.jpg";
  if (n.includes("लाल मिर्च") || n.includes("lal mirch") || n.includes("mirch")) return "/products/mirch.jpg";
  if (n.includes("जीरा") || n.includes("jeera")) return "/products/jeera.jpg";
  if (n.includes("हल्दी") || n.includes("haldi")) return "/products/haldi.jpg";
  if (n.includes("डिटॉल") || n.includes("dettol") || n.includes("soap") || n.includes("साबुन")) return "/products/soap.jpg";
  if (n.includes("विम") || n.includes("vim") || n.includes("dishwash")) return "/products/dishwash.jpg";
  if (n.includes("सर्फ") || n.includes("surf") || n.includes("detergent") || n.includes("ariel") || n.includes("tide")) return "/products/detergent.jpg";
  return "";
}

function getProductImages(item) {
  const arr = Array.isArray(item?.images) ? item.images.filter(Boolean) : [];
  if (arr.length > 0) return arr;
  const single = getProductImage(item);
  return single ? [single] : [];
}

const MOBILE_TABS = [
  { label: "All", cat: "All", Icon: Sparkles },
  { label: "Fresh", cat: "Vegetables & Fruits", Icon: Leaf },
  { label: "Dairy", cat: "Dairy & Bread", Icon: Milk },
  { label: "Snacks", cat: "Snacks & Namkeen", Icon: Cookie },
  { label: "Drinks", cat: "Drinks & Juices", Icon: CupSoda },
  { label: "Care", cat: "Bath & Body", Icon: Brush },
  { label: "Pooja", cat: "Spiritual Needs", Icon: Flame },
];

const BESTSELLERS = [
  {
    name: "Dairy & Bread",
    more: "+22 more",
    cat: "Dairy & Bread",
    imgs: ["/products/milk.jpg", "/products/butter.jpg", "/products/dahi.jpg", "/products/paneer.jpg"],
  },
  {
    name: "Chips & Namkeen",
    more: "+48 more",
    cat: "Snacks & Namkeen",
    imgs: ["/products/chips.jpg", "/products/bhujia.jpg", "/products/noodles.jpg", "/products/biscuits.jpg"],
  },
  {
    name: "Vegetables & Fruits",
    more: "+36 more",
    cat: "Vegetables & Fruits",
    imgs: ["/categories/veg-fruits.jpg", "/categories/dry-fruits.jpg", "/products/dhania.jpg", "/products/mirch.jpg"],
  },
  {
    name: "Bakery & Biscuits",
    more: "+30 more",
    cat: "Snacks & Namkeen",
    imgs: ["/products/biscuits.jpg", "/categories/sweets-chocolates.jpg", "/products/noodles.jpg", "/products/butter.jpg"],
  },
  {
    name: "Oil, Ghee & Masala",
    more: "+54 more",
    cat: "Oil, Ghee & Masala",
    imgs: ["/products/mustard-oil.jpg", "/products/soybean-oil.jpg", "/products/ghee.jpg", "/products/haldi.jpg"],
  },
  {
    name: "Drinks & Juices",
    more: "+42 more",
    cat: "Drinks & Juices",
    imgs: ["/categories/drinks-juices.jpg", "/products/tea.jpg", "/products/coffee.jpg", "/categories/ice-creams.jpg"],
  },
];

const DESKTOP_CATEGORIES = [
  { name: "Vegetables & Fruits", img: "/categories/veg-fruits.jpg" },
  { name: "Dairy & Bread", img: "/products/milk.jpg" },
  { name: "Atta, Rice & Dal", img: "/products/atta.jpg" },
  { name: "Oil, Ghee & Masala", img: "/products/mustard-oil.jpg" },
  { name: "Snacks & Namkeen", img: "/products/chips.jpg" },
  { name: "Drinks & Juices", img: "/categories/drinks-juices.jpg" },
  { name: "Tea, Coffee & Breakfast", img: "/products/tea.jpg" },
  { name: "Sweets & Chocolates", img: "/categories/sweets-chocolates.jpg" },
  { name: "Ice Creams", img: "/categories/ice-creams.jpg" },
  { name: "Sauces & Spreads", img: "/categories/sauces-spreads.jpg" },
  { name: "Dry Fruits & Cereals", img: "/categories/dry-fruits.jpg" },
  { name: "Bath & Body", img: "/products/soap.jpg" },
  { name: "Hair", img: "/categories/hair-care.jpg" },
  { name: "Skin & Face Care", img: "/categories/skin-face.jpg" },
  { name: "Cleaners & Household", img: "/products/detergent.jpg" },
  { name: "Baby Care", img: "/categories/baby-care.jpg" },
  { name: "Pet Store", img: "/categories/pet-store.jpg" },
  { name: "Electronics", img: "/categories/electronics.jpg" },
  { name: "Stationery & Toys", img: "/categories/stationery-toys.jpg" },
  { name: "Spiritual Needs", img: "/products/agarbatti.jpg" },
];

const CATEGORY_SECTIONS = [
  {
    title: "Grocery & Kitchen",
    items: [
      { name: "Vegetables & Fruits", img: "/categories/veg-fruits.jpg" },
      { name: "Atta, Rice & Dal", img: "/products/atta.jpg" },
      { name: "Oil, Ghee & Masala", img: "/products/mustard-oil.jpg" },
      { name: "Dairy & Bread", img: "/products/milk.jpg" },
      { name: "Dry Fruits & Cereals", img: "/categories/dry-fruits.jpg" },
      { name: "Kitchen & Appliances", img: "/categories/kitchenware.jpg" },
      { name: "Kids Corner", img: "/categories/kids-corner.jpg" },
      { name: "Spiritual Needs", img: "/products/agarbatti.jpg" },
    ],
  },
  {
    title: "Snacks & Drinks",
    items: [
      { name: "Snacks & Namkeen", img: "/products/chips.jpg" },
      { name: "Sweets & Chocolates", img: "/categories/sweets-chocolates.jpg" },
      { name: "Drinks & Juices", img: "/categories/drinks-juices.jpg" },
      { name: "Tea, Coffee & Breakfast", img: "/products/tea.jpg" },
      { name: "Sauces & Spreads", img: "/categories/sauces-spreads.jpg" },
      { name: "Ice Creams", img: "/categories/ice-creams.jpg" },
      { name: "Paan Wala", img: "/categories/paan-corner.jpg" },
      { name: "Photo Print & Copy", img: "/categories/photo-print.jpg" },
    ],
  },
  {
    title: "Personal Care & Household",
    items: [
      { name: "Bath & Body", img: "/products/soap.jpg" },
      { name: "Hair", img: "/categories/hair-care.jpg" },
      { name: "Skin & Face Care", img: "/categories/skin-face.jpg" },
      { name: "Baby Care", img: "/categories/baby-care.jpg" },
      { name: "Cleaners & Household", img: "/products/detergent.jpg" },
      { name: "Pet Store", img: "/categories/pet-store.jpg" },
      { name: "Electronics", img: "/categories/electronics.jpg" },
      { name: "Stationery & Toys", img: "/categories/stationery-toys.jpg" },
    ],
  },
];

const QUICK_LOCATIONS = [
  "Basant Vihar, Alwar",
  "Scheme 10, Alwar",
  "Aazad Nagar, Alwar",
  "Shanti Kunj, Alwar",
  "Malviya Nagar, Alwar",
  "Kala Kuan, Alwar",
];

function ProductCard({ item, qty, onAdd, onRemove, onOpen }) {
  const img = getProductImage(item);
  const mrp = Number(item.mrp || 0);
  const price = Number(item.selling_price || 0);
  const discount = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return (
    <div className="bg-white rounded-xl border border-[#E6ECE9] p-2.5 flex flex-col justify-between relative hover:border-[#0B4D3C]/40 hover:shadow-[0_4px_14px_rgba(11,77,60,0.08)] transition h-full">
      {discount > 0 && (
        <span className="absolute top-2 left-2 bg-[#0B4D3C] text-[#F6D48A] text-[9px] font-extrabold px-1.5 py-0.5 rounded z-10 leading-none">
          {discount}% OFF
        </span>
      )}

      <div
        onClick={() => onOpen(item)}
        className="h-28 sm:h-32 w-full flex items-center justify-center overflow-hidden rounded-lg bg-[#FAFDFB] cursor-pointer mb-2"
      >
        {img ? (
          <img
            src={img}
            alt={item.name}
            className="h-full w-full object-contain p-1.5 transition-transform duration-200 hover:scale-105"
          />
        ) : (
          <span className="text-3xl opacity-40">🛒</span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between">
        <div>
          <span className="inline-flex items-center gap-1 bg-[#EDF5F1] text-[#0B4D3C] text-[9px] font-extrabold px-1.5 py-0.5 rounded mb-1.5">
            <Clock className="w-2.5 h-2.5" /> 10 MINS
          </span>
          <h3
            onClick={() => onOpen(item)}
            className="text-[12.5px] font-bold text-[#0F172A] line-clamp-2 leading-snug cursor-pointer min-h-[34px]"
          >
            {item.name}
          </h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">{item.unit}</p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-1">
          <div className="leading-tight">
            <p className="text-[13px] font-extrabold text-[#0F172A]">₹{price}</p>
            {mrp > price && (
              <p className="text-[10.5px] text-[#94A3B8] line-through">₹{mrp}</p>
            )}
          </div>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="border border-[#0C831F] bg-[#F2FBF4] text-[#0C831F] hover:bg-[#0C831F] hover:text-white px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold tracking-wide transition"
            >
              ADD
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-[#0C831F] text-white px-2 py-1.5 rounded-lg shadow-xs">
              <button type="button" onClick={() => onRemove(item.id)} aria-label="Remove">
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-[11px] font-extrabold min-w-[12px] text-center">{qty}</span>
              <button type="button" onClick={() => onAdd(item)} aria-label="Add">
                <Plus className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState("");
  const SEARCH_TERMS = ['"rice"', '"milk"', '"chips"', '"bread"', '"paneer"', '"atta"', '"butter"', '"sugar"'];
  const [searchIdx, setSearchIdx] = useState(0);

  const [activeNav, setActiveNav] = useState("home"); // home | reorder | categories
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showCheckout, setShowCheckout] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [customAddr, setCustomAddr] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);

  const [selectedLoc, setSelectedLoc] = useState({ label: "Basant Vihar, Alwar" });
  const [userName, setUserName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userPhoto, setUserPhoto] = useState("");
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const t = setInterval(() => setSearchIdx((i) => (i + 1) % 8), 2200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem("zavik_loc");
      if (savedLoc) setSelectedLoc(JSON.parse(savedLoc));
      const savedUser = localStorage.getItem("zavik_user");
      if (savedUser) {
        const u = JSON.parse(savedUser);
        setUserName(u.name || "");
        setUserPhone(u.phone || "");
      }
      const savedPhoto = localStorage.getItem("zavik_photo");
      if (savedPhoto) setUserPhoto(savedPhoto);
      const savedCart = localStorage.getItem("zavik_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedTheme = localStorage.getItem("zavik_theme");
      if (savedTheme) setTheme(savedTheme);
    } catch {}
    fetchProducts();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("zavik_cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  async function fetchProducts() {
    setFetching(true);
    const { data } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setProducts(data.filter((p) => p.in_stock !== false));
    setFetching(false);
  }

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: { ...item, qty: existing ? existing.qty + 1 : 1 },
      };
    });
  }

  function removeFromCart(id) {
    setCart((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      if (existing.qty <= 1) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: { ...existing, qty: existing.qty - 1 } };
    });
  }

  function openCategory(cat) {
    setSelectedCategory(cat);
    setActiveNav("home");
    setSearch("");
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function saveLocation(label, lat = null, lng = null) {
    const obj = { label, lat, lng };
    setSelectedLoc(obj);
    try {
      localStorage.setItem("zavik_loc", JSON.stringify(obj));
    } catch {}
    setShowLocationModal(false);
    setCustomAddr("");
  }

  function detectGPS() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const a = data.address || {};
          const short = [a.suburb || a.neighbourhood || a.road, a.city || a.town || "Alwar"]
            .filter(Boolean)
            .join(", ");
          saveLocation(short || "Current Location", latitude, longitude);
        } catch {
          saveLocation("Current GPS Location", latitude, longitude);
        }
      },
      () => alert("Please allow location permission")
    );
  }

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const totalItems = cartItems.reduce((s, c) => s + (c.qty || 0), 0);
  const totalAmount = cartItems.reduce(
    (s, c) => s + Number(c.selling_price || 0) * (c.qty || 0),
    0
  );

  const locText =
    typeof selectedLoc === "string"
      ? selectedLoc
      : selectedLoc?.label || "Alwar, Rajasthan";

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q);
      const matchCat =
        selectedCategory === "All" ||
        (p.category || "").toLowerCase() === selectedCategory.toLowerCase();
      return matchSearch && matchCat;
    });
  }, [products, search, selectedCategory]);

  const categoryRows = useMemo(() => {
    const map = {};
    for (const p of products) {
      const c = p.category || "Essentials";
      if (!map[c]) map[c] = [];
      map[c].push(p);
    }
    return Object.entries(map)
      .filter(([, arr]) => arr.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 8);
  }, [products]);

  if (showProfile) {
    return (
      <ProfileView
        onBack={() => setShowProfile(false)}
        userPhoto={userPhoto}
        onPhotoChange={(src) => {
          setUserPhoto(src);
          try { localStorage.setItem("zavik_photo", src); } catch {}
        }}
        userName={userName}
        userPhone={userPhone}
        onSaveUser={(name, phone) => {
          setUserName(name);
          setUserPhone(phone);
          try { localStorage.setItem("zavik_user", JSON.stringify({ name, phone })); } catch {}
        }}
        selectedLoc={selectedLoc}
        onOpenLocation={() => {
          setShowProfile(false);
          setShowLocationModal(true);
        }}
        onOpenParchi={() => {
          setShowProfile(false);
          setShowCheckout(true);
        }}
        theme={theme}
        onThemeChange={(t) => {
          setTheme(t);
          try { localStorage.setItem("zavik_theme", t); } catch {}
        }}
      />
    );
  }

  if (showCheckout) {
    return (
      <CheckoutView
        cart={cart}
        products={products}
        onAdd={addToCart}
        onRemove={removeFromCart}
        onBack={() => setShowCheckout(false)}
        onOpenSearch={() => setShowCheckout(false)}
        onOpenLocation={() => {
          setShowCheckout(false);
          setShowLocationModal(true);
        }}
        onOrderSuccess={() => {
          setCart({});
          setShowCheckout(false);
          setOrderSuccess(true);
        }}
        getProductImage={getProductImage}
        selectedLoc={selectedLoc}
        userName={userName}
        userPhone={userPhone}
      />
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-5">
        <div className="bg-white rounded-3xl border border-[#E6ECE9] p-8 max-w-sm w-full text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#0C831F] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0F172A]">Order Confirmed!</h1>
          <p className="text-sm text-[#64748B] mt-1.5">
            Your Zavik order is confirmed and will arrive in about 10 minutes.
          </p>
          <button
            type="button"
            onClick={() => {
              setOrderSuccess(false);
              openCategory("All");
            }}
            className="mt-6 w-full bg-[#0C831F] hover:bg-[#096d19] text-white font-extrabold text-sm py-3 rounded-xl"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const isHomeDefault = activeNav === "home" && !search && selectedCategory === "All";

  return (
    <div className="min-h-screen bg-white text-[#0F172A] pb-24 md:pb-8">
      {/* === DESKTOP STICKY WHITE HEADER (EXACT VIDEO LAYOUT, ZAVIK SIGNATURE COLORS) === */}
      <header className="hidden md:block sticky top-0 z-40 bg-white border-b border-[#E6ECE9]">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#0B4D3C] via-[#15755B] to-[#E6B84C]" />
        <div className="max-w-7xl mx-auto px-6 h-[78px] flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 shrink-0">
            <button
              type="button"
              onClick={() => openCategory("All")}
              className="text-3xl font-black tracking-tight text-[#0B4D3C]"
            >
              zav<span className="text-[#0C831F]">ik</span>
            </button>
            <div className="w-px h-9 bg-[#E6ECE9]" />
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="text-left"
            >
              <p className="text-[16px] font-extrabold text-[#0F172A] leading-tight">
                Delivery in 10 minutes
              </p>
              <p className="text-[12.5px] text-[#475569] flex items-center gap-1 max-w-[230px]">
                <span className="truncate">{locText}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </p>
            </button>
          </div>

          <div className="flex-1 max-w-2xl relative">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value) setActiveNav("home");
              }}
              placeholder={`Search ${SEARCH_TERMS[searchIdx]}`}
              className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#F4F7F5] border border-[#E2EAE6] text-[13.5px]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="text-[14.5px] font-bold text-[#1E293B] hover:text-[#0B4D3C] flex items-center gap-2"
            >
              {userPhoto ? (
                <img src={userPhoto} alt="" className="w-8 h-8 rounded-full object-cover border" />
              ) : (
                <User className="w-5 h-5" />
              )}
              <span>{userName ? userName.split(" ")[0] : "Login"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className={`h-12 px-4 rounded-xl font-extrabold text-[13px] flex items-center gap-2.5 transition ${
                totalItems > 0
                  ? "bg-[#0B4D3C] hover:bg-[#083a2d] text-white"
                  : "bg-[#EEF2F0] text-[#64748B] hover:bg-[#E2E8E5]"
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 ? (
                <div className="text-left leading-tight">
                  <p className="text-[10.5px] opacity-90">{totalItems} items</p>
                  <p className="text-[13px] font-black">₹{totalAmount}</p>
                </div>
              ) : (
                <span>My Cart</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* === MOBILE APP HEADER (EXACT MOBILE VIDEO STRUCTURE, ZAVIK EMERALD-TEAL THEME) === */}
      <header className="md:hidden sticky top-0 z-40 bg-gradient-to-b from-[#0B4D3C] via-[#0F5D48] to-[#136E56] text-white shadow-xs">
        <div className="px-3.5 pt-3 pb-2.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="text-left min-w-0"
            >
              <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#F6D48A]">
                zavik in
              </p>
              <p className="text-2xl font-black leading-none tracking-tight mt-0.5">
                10 minutes
              </p>
              <p className="text-[11px] font-semibold text-emerald-50/90 flex items-center gap-1 mt-1 truncate max-w-[235px]">
                <span className="font-extrabold">HOME</span> - <span className="truncate">{locText}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </p>
            </button>

            <div className="flex items-center gap-2 shrink-0 pt-1">
              <div className="h-9 px-2.5 rounded-full bg-white/15 border border-white/20 flex items-center gap-1 text-[11px] font-extrabold">
                <Wallet className="w-3.5 h-3.5 text-[#F6D48A]" /> ₹0
              </div>
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                className="w-9 h-9 rounded-full bg-white text-[#0B4D3C] flex items-center justify-center overflow-hidden shadow-xs"
              >
                {userPhoto ? (
                  <img src={userPhoto} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value) setActiveNav("home");
              }}
              placeholder={`Search ${SEARCH_TERMS[searchIdx]}`}
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-white text-[#0F172A] text-[13px] placeholder:text-[#64748B] shadow-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Icon Category Tabs (Exact Mobile Video) */}
        {activeNav === "home" && !search && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-2 pt-0.5">
            {MOBILE_TABS.map(({ label, cat, Icon }) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => openCategory(cat)}
                  className={`flex flex-col items-center justify-center min-w-[58px] px-2 pt-1.5 pb-2 border-b-[3px] transition shrink-0 ${
                    active
                      ? "border-[#F6D48A] text-[#F6D48A]"
                      : "border-transparent text-emerald-50/85"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10.5px] font-bold mt-1">{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* === MAIN CONTENT === */}
      <main className="max-w-7xl mx-auto">
        {activeNav === "categories" && !search ? (
          /* Categories Directory View (Matches Mobile Video 00:54 - 01:02) */
          <div className="px-3 md:px-6 py-5 space-y-6">
            <h1 className="text-xl font-black text-[#0F172A]">All Categories</h1>
            {CATEGORY_SECTIONS.map((sec) => (
              <section key={sec.title}>
                <h2 className="text-base md:text-lg font-extrabold text-[#0F172A] mb-3">
                  {sec.title}
                </h2>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-2.5 md:gap-3.5">
                  {sec.items.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => openCategory(cat.name)}
                      className="flex flex-col items-center text-center group"
                    >
                      <div className="w-full aspect-square rounded-2xl bg-[#EDF5F1] border border-[#DFECE5] group-hover:border-[#0B4D3C] p-1.5 flex items-center justify-center overflow-hidden transition">
                        <img
                          src={cat.img}
                          alt={cat.name}
                          className="w-full h-full object-contain mix-blend-multiply"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#1E293B] leading-tight mt-1.5 line-clamp-2">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : activeNav === "reorder" && !search ? (
          /* Order Again View (Matches Mobile Video 00:48 - 00:53) */
          <div className="px-3 md:px-6 py-5 space-y-5">
            <div className="rounded-2xl bg-gradient-to-r from-[#0B4D3C] to-[#15755B] p-5 text-white flex items-center justify-between gap-4">
              <div>
                <h1 className="text-lg font-black">Reordering will be easy</h1>
                <p className="text-xs text-emerald-50/90 mt-1">
                  Quickly add your everyday favourites again in one tap.
                </p>
              </div>
              <ShoppingBag className="w-10 h-10 text-[#F6D48A] shrink-0" />
            </div>

            <section>
              <h2 className="text-base md:text-lg font-extrabold text-[#0F172A] mb-3">
                Bestsellers
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5 md:gap-3">
                {products.slice(0, 12).map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    qty={cart[item.id]?.qty || 0}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    onOpen={setActiveProduct}
                  />
                ))}
              </div>
            </section>
          </div>
        ) : search || selectedCategory !== "All" ? (
          /* Category / Search Results View */
          <section className="px-3 md:px-6 py-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => openCategory("All")}
                  className="p-1.5 rounded-full hover:bg-gray-100 shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg md:text-2xl font-black text-[#0F172A] truncate">
                  {search ? `Results for "${search}"` : selectedCategory}
                </h1>
                <span className="text-xs font-bold text-[#64748B] shrink-0">
                  ({filteredProducts.length})
                </span>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-[#F8FAFC] rounded-2xl border border-[#E6ECE9]">
                <p className="text-base font-bold text-[#334155]">No items found</p>
                <button
                  type="button"
                  onClick={() => openCategory("All")}
                  className="mt-3 text-sm font-extrabold text-[#0C831F] underline"
                >
                  View all products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 md:gap-3">
                {filteredProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    qty={cart[item.id]?.qty || 0}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    onOpen={setActiveProduct}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          /* === UNIFIED HOME VIEW === */
          <div className="space-y-6 md:space-y-8">
            {/* MOBILE WELCOME BANNER (Exact Mobile Video, Zavik Emerald+Gold Theme) */}
            <div className="md:hidden bg-gradient-to-b from-[#136E56] via-[#0F5D48] to-[#0B4D3C] text-center py-4 px-4 select-none">
              <div className="inline-flex items-center gap-2.5 text-[#F6D48A]">
                <span className="text-xs opacity-75">◆</span>
                <span className="text-2xl font-black tracking-[0.16em]">WELCOME</span>
                <span className="text-xs opacity-75">◆</span>
              </div>
              <p className="text-[11px] font-semibold text-emerald-50/85 mt-0.5">
                Fresh groceries delivered in 10 minutes
              </p>
            </div>

            {/* DESKTOP HERO + 3 PROMO CARDS (Exact Desktop Video) */}
            <div className="hidden md:block px-6 pt-5 space-y-4">
              <div
                onClick={() => openCategory("Vegetables & Fruits")}
                className="relative rounded-2xl overflow-hidden cursor-pointer shadow-xs group h-[250px] w-full bg-[#064E2E]"
              >
                <img
                  src="/banners/hero-grocery.jpg"
                  alt="Stock up on daily essentials"
                  className="w-full h-full object-cover object-right group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B4D3C]/95 via-[#0B4D3C]/70 to-transparent flex flex-col justify-center px-12 max-w-[56%]">
                  <h1 className="text-4xl lg:text-5xl font-black text-white leading-[1.06] tracking-tight">
                    Stock up on daily essentials
                  </h1>
                  <p className="text-base text-emerald-50/95 font-medium mt-3 leading-snug">
                    Get farm-fresh goodness &amp; daily groceries delivered in 10 minutes
                  </p>
                  <span className="mt-5 inline-flex w-fit bg-white text-[#0B4D3C] font-extrabold text-sm px-6 py-2.5 rounded-lg shadow-xs">
                    Shop Now
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    title: "Pharmacy at your doorstep!",
                    sub: "Personal care, balms & essentials",
                    img: "/banners/promo-pharmacy.jpg",
                    btnCls: "bg-white text-[#0B4D3C]",
                    textCls: "text-white",
                    subCls: "text-teal-50/95",
                    bg: "bg-[#00A896]",
                    cat: "Bath & Body",
                  },
                  {
                    title: "Pet care supplies at your door",
                    sub: "Food, treats, toys & more",
                    img: "/banners/promo-pet.jpg",
                    btnCls: "bg-[#0B4D3C] text-white",
                    textCls: "text-[#0F172A]",
                    subCls: "text-[#334155]",
                    bg: "bg-[#FFC933]",
                    cat: "Pet Store",
                  },
                  {
                    title: "No time for a diaper run?",
                    sub: "Get baby care essentials",
                    img: "/banners/promo-baby.jpg",
                    btnCls: "bg-[#0B4D3C] text-white",
                    textCls: "text-[#0F172A]",
                    subCls: "text-[#475569]",
                    bg: "bg-[#E8F2F8]",
                    cat: "Baby Care",
                  },
                ].map((card) => (
                  <button
                    key={card.title}
                    type="button"
                    onClick={() => openCategory(card.cat)}
                    className={`relative rounded-2xl overflow-hidden text-left h-[175px] ${card.bg} group shadow-xs`}
                  >
                    <img
                      src={card.img}
                      alt={card.title}
                      className="w-full h-full object-cover object-right group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 flex flex-col justify-between p-5 max-w-[60%]">
                      <div>
                        <h3 className={`text-[18px] font-black leading-tight ${card.textCls}`}>
                          {card.title}
                        </h3>
                        <p className={`text-[11.5px] font-medium mt-1 leading-snug ${card.subCls}`}>
                          {card.sub}
                        </p>
                      </div>
                      <span className={`inline-flex w-fit text-[11.5px] font-extrabold px-4 py-1.5 rounded-lg shadow-xs ${card.btnCls}`}>
                        Order Now
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* DESKTOP 10-COLUMN CATEGORY GRID (Exact Desktop Video) */}
            <section className="hidden md:block px-6">
              <div className="grid grid-cols-10 gap-3">
                {DESKTOP_CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => openCategory(cat.name)}
                    className="flex flex-col items-center text-center group"
                  >
                    <div className="w-full aspect-square rounded-2xl bg-[#EDF5F1] border border-transparent group-hover:border-[#0B4D3C] p-1.5 flex items-center justify-center overflow-hidden transition">
                      <img
                        src={cat.img}
                        alt={cat.name}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <span className="text-[11.5px] font-bold text-[#1E293B] leading-tight mt-1.5 line-clamp-2">
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* MOBILE BESTSELLERS 3x2 COLLAGE GRID (Exact Mobile Video) */}
            <section className="md:hidden px-3">
              <h2 className="text-lg font-black text-[#0F172A] mb-3">Bestsellers</h2>
              <div className="grid grid-cols-3 gap-2.5">
                {BESTSELLERS.map((card) => (
                  <button
                    key={card.name}
                    type="button"
                    onClick={() => openCategory(card.cat)}
                    className="bg-[#EDF5F1] rounded-2xl p-1.5 flex flex-col items-center text-center active:scale-[0.98] transition"
                  >
                    <div className="relative w-full">
                      <div className="grid grid-cols-2 gap-1">
                        {card.imgs.map((src, idx) => (
                          <div
                            key={idx}
                            className="aspect-square bg-white rounded-lg overflow-hidden flex items-center justify-center p-0.5"
                          >
                            <img src={src} alt="" className="w-full h-full object-contain" />
                          </div>
                        ))}
                      </div>
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white text-[#0B4D3C] text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-xs border border-[#DFECE5] whitespace-nowrap">
                        {card.more}
                      </span>
                    </div>
                    <span className="text-[11px] font-extrabold text-[#0F172A] leading-tight mt-3.5 mb-1 line-clamp-2 min-h-[28px] flex items-center justify-center">
                      {card.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* MOBILE ZAVIK SPOTLIGHT BANNER (Replaces Christmas Banner in Video) */}
            <div className="md:hidden mx-3 rounded-3xl bg-gradient-to-br from-[#0B4D3C] via-[#0F5D48] to-[#15755B] p-3.5 shadow-sm">
              <div className="flex items-center justify-between mb-3 px-0.5">
                <div>
                  <p className="text-[9.5px] font-extrabold tracking-[0.18em] uppercase text-[#F6D48A]">
                    ZAVIK SPOTLIGHT
                  </p>
                  <h3 className="text-sm font-black text-white">Daily Essentials, Fast</h3>
                </div>
                <span className="text-[10px] font-extrabold bg-white/15 text-white px-2.5 py-1 rounded-full">
                  10 min
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { name: "Fresh Picks", img: "/categories/veg-fruits.jpg", cat: "Vegetables & Fruits" },
                  { name: "Daily Ration", img: "/products/atta.jpg", cat: "Atta, Rice & Dal" },
                  { name: "Snacks Time", img: "/products/chips.jpg", cat: "Snacks & Namkeen" },
                  { name: "Kids Corner", img: "/categories/kids-corner.jpg", cat: "Kids Corner" },
                ].map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => openCategory(c.cat)}
                    className="bg-[#FFFDF7] rounded-2xl p-1.5 flex flex-col items-center text-center border border-[#E7D8B1]/60"
                  >
                    <span className="text-[9px] font-extrabold text-[#0B4D3C] leading-tight min-h-[22px] flex items-center">
                      {c.name}
                    </span>
                    <div className="w-full aspect-square rounded-xl bg-white overflow-hidden p-1 mt-0.5">
                      <img src={c.img} alt="" className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* MOBILE CATEGORY SECTIONS (Exact Mobile Video) */}
            <div className="md:hidden px-3 space-y-6">
              {CATEGORY_SECTIONS.map((sec) => (
                <section key={sec.title}>
                  <h2 className="text-base font-black text-[#0F172A] mb-3">{sec.title}</h2>
                  <div className="grid grid-cols-4 gap-2.5">
                    {sec.items.map((cat) => (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => openCategory(cat.name)}
                        className="flex flex-col items-center text-center"
                      >
                        <div className="w-full aspect-square rounded-2xl bg-[#EDF5F1] border border-[#DFECE5] p-1.5 flex items-center justify-center overflow-hidden">
                          <img
                            src={cat.img}
                            alt={cat.name}
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        </div>
                        <span className="text-[10.5px] font-bold text-[#1E293B] leading-tight mt-1.5 line-clamp-2">
                          {cat.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* HORIZONTAL CATEGORY PRODUCT CAROUSELS (BOTH DESKTOP & MOBILE) */}
            <div className="px-3 md:px-6 space-y-7">
              {fetching ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-56 rounded-xl bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : (
                categoryRows.map(([catName, items]) => (
                  <section key={catName}>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg md:text-[22px] font-black text-[#0F172A]">
                        {catName}
                      </h2>
                      <button
                        type="button"
                        onClick={() => openCategory(catName)}
                        className="text-xs md:text-sm font-extrabold text-[#0C831F] hover:underline"
                      >
                        see all
                      </button>
                    </div>
                    <div className="flex gap-2.5 md:gap-3 overflow-x-auto pb-2 no-scrollbar">
                      {items.slice(0, 10).map((item) => (
                        <div key={item.id} className="w-[156px] sm:w-[175px] md:w-[192px] shrink-0">
                          <ProductCard
                            item={item}
                            qty={cart[item.id]?.qty || 0}
                            onAdd={addToCart}
                            onRemove={removeFromCart}
                            onOpen={setActiveProduct}
                          />
                        </div>
                      ))}
                    </div>
                    {/* Mobile "See all products" strip */}
                    <button
                      type="button"
                      onClick={() => openCategory(catName)}
                      className="md:hidden mt-2 w-full py-2.5 rounded-xl bg-[#F4F7F5] border border-[#E2EAE6] text-xs font-extrabold text-[#0B4D3C] flex items-center justify-center gap-1.5"
                    >
                      See all products <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </section>
                ))
              )}
            </div>

            {/* MOBILE SIGNATURE WATERMARK FOOTER (Exact Mobile Video) */}
            <div className="md:hidden px-4 pt-6 pb-8 select-none">
              <p className="text-4xl font-black text-[#CBD5E1] leading-[1.05]">
                Alwar&apos;s last
                <br />
                minute app{" "}
                <Heart className="inline w-8 h-8 text-[#0B4D3C] fill-[#0B4D3C] -mt-1" />
              </p>
              <p className="text-lg font-black text-[#94A3B8] mt-3 tracking-tight">
                zav<span className="text-[#0C831F]">ik</span>
              </p>
            </div>
          </div>
        )}
      </main>

      {/* === DESKTOP FOOTER (Exact Desktop Video) === */}
      <footer className="hidden md:block border-t border-[#E6ECE9] bg-[#F8FAF9] mt-12">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-4 gap-8 text-sm">
          <div>
            <p className="text-2xl font-black text-[#0B4D3C]">
              zav<span className="text-[#0C831F]">ik</span>
            </p>
            <p className="text-xs text-[#64748B] mt-2 leading-relaxed">
              मिनटों में राशन, घर आंगन. Fast 10-minute doorstep grocery delivery in Alwar, Rajasthan.
            </p>
          </div>
          <div>
            <h4 className="font-extrabold text-[#0F172A] mb-2.5">Top Categories</h4>
            <ul className="space-y-1.5 text-xs text-[#475569]">
              {["Vegetables & Fruits", "Dairy & Bread", "Atta, Rice & Dal", "Oil, Ghee & Masala"].map((c) => (
                <li key={c}>
                  <button type="button" onClick={() => openCategory(c)} className="hover:text-[#0C831F]">
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-extrabold text-[#0F172A] mb-2.5">More Categories</h4>
            <ul className="space-y-1.5 text-xs text-[#475569]">
              {["Snacks & Namkeen", "Drinks & Juices", "Tea, Coffee & Breakfast", "Cleaners & Household"].map((c) => (
                <li key={c}>
                  <button type="button" onClick={() => openCategory(c)} className="hover:text-[#0C831F]">
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-extrabold text-[#0F172A] mb-2.5">Useful Links</h4>
            <ul className="space-y-1.5 text-xs text-[#475569]">
              <li><button type="button" onClick={() => { setActiveNav("categories"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-[#0C831F]">All Categories</button></li>
              <li><button type="button" onClick={() => { setActiveNav("reorder"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:text-[#0C831F]">Order Again</button></li>
              <li><button type="button" onClick={() => setShowCheckout(true)} className="hover:text-[#0C831F]">My Cart</button></li>
              <li><button type="button" onClick={() => setShowProfile(true)} className="hover:text-[#0C831F]">Account &amp; Orders</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E6ECE9] py-4 text-center text-xs text-[#64748B]">
          © 2026 Zavik • Built for Alwar
        </div>
      </footer>

      {/* === MOBILE FLOATING VIEW CART PILL (Exact Mobile Video) === */}
      {totalItems > 0 && (
        <button
          type="button"
          onClick={() => setShowCheckout(true)}
          className="md:hidden fixed bottom-[74px] left-1/2 -translate-x-1/2 z-40 bg-[#0B4D3C] text-white rounded-full pl-2.5 pr-3.5 py-2 shadow-xl flex items-center gap-2.5 active:scale-95 transition border border-[#F6D48A]/40"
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
                    <span className="text-[10px]">🛒</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-left leading-tight">
            <p className="text-xs font-black">View cart</p>
            <p className="text-[10px] text-[#F6D48A] font-bold">
              {totalItems} items • ₹{totalAmount}
            </p>
          </div>
          <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center">
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      )}

      {/* === MOBILE FLOATING PILL BOTTOM NAV (Exact Mobile Video) === */}
      <nav className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 bg-white/95 backdrop-blur border border-[#E2EAE6] rounded-full shadow-lg px-2 py-1.5 flex items-center justify-around">
        {[
          {
            label: "Home",
            Icon: Home,
            active: activeNav === "home",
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
            label: "Cart",
            Icon: ShoppingCart,
            active: false,
            onClick: () => setShowCheckout(true),
          },
        ].map(({ label, Icon, active, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center justify-center px-3 py-1 rounded-full transition ${
              active
                ? "text-[#0B4D3C] bg-[#EDF5F1] font-extrabold"
                : "text-[#64748B] font-semibold"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">{label}</span>
          </button>
        ))}
      </nav>

      {/* === LOCATION MODAL === */}
      {showLocationModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end md:items-center justify-center p-0 md:p-4"
          onClick={() => setShowLocationModal(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-3xl md:rounded-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">Change Location</h3>
              <button type="button" onClick={() => setShowLocationModal(false)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>

            <button
              type="button"
              onClick={detectGPS}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0C831F] text-white text-xs font-extrabold flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" /> Detect my location
            </button>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your area / street..."
                value={customAddr}
                onChange={(e) => setCustomAddr(e.target.value)}
                className="flex-1 border border-[#E2EAE6] rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => customAddr.trim() && saveLocation(customAddr.trim())}
                className="px-4 rounded-xl bg-[#0B4D3C] text-white text-xs font-extrabold"
              >
                Save
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-[#64748B] uppercase">Popular Areas</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => saveLocation(loc)}
                    className="px-3 py-1.5 rounded-full border border-[#E2EAE6] text-xs font-semibold text-[#334155] hover:border-[#0B4D3C] hover:text-[#0B4D3C] flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" /> {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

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
