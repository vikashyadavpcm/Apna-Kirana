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
  FileText,
  X,
  CheckCircle2,
  Navigation,
  ArrowLeft,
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

const QUICK_CATEGORIES = [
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
  { name: "Cleaners & Household", img: "/products/detergent.jpg" },
  { name: "Baby Care", img: "/categories/baby-care.jpg" },
  { name: "Pet Store", img: "/categories/pet-store.jpg" },
  { name: "Electronics", img: "/categories/electronics.jpg" },
];

const ALL_CATEGORY_SECTIONS = [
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
    <div className="bg-white rounded-xl border border-[#E8ECEF] p-2.5 flex flex-col justify-between relative hover:border-[#0C831F]/40 hover:shadow-[0_4px_14px_rgba(15,23,42,0.06)] transition h-full">
      {discount > 0 && (
        <span className="absolute top-2 left-2 bg-[#2563EB] text-white text-[9.5px] font-extrabold px-1.5 py-0.5 rounded z-10 leading-none">
          {discount}% OFF
        </span>
      )}

      <div
        onClick={() => onOpen(item)}
        className="h-28 sm:h-32 w-full flex items-center justify-center overflow-hidden rounded-lg bg-white cursor-pointer mb-2"
      >
        {img ? (
          <img
            src={img}
            alt={item.name}
            className="h-full w-full object-contain p-1.5 transition-transform duration-200 hover:scale-105"
          />
        ) : (
          <span className="text-3xl">📦</span>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between">
        <div>
          <span className="inline-flex items-center gap-1 bg-[#F4F6F8] text-[#475569] text-[9px] font-extrabold px-1.5 py-0.5 rounded mb-1.5">
            <Clock className="w-2.5 h-2.5" /> 12 MINS
          </span>
          <h3
            onClick={() => onOpen(item)}
            className="text-[12.5px] font-bold text-[#1F2937] line-clamp-2 leading-snug cursor-pointer min-h-[34px]"
          >
            {item.name}
          </h3>
          <p className="text-[11px] text-[#6B7280] mt-1">{item.unit}</p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-1">
          <div className="leading-tight">
            <p className="text-[13px] font-extrabold text-[#111827]">₹{price}</p>
            {mrp > price && (
              <p className="text-[10.5px] text-[#9CA3AF] line-through">₹{mrp}</p>
            )}
          </div>

          {qty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="border border-[#0C831F] bg-[#F7FFF9] text-[#0C831F] hover:bg-[#0C831F] hover:text-white px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold tracking-wide transition"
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
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showCategoriesPage, setShowCategoriesPage] = useState(false);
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
      () => alert("Location permission allow karein")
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

  // Group products by category for Blinkit-style home carousels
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
        <div className="bg-white rounded-3xl border border-[#E8ECEF] p-8 max-w-sm w-full text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#0C831F] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-xl font-extrabold text-[#111827]">Order Confirmed!</h1>
          <p className="text-sm text-[#6B7280] mt-1.5">
            Aapka order mil gaya hai. Bas 12 minutes me aapke ghar pahunch jayega.
          </p>
          <button
            type="button"
            onClick={() => {
              setOrderSuccess(false);
              setSelectedCategory("All");
              setShowCategoriesPage(false);
            }}
            className="mt-6 w-full bg-[#0C831F] hover:bg-[#096d19] text-white font-bold text-sm py-3 rounded-xl"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111827] pb-24 md:pb-10">
      {/* === BLINKIT-GRADE STICKY WHITE HEADER === */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EEEEEE]">
        <div className="max-w-7xl mx-auto px-3 md:px-6 h-auto md:h-[82px] py-2.5 md:py-0 flex flex-wrap md:flex-nowrap items-center justify-between gap-2.5 md:gap-6">
          {/* Left: Brand + Delivery ETA */}
          <div className="flex items-center gap-3 md:gap-6 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setShowCategoriesPage(false);
                setSearch("");
              }}
              className="text-2xl md:text-3xl font-black tracking-tight text-[#0B4D3C] shrink-0"
            >
              zav<span className="text-[#0C831F]">ik</span>
            </button>

            <div className="hidden md:block w-px h-10 bg-[#EEEEEE]" />

            <button
              type="button"
              onClick={() => setShowLocationModal(true)}
              className="text-left min-w-0"
            >
              <p className="text-[13px] md:text-[16px] font-extrabold text-[#111827] leading-tight">
                Delivery in 12 minutes
              </p>
              <p className="text-[11px] md:text-[12.5px] text-[#4B5563] flex items-center gap-1 truncate max-w-[200px] md:max-w-[260px]">
                <span className="truncate">{locText}</span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </p>
            </button>
          </div>

          {/* Mobile Profile Icon (top right) */}
          <button
            type="button"
            onClick={() => setShowProfile(true)}
            className="md:hidden w-9 h-9 rounded-full border border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-center overflow-hidden shrink-0"
          >
            {userPhoto ? (
              <img src={userPhoto} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4 text-[#1F2937]" />
            )}
          </button>

          {/* Center: Clean Search Bar */}
          <div className="w-full md:flex-1 md:max-w-2xl relative">
            <Search className="w-4 h-4 text-[#374151] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (e.target.value) setShowCategoriesPage(false);
              }}
              placeholder='Search "atta", "milk", "chips", "paneer"...'
              className="w-full h-10 md:h-11 pl-10 pr-9 rounded-xl bg-[#F8F8F8] border border-[#E8E8E8] text-[13px] text-[#111827] placeholder:text-[#6B7280]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right: Desktop Profile + Signature Green Cart Button */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setShowProfile(true)}
              className="text-[15px] font-semibold text-[#363636] hover:text-[#0B4D3C] flex items-center gap-2"
            >
              {userPhoto ? (
                <img src={userPhoto} alt="" className="w-8 h-8 rounded-full object-cover border" />
              ) : (
                <User className="w-5 h-5" />
              )}
              <span>{userName ? userName.split(" ")[0] : "Account"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className={`h-12 px-4 rounded-lg font-extrabold text-[13.5px] flex items-center gap-2.5 transition ${
                totalItems > 0
                  ? "bg-[#0C831F] hover:bg-[#096d19] text-white"
                  : "bg-[#E5E7EB] text-[#6B7280] hover:bg-[#d1d5db]"
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 ? (
                <div className="text-left leading-tight">
                  <p className="text-[11px] font-bold">{totalItems} items</p>
                  <p className="text-[13px] font-extrabold">₹{totalAmount}</p>
                </div>
              ) : (
                <span>My Cart</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* === MAIN CONTENT === */}
      <main className="max-w-7xl mx-auto px-3 md:px-6">
        {showCategoriesPage && !search ? (
          /* All Categories Directory Page */
          <div className="py-5 space-y-7">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCategoriesPage(false)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-extrabold text-[#111827]">All Categories</h1>
            </div>

            {ALL_CATEGORY_SECTIONS.map((sec) => (
              <section key={sec.title}>
                <h2 className="text-lg font-extrabold text-[#111827] mb-3.5">{sec.title}</h2>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                  {sec.items.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.name);
                        setShowCategoriesPage(false);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex flex-col items-center text-center group"
                    >
                      <div className="w-full aspect-square rounded-2xl bg-[#EDF4F8] border border-transparent group-hover:border-[#0C831F] p-1.5 flex items-center justify-center overflow-hidden transition">
                        <img
                          src={cat.img}
                          alt={cat.name}
                          className="w-full h-full object-contain mix-blend-multiply"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#1F2937] leading-tight mt-1.5 line-clamp-2">
                        {cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : search || selectedCategory !== "All" ? (
          /* Search Results / Single Category Grid */
          <section className="py-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                  }}
                  className="p-1.5 rounded-full hover:bg-gray-100 shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-lg md:text-2xl font-extrabold text-[#111827] truncate">
                  {search ? `Results for "${search}"` : selectedCategory}
                </h1>
                <span className="text-xs font-bold text-[#6B7280] shrink-0">
                  ({filteredProducts.length})
                </span>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-[#F8FAFC] rounded-2xl border border-[#EEEEEE]">
                <p className="text-base font-bold text-[#374151]">No items found</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("All");
                  }}
                  className="mt-3 text-sm font-extrabold text-[#0C831F] underline"
                >
                  View all products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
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
          /* === BLINKIT-STYLE HOME PAGE === */
          <div className="py-4 md:py-5 space-y-6 md:space-y-8">
            {/* Hero Banner */}
            <div className="rounded-2xl md:rounded-3xl bg-gradient-to-r from-[#0B4D3C] via-[#106B53] to-[#1D8A5A] px-5 py-6 md:px-10 md:py-10 flex items-center justify-between gap-4 overflow-hidden relative">
              <div className="max-w-lg z-10">
                <span className="inline-block bg-[#F6D48A] text-[#0B4D3C] text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full mb-2.5">
                  12-minute delivery in Alwar
                </span>
                <h1 className="text-2xl md:text-4xl font-black text-white leading-tight">
                  Daily groceries, delivered in minutes.
                </h1>
                <p className="text-xs md:text-base text-emerald-50/90 mt-2">
                  Fresh vegetables, dairy, atta, snacks & household essentials at honest prices.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCategoriesPage(true)}
                  className="mt-4 bg-white text-[#0B4D3C] hover:bg-emerald-50 font-extrabold text-xs md:text-sm px-5 py-2.5 rounded-xl shadow-sm"
                >
                  Shop Now
                </button>
              </div>
              <div className="hidden sm:flex items-center gap-3 z-10">
                <img
                  src="/categories/veg-fruits.jpg"
                  alt="Fresh produce"
                  className="w-28 h-28 md:w-40 md:h-40 rounded-2xl object-contain bg-white p-2 shadow-lg"
                />
                <img
                  src="/products/milk.jpg"
                  alt="Dairy"
                  className="hidden md:block w-32 h-32 rounded-2xl object-contain bg-white p-2 shadow-lg translate-y-4"
                />
              </div>
            </div>

            {/* 3 Clean Promo Cards (Desktop & Mobile Horizontal Scroll) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
              {[
                {
                  title: "Fresh Dairy & Bread",
                  sub: "Milk, dahi, paneer & morning essentials",
                  bg: "bg-[#E8F4FD]",
                  btn: "text-[#0369A1]",
                  cat: "Dairy & Bread",
                  img: "/products/milk.jpg",
                },
                {
                  title: "Atta, Rice & Dal",
                  sub: "Monthly ration & staples at best rates",
                  bg: "bg-[#FEF3C7]",
                  btn: "text-[#B45309]",
                  cat: "Atta, Rice & Dal",
                  img: "/products/atta.jpg",
                },
                {
                  title: "Snacks & Cold Drinks",
                  sub: "Chips, bhujia, chocolates & juices",
                  bg: "bg-[#ECFDF5]",
                  btn: "text-[#047857]",
                  cat: "Snacks & Namkeen",
                  img: "/products/chips.jpg",
                },
              ].map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(card.cat);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`${card.bg} rounded-2xl p-4 flex items-center justify-between gap-3 text-left hover:shadow-md transition`}
                >
                  <div>
                    <h3 className="text-base font-extrabold text-[#111827] leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#4B5563] mt-1">{card.sub}</p>
                    <span className={`inline-block text-xs font-extrabold mt-2.5 ${card.btn}`}>
                      Order Now →
                    </span>
                  </div>
                  <img
                    src={card.img}
                    alt={card.title}
                    className="w-20 h-20 object-contain rounded-xl bg-white/80 p-1 shrink-0"
                  />
                </button>
              ))}
            </div>

            {/* Clean Category Icon Grid (Blinkit 8-col desktop / 4-col mobile) */}
            <section>
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-lg md:text-2xl font-extrabold text-[#111827]">
                  Shop by category
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCategoriesPage(true)}
                  className="text-xs md:text-sm font-extrabold text-[#0C831F]"
                >
                  see all
                </button>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 md:gap-4">
                {QUICK_CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="flex flex-col items-center text-center group"
                  >
                    <div className="w-full aspect-square rounded-2xl bg-[#EDF4F8] border border-transparent group-hover:border-[#0C831F] p-1.5 flex items-center justify-center overflow-hidden transition">
                      <img
                        src={cat.img}
                        alt={cat.name}
                        className="w-full h-full object-contain mix-blend-multiply"
                      />
                    </div>
                    <span className="text-[10.5px] md:text-[12px] font-bold text-[#1F2937] leading-tight mt-1.5 line-clamp-2">
                      {cat.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Horizontal Category Product Carousels */}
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
                    <h2 className="text-lg md:text-[22px] font-extrabold text-[#111827]">
                      {catName}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(catName);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="text-xs md:text-sm font-extrabold text-[#0C831F] hover:underline"
                    >
                      see all
                    </button>
                  </div>
                  <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                    {items.slice(0, 10).map((item) => (
                      <div key={item.id} className="w-[162px] sm:w-[178px] md:w-[190px] shrink-0">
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
                </section>
              ))
            )}
          </div>
        )}
      </main>

      {/* === CLEAN DESKTOP FOOTER === */}
      <footer className="hidden md:block border-t border-[#EEEEEE] bg-[#F9FAFB] mt-12">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-4 gap-8 text-sm">
          <div>
            <p className="text-2xl font-black text-[#0B4D3C]">
              zav<span className="text-[#0C831F]">ik</span>
            </p>
            <p className="text-xs text-[#6B7280] mt-2 leading-relaxed">
              मिनटों में राशन, घर आंगन. Fast doorstep grocery delivery in Alwar, Rajasthan.
            </p>
          </div>
          <div>
            <h4 className="font-extrabold text-[#111827] mb-2.5">Top Categories</h4>
            <ul className="space-y-1.5 text-xs text-[#4B5563]">
              {["Vegetables & Fruits", "Dairy & Bread", "Atta, Rice & Dal", "Oil, Ghee & Masala"].map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(c);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="hover:text-[#0C831F]"
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-extrabold text-[#111827] mb-2.5">More Categories</h4>
            <ul className="space-y-1.5 text-xs text-[#4B5563]">
              {["Snacks & Namkeen", "Drinks & Juices", "Tea, Coffee & Breakfast", "Cleaners & Household"].map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(c);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="hover:text-[#0C831F]"
                  >
                    {c}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-extrabold text-[#111827] mb-2.5">Quick Links</h4>
            <ul className="space-y-1.5 text-xs text-[#4B5563]">
              <li><button type="button" onClick={() => setShowCategoriesPage(true)} className="hover:text-[#0C831F]">All Categories</button></li>
              <li><button type="button" onClick={() => setShowCheckout(true)} className="hover:text-[#0C831F]">My Cart</button></li>
              <li><button type="button" onClick={() => setShowProfile(true)} className="hover:text-[#0C831F]">My Account & Orders</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#EEEEEE] py-4 text-center text-xs text-[#6B7280]">
          © 2026 Zavik • Built for Alwar
        </div>
      </footer>

      {/* === MOBILE FLOATING VIEW CART PILL === */}
      {totalItems > 0 && (
        <button
          type="button"
          onClick={() => setShowCheckout(true)}
          className="md:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-40 bg-[#0C831F] text-white rounded-full pl-3 pr-4 py-2 shadow-xl flex items-center gap-3 active:scale-95 transition"
        >
          <div className="flex -space-x-2">
            {cartItems.slice(0, 3).map((ci) => {
              const src = getProductImage(ci);
              return (
                <div key={ci.id} className="w-7 h-7 rounded-full bg-white border border-emerald-200 overflow-hidden flex items-center justify-center">
                  {src ? <img src={src} alt="" className="w-full h-full object-contain p-0.5" /> : <span className="text-[10px]">📦</span>}
                </div>
              );
            })}
          </div>
          <div className="text-left leading-tight">
            <p className="text-xs font-extrabold">View cart</p>
            <p className="text-[10px] opacity-90">{totalItems} items • ₹{totalAmount}</p>
          </div>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* === MOBILE BOTTOM NAV BAR === */}
      <nav className="md:hidden fixed bottom-2 left-3 right-3 z-40 bg-white/95 backdrop-blur border border-[#E5E7EB] rounded-full shadow-lg px-2 py-1.5 flex items-center justify-around">
        {[
          {
            label: "Home",
            Icon: Home,
            active: !showCategoriesPage && selectedCategory === "All",
            onClick: () => {
              setShowCategoriesPage(false);
              setSelectedCategory("All");
              setSearch("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            },
          },
          {
            label: "Categories",
            Icon: LayoutGrid,
            active: showCategoriesPage,
            onClick: () => {
              setShowCategoriesPage(true);
              setSearch("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            },
          },
          {
            label: "Cart",
            Icon: ShoppingCart,
            active: false,
            onClick: () => setShowCheckout(true),
          },
          {
            label: "Account",
            Icon: User,
            active: false,
            onClick: () => setShowProfile(true),
          },
        ].map(({ label, Icon, active, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center justify-center px-3 py-1 rounded-full transition ${
              active ? "text-[#0B4D3C] bg-[#EDF5F1] font-extrabold" : "text-[#6B7280] font-semibold"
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
              <h3 className="text-base font-extrabold text-[#111827]">Change Location</h3>
              <button type="button" onClick={() => setShowLocationModal(false)}>
                <X className="w-5 h-5 text-[#6B7280]" />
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
                className="flex-1 border border-[#E5E7EB] rounded-xl px-3 py-2 text-sm"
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
              <p className="text-[11px] font-bold text-[#6B7280] uppercase">Popular Areas</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => saveLocation(loc)}
                    className="px-3 py-1.5 rounded-full border border-[#E5E7EB] text-xs font-semibold text-[#374151] hover:border-[#0C831F] hover:text-[#0C831F] flex items-center gap-1"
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
