"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import ProfileView from "./ProfileView";
import ProductGalleryModal from "./ProductGalleryModal";
import {
  Search,
  Plus,
  Minus,
  CheckCircle,
  Sparkles,
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Contact,
  Camera,
  Image as ImageIcon,
  Home,
  LayoutGrid,
  FileText,
  ChevronDown,
  User,
} from "lucide-react";

const CATEGORY_ICONS = {
  "सभी": "🛒",
  "राशन": "🌾",
  "आटा और चावल": "🌾",
  "दालें": "🥣",
  "तेल और घी": "🫗",
  "मसाले": "🌶️",
  "डेयरी": "🥛",
  "चाय और नाश्ता": "☕",
  "सफाई और साबुन": "🧼",
  "बिस्कुट और स्नैक्स": "🍪",
  "पूजा सामग्री": "🪔",
};

function getProductImages(item) {
  const arr = Array.isArray(item?.images) ? item.images.filter(Boolean) : [];
  if (arr.length > 0) return arr;
  const single = getProductImage(item);
  return single ? [single] : [];
}

function getProductImage(item) {
  if (item?.image_url) return item.image_url;
  const n = (item?.name || "").toLowerCase();
  if (n.includes("आटा") || n.includes("atta")) return "/products/atta.jpg";
  if (n.includes("चावल") || n.includes("rice") || n.includes("बासमती")) return "/products/rice.jpg";
  if (n.includes("बेसन") || n.includes("besan")) return "/products/besan.jpg";
  if (n.includes("सूजी") || n.includes("रवा") || n.includes("suji")) return "/products/suji.jpg";
  if (n.includes("चाय") || n.includes("tea")) return "/products/tea.jpg";
  if (n.includes("चीनी") || n.includes("sugar")) return "/products/sugar.jpg";
  if (n.includes("कॉफी") || n.includes("coffee")) return "/products/coffee.jpg";
  if (n.includes("मैगी") || n.includes("नूडल्स") || n.includes("maggi") || n.includes("noodles")) return "/products/noodles.jpg";
  if (n.includes("दूध") || n.includes("milk")) return "/products/milk.jpg";
  if (n.includes("बटर") || n.includes("मक्खन") || n.includes("butter")) return "/products/butter.jpg";
  if (n.includes("दही") || n.includes("dahi") || n.includes("curd")) return "/products/dahi.jpg";
  if (n.includes("पनीर") || n.includes("paneer")) return "/products/paneer.jpg";
  if (n.includes("घी") || n.includes("ghee")) return "/products/ghee.jpg";
  if (n.includes("सरसों") || n.includes("mustard")) return "/products/mustard-oil.jpg";
  if (n.includes("सोयाबीन") || n.includes("रिफाइंड") || n.includes("soybean")) return "/products/soybean-oil.jpg";
  if (n.includes("चना") || n.includes("chana")) return "/products/chana-dal.jpg";
  if (n.includes("तूर") || n.includes("अरहर") || n.includes("toor") || n.includes("arhar")) return "/products/toor-dal.jpg";
  if (n.includes("मूंग") || n.includes("moong")) return "/products/moong-dal.jpg";
  if (n.includes("राजमा") || n.includes("rajma")) return "/products/rajma.jpg";
  if (n.includes("अगरबत्ती") || n.includes("agarbatti")) return "/products/agarbatti.jpg";
  if (n.includes("कपूर") || n.includes("kapoor") || n.includes("camphor")) return "/products/kapoor.jpg";
  if (n.includes("बिस्कुट") || n.includes("पार्ले") || n.includes("biscuit") || n.includes("parle")) return "/products/biscuits.jpg";
  if (n.includes("चिप्स") || n.includes("लेज़") || n.includes("chips") || n.includes("lays")) return "/products/chips.jpg";
  if (n.includes("भुजिया") || n.includes("नमकीन") || n.includes("bhujia")) return "/products/bhujia.jpg";
  if (n.includes("नमक") || n.includes("salt")) return "/products/salt.jpg";
  if (n.includes("धनिया") || n.includes("dhania") || n.includes("coriander")) return "/products/dhania.jpg";
  if (n.includes("मिर्च") || n.includes("mirch") || n.includes("chilli")) return "/products/mirch.jpg";
  if (n.includes("जीरा") || n.includes("jeera") || n.includes("cumin")) return "/products/jeera.jpg";
  if (n.includes("हल्दी") || n.includes("haldi") || n.includes("turmeric")) return "/products/haldi.jpg";
  if (n.includes("साबुन") || n.includes("डिटॉल") || n.includes("soap") || n.includes("dettol")) return "/products/soap.jpg";
  if (n.includes("विम") || n.includes("बर्तन") || n.includes("vim") || n.includes("dish")) return "/products/dishwash.jpg";
  if (n.includes("सर्फ") || n.includes("डिटर्जेंट") || n.includes("surf") || n.includes("detergent")) return "/products/detergent.jpg";
  return null;
}

function getProductIcon(name = "", category = "") {
  const n = name.toLowerCase();
  if (n.includes("आटा") || n.includes("atta")) return "🌾";
  if (n.includes("चावल") || n.includes("rice")) return "🍚";
  if (n.includes("बेसन") || n.includes("सूजी")) return "🥣";
  if (n.includes("दाल") || n.includes("dal") || n.includes("राजमा")) return "🫘";
  if (n.includes("तेल") || n.includes("oil")) return "🫗";
  if (n.includes("घी") || n.includes("ghee") || n.includes("बटर") || n.includes("मक्खन")) return "🧈";
  if (n.includes("नमक") || n.includes("salt")) return "🧂";
  if (n.includes("हल्दी") || n.includes("मिर्च") || n.includes("धनिया")) return "🌶️";
  if (n.includes("जीरा")) return "🌿";
  if (n.includes("दूध") || n.includes("milk")) return "🥛";
  if (n.includes("दही")) return "🥣";
  if (n.includes("पनीर")) return "🧀";
  if (n.includes("चाय") || n.includes("tea")) return "🍵";
  if (n.includes("कॉफी") || n.includes("coffee")) return "☕";
  if (n.includes("चीनी") || n.includes("sugar")) return "🍬";
  if (n.includes("मैगी") || n.includes("नूडल्स")) return "🍜";
  if (n.includes("बिस्कुट")) return "🍪";
  if (n.includes("भुजिया")) return "🥨";
  if (n.includes("चिप्स")) return "🥔";
  if (n.includes("साबुन")) return "🧼";
  if (n.includes("सर्फ") || n.includes("डिटर्जेंट")) return "🧺";
  if (n.includes("विम") || n.includes("बर्तन")) return "🧽";
  if (n.includes("कपूर")) return "🕯️";
  if (n.includes("अगरबत्ती")) return "🪔";
  return CATEGORY_ICONS[category] || "🛍️";
}

export default function ZavikGroceryStore() {
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [cart, setCart] = useState({});
  const [activeProduct, setActiveProduct] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("सभी");
  const [showCategoriesPage, setShowCategoriesPage] = useState(false);
  const [selectedSubCat, setSelectedSubCat] = useState("All");

  useEffect(() => {
    setSelectedSubCat("All");
  }, [selectedCategory]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [showProfile, setShowProfile] = useState(false);
  const [userPhoto, setUserPhoto] = useState(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [locationLink, setLocationLink] = useState("");
  const [locLoading, setLocLoading] = useState(false);

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationResults, setLocationResults] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);

  const [parchiFile, setParchiFile] = useState(null);
  const [parchiPreview, setParchiPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [installPrompt, setInstallPrompt] = useState(null);

  const STORE_UPI_ID = "8741883697-3@axl";

  useEffect(() => {
    fetchProducts();
    const savedCart = localStorage.getItem("apna_kirana_cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {}
    }

    const savedTheme = localStorage.getItem("zavik_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);const savedPhoto = localStorage.getItem("zavik_user_photo");
    if (savedPhoto) setUserPhoto(savedPhoto);

    const savedInfo = localStorage.getItem("zavik_user_info");
    if (savedInfo) {
      try {
        const u = JSON.parse(savedInfo);
        if (u.name) setName(u.name);
        if (u.phone) setPhone(u.phone);
      } catch {}
    }

    const savedLoc = localStorage.getItem("zavik_location");
    if (savedLoc) {
      try {
        const parsed = JSON.parse(savedLoc);
        setSelectedLoc(parsed);
        setLocationLink(parsed.mapsUrl || "");
        setAddress((prev) => prev || parsed.label || "");
      } catch {
        setShowLocationModal(true);
      }
    } else {
      setShowLocationModal(true);
    }

    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    localStorage.setItem("apna_kirana_cart", JSON.stringify(cart));
  }, [cart]);

  async function handleInstallApp() {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setInstallPrompt(null);
  }

  async function fetchProducts() {
    setFetching(true);
    const { data } = await supabase
      .from("products")
      .select("*")
      .eq("in_stock", true)
      .order("id");
    if (data) setProducts(data);
    setFetching(false);
  }

  function handleParchiSelect(file) {
    if (!file) return;
    setParchiFile(file);
    setParchiPreview(URL.createObjectURL(file));
  }

  function detectMyLocation() {
    if (!navigator.geolocation) {
      alert("आपका ब्राउज़र GPS सपोर्ट नहीं करता, कृपया एरिया सर्च करें।");
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let label = "अलवर (वर्तमान लोकेशन)";
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const a = data.address || {};
          label = [a.suburb || a.neighbourhood || a.road, a.city || a.town || "Alwar"]
            .filter(Boolean)
            .join(", ");
        } catch {}
        setSelectedLoc({
          label,
          lat: latitude,
          lng: longitude,
          mapsUrl: `https://maps.google.com/?q=${latitude},${longitude}`,
        });
        setLocLoading(false);
      },
      () => {
        setLocLoading(false);
        alert("कृपया फोन की Location (GPS) चालू करें या नीचे एरिया सर्च करें।");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function searchArea(q) {
    setLocationSearch(q);
    if (q.trim().length < 3) {
      setLocationResults([]);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q + " Alwar India")}&limit=5`
      );
      const data = await res.json();
      setLocationResults(data || []);
    } catch {}
  }

  function confirmLocation() {
    if (!selectedLoc) return;
    localStorage.setItem("zavik_location", JSON.stringify(selectedLoc));
    setLocationLink(selectedLoc.mapsUrl);
    setAddress((prev) => prev || selectedLoc.label);
    setShowLocationModal(false);
  }

  async function handlePickContact() {
    if (!("contacts" in navigator && "ContactsManager" in window)) {
      alert("डायरेक्ट कॉन्टैक्ट पिकर केवल मोबाइल Chrome में चलता है। कृपया नाम और नंबर टाइप करें।");
      return;
    }
    try {
      const contacts = await navigator.contacts.select(["name", "tel"], { multiple: false });
      if (contacts && contacts.length > 0) {
        const c = contacts[0];
        if (c.name?.[0]) setName(c.name[0]);
        if (c.tel?.[0]) setPhone(c.tel[0].replace(/\D/g, "").slice(-10));
      }
    } catch {}
  }

  const addToCart = (product) => {
    setCart((prev) => ({
      ...prev,
      [product.id]: { ...product, qty: (prev[product.id]?.qty || 0) + 1 },
    }));
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (!updated[id]) return prev;
      if (updated[id].qty > 1) updated[id] = { ...updated[id], qty: updated[id].qty - 1 };
      else delete updated[id];
      return updated;
    });
  };

  const cartItems = Object.values(cart);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.selling_price * item.qty, 0);
  const totalSavings = cartItems.reduce(
    (sum, item) => sum + Math.max(0, item.mrp - item.selling_price) * item.qty,
    0
  );

  const FREE_DELIVERY_LIMIT = 199;
  const DELIVERY_CHARGE = 20;
  const deliveryFee = totalAmount === 0 || totalAmount >= FREE_DELIVERY_LIMIT ? 0 : DELIVERY_CHARGE;
  const grandTotal = totalAmount + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_LIMIT - totalAmount);

  async function handleOrder(e) {
    e.preventDefault();
    if (cartItems.length === 0 && !parchiFile) {
      alert("कृपया कार्ट में सामान जोड़ें या राशन की पर्ची अपलोड करें!");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      alert("कृपया 10 अंकों का सही मोबाइल नंबर डालें।");
      return;
    }

    setLoading(true);
    let parchiUrl = null;
    if (parchiFile) {
      const fileName = `${Date.now()}-${parchiFile.name}`;
      const { error } = await supabase.storage.from("parchi").upload(fileName, parchiFile);
      if (!error) {
        const { data: urlData } = supabase.storage.from("parchi").getPublicUrl(fileName);
        parchiUrl = urlData.publicUrl;
      }
    }

    const fullAddress = `${address.trim()}${
      locationLink ? ` | 📍 Map: ${locationLink}` : ""
    } [${paymentMethod === "upi" ? "UPI Payment" : "Cash on Delivery"}]`;

    const { error } = await supabase.from("orders").insert([
      {
        customer_name: name.trim(),
        phone: phone.trim(),
        address: fullAddress,
        items: cartItems,
        total_amount: grandTotal,
        parchi_url: parchiUrl,
      },
    ]);

    setLoading(false);
    if (!error) {
      localStorage.setItem(
        "zavik_user_info",
        JSON.stringify({ name: name.trim(), phone: phone.trim() })
      );
      setOrderSuccess(true);
      setCart({});
      localStorage.removeItem("apna_kirana_cart");
      setParchiFile(null);
      setParchiPreview(null);
    } else {
      alert("ऑर्डर भेजने में समस्या आई, पुनः प्रयास करें।");
    }
  }

  const categories = ["सभी", ...new Set(products.map((p) => p.category).filter(Boolean))];

  const bestsellerCategories = categories
    .filter((c) => c !== "सभी")
    .slice(0, 6)
    .map((cat) => {
      const itemsInCat = products.filter((p) => p.category === cat);
      return {
        name: cat,
        items: itemsInCat.slice(0, 4),
        totalCount: itemsInCat.length,
      };
    });

  
  const BLINKIT_SECTIONS = [
  {
    title: "Grocery & Kitchen",
    items: [
      { name: "Vegetables & Fruits", imgs: ["/categories/veg-fruits.jpg"], cats: ["सब्जी और फल", "ताज़ा फल"] },
      { name: "Atta, Rice & Dal", imgs: ["/products/atta.jpg", "/products/toor-dal.jpg"], cats: ["आटा और चावल", "दालें", "राशन"] },
      { name: "Oil, Ghee & Masala", imgs: ["/products/mustard-oil.jpg", "/products/mirch.jpg"], cats: ["तेल और घी", "मसाले"] },
      { name: "Dairy & Bread", imgs: ["/products/milk.jpg", "/products/butter.jpg"], cats: ["डेयरी"] },
      { name: "Bakery & Biscuits", imgs: ["/products/biscuits.jpg"], cats: ["बिस्कुट और स्नैक्स", "बेकरी"] },
      { name: "Dry Fruits & Cereals", imgs: ["/categories/dry-fruits.jpg"], cats: ["ड्राई फ्रूट्स"] },
      { name: "Kitchen & Appliances", imgs: ["/categories/kitchenware.jpg"], cats: ["किचन और बर्तन"] },
      { name: "Kids Corner", imgs: ["/categories/kids-corner.jpg"], cats: ["किड्स कॉर्नर"] },
    ],
  },
  {
    title: "Snacks & Drinks",
    items: [
      { name: "Chips & Namkeen", imgs: ["/products/chips.jpg", "/products/bhujia.jpg"], cats: ["बिस्कुट और स्नैक्स"] },
      { name: "Sweets & Chocolates", imgs: ["/categories/sweets-chocolates.jpg"], cats: ["मिठाई और चॉकलेट"] },
      { name: "Drinks & Juices", imgs: ["/categories/drinks-juices.jpg"], cats: ["कोल्ड ड्रिंक्स और जूस"] },
      { name: "Tea, Coffee & Milk Drinks", imgs: ["/products/tea.jpg", "/products/coffee.jpg"], cats: ["चाय और नाश्ता"] },
      { name: "Instant Food", imgs: ["/products/noodles.jpg"], cats: ["चाय और नाश्ता", "इंस्टेंट फूड"] },
      { name: "Sauces & Spreads", imgs: ["/categories/sauces-spreads.jpg"], cats: ["सॉस और जैम"] },
      { name: "Paan Wala", imgs: ["/categories/paan-corner.jpg"], cats: ["पान कॉर्नर"] },
      { name: "Ice Creams", imgs: ["/categories/ice-creams.jpg"], cats: ["आइसक्रीम"] },
    ],
  },
  {
    title: "Beauty & Personal Care",
    items: [
      { name: "Bath & Body Wash", imgs: ["/products/soap.jpg"], cats: ["सफाई और साबुन", "पर्सनल केयर"] },
      { name: "Hair", imgs: ["/categories/hair-care.jpg"], cats: ["हेयर केयर"] },
      { name: "Skin & Face Care", imgs: ["/categories/skin-face.jpg"], cats: ["स्किन केयर"] },
      { name: "Beauty & Cosmetics", imgs: ["/categories/beauty-cosmetics.jpg"], cats: ["ब्यूटी"] },
      { name: "Feminine & Hygiene", imgs: ["/categories/feminine-hygiene.jpg"], cats: ["हाइजीन"] },
      { name: "Baby Care", imgs: ["/categories/baby-care.jpg"], cats: ["बेबी केयर"] },
      { name: "Health & Pharma", imgs: ["/categories/health-pharma.jpg"], cats: ["हेल्थ और फार्मा"] },
      { name: "Sexual Wellness", imgs: ["/categories/sexual-wellness.jpg"], cats: ["सेक्शुअल वेलनेस"] },
    ],
  },
  {
    title: "Household Essentials",
    items: [
      { name: "Home & Lifestyle", imgs: ["/categories/home-lifestyle.jpg"], cats: ["होम और लाइफस्टाइल"] },
      { name: "Cleaners & Repellents", imgs: ["/products/detergent.jpg", "/products/dishwash.jpg"], cats: ["सफाई और साबुन"] },
      { name: "Electronics", imgs: ["/categories/electronics.jpg"], cats: ["इलेक्ट्रॉनिक्स"] },
      { name: "Stationery & Toys", imgs: ["/categories/stationery-toys.jpg"], cats: ["स्टेशनरी और गेम्स", "खिलौने"] },
      { name: "Spiritual Needs", imgs: ["/products/agarbatti.jpg", "/products/kapoor.jpg"], cats: ["पूजा सामग्री"] },
      { name: "Pet Store", imgs: ["/categories/pet-store.jpg"], cats: ["पेट केयर"] },
      { name: "Pharma Store", imgs: ["/categories/health-pharma.jpg"], cats: ["हेल्थ और फार्मा"] },
      { name: "Photo Print & Photo Copy", imgs: ["/categories/photo-print.jpg"], cats: ["प्रिंट और फोटोकॉपी"] },
    ],
  },
];

  function matchesBlinkitCategory(p, sel) {
    if (sel === "सभी") return true;
    if (p.category === sel) return true;
    const n = (p.name || "").toLowerCase();
    const c = (p.category || "").toLowerCase();
    if (sel === "Atta, Rice & Dal") return c.includes("आटा") || c.includes("दाल") || c.includes("राशन");
    if (sel === "Oil, Ghee & Masala") return c.includes("तेल") || c.includes("मसाले");
    if (sel === "Dairy, Bread & Eggs") return c.includes("डेयरी");
    if (sel === "Bakery & Biscuits") return n.includes("बिस्कुट") || n.includes("पार्ले") || n.includes("biscuit");
    if (sel === "Chips & Namkeen") return n.includes("चिप्स") || n.includes("भुजिया") || n.includes("लेज़") || n.includes("chips");
    if (sel === "Tea, Coffee & Milk Drinks") return n.includes("चाय") || n.includes("कॉफी") || n.includes("चीनी") || n.includes("tea") || n.includes("coffee") || n.includes("sugar");
    if (sel === "Instant Food") return n.includes("मैगी") || n.includes("नूडल्स") || n.includes("maggi");
    if (sel === "Bath & Body") return n.includes("साबुन") || n.includes("डिटॉल") || n.includes("soap");
    if (sel === "Cleaners & Repellents") return n.includes("विम") || n.includes("सर्फ") || n.includes("बर्तन") || n.includes("detergent") || n.includes("dish");
    if (sel === "Spiritual Needs") return c.includes("पूजा") || n.includes("अगरबत्ती") || n.includes("कपूर");
    return false;
  }

  
  const SUBCATEGORY_CONFIG = {
    "Atta, Rice & Dal": [
      { name: "All", img: "/products/atta.jpg" },
      { name: "Atta", img: "/products/atta.jpg" },
      { name: "Rice", img: "/products/rice.jpg" },
      { name: "Dal", img: "/products/toor-dal.jpg" },
      { name: "Besan & Sooji", img: "/products/besan.jpg" },
      { name: "Rajma & Others", img: "/products/rajma.jpg" },
    ],
    "Oil, Ghee & Masala": [
      { name: "All", img: "/products/mustard-oil.jpg" },
      { name: "Oil", img: "/products/mustard-oil.jpg" },
      { name: "Desi Ghee", img: "/products/ghee.jpg" },
      { name: "Powdered Spices", img: "/products/mirch.jpg" },
      { name: "Whole Spices", img: "/products/jeera.jpg" },
      { name: "Salt & Sugar", img: "/products/salt.jpg" },
    ],
    "Dairy, Bread & Eggs": [
      { name: "All", img: "/products/milk.jpg" },
      { name: "Milk", img: "/products/milk.jpg" },
      { name: "Curd & Yogurt", img: "/products/dahi.jpg" },
      { name: "Cheese & Butter", img: "/products/butter.jpg" },
      { name: "Paneer", img: "/products/paneer.jpg" },
    ],
    "Bakery & Biscuits": [
      { name: "All", img: "/products/biscuits.jpg" },
      { name: "Glucose & Marie", img: "/products/biscuits.jpg" },
    ],
    "Chips & Namkeen": [
      { name: "All", img: "/products/chips.jpg" },
      { name: "Potato Chips", img: "/products/chips.jpg" },
      { name: "Bhujia & Namkeen", img: "/products/bhujia.jpg" },
    ],
    "Tea, Coffee & Milk Drinks": [
      { name: "All", img: "/products/tea.jpg" },
      { name: "Tea", img: "/products/tea.jpg" },
      { name: "Coffee", img: "/products/coffee.jpg" },
      { name: "Sugar", img: "/products/sugar.jpg" },
    ],
    "Instant Food": [
      { name: "All", img: "/products/noodles.jpg" },
      { name: "Noodles", img: "/products/noodles.jpg" },
    ],
    "Bath & Body": [
      { name: "All", img: "/products/soap.jpg" },
      { name: "Soaps", img: "/products/soap.jpg" },
    ],
    "Cleaners & Repellents": [
      { name: "All", img: "/products/detergent.jpg" },
      { name: "Dishwash", img: "/products/dishwash.jpg" },
      { name: "Detergent", img: "/products/detergent.jpg" },
    ],
    "Spiritual Needs": [
      { name: "All", img: "/products/agarbatti.jpg" },
      { name: "Agarbatti", img: "/products/agarbatti.jpg" },
      { name: "Kapoor", img: "/products/kapoor.jpg" },
    ],
  };

  function matchesSubCategory(p, sub) {
    if (!sub || sub === "All") return true;
    const n = (p.name || "").toLowerCase();
    if (sub === "Atta") return n.includes("आटा") || n.includes("atta");
    if (sub === "Rice") return n.includes("चावल") || n.includes("rice") || n.includes("बासमती");
    if (sub === "Dal") return n.includes("दाल") || n.includes("dal");
    if (sub === "Besan & Sooji") return n.includes("बेसन") || n.includes("सूजी") || n.includes("रवा");
    if (sub === "Rajma & Others") return n.includes("राजमा");
    if (sub === "Oil") return n.includes("तेल") || n.includes("oil");
    if (sub === "Desi Ghee") return n.includes("घी") || n.includes("ghee");
    if (sub === "Powdered Spices") return n.includes("धनिया") || n.includes("मिर्च") || n.includes("हल्दी");
    if (sub === "Whole Spices") return n.includes("जीरा");
    if (sub === "Salt & Sugar") return n.includes("नमक") || n.includes("चीनी") || n.includes("salt");
    if (sub === "Milk") return n.includes("दूध") || n.includes("milk");
    if (sub === "Curd & Yogurt") return n.includes("दही");
    if (sub === "Cheese & Butter") return n.includes("बटर") || n.includes("मक्खन");
    if (sub === "Paneer") return n.includes("पनीर");
    if (sub === "Glucose & Marie") return n.includes("बिस्कुट") || n.includes("पार्ले");
    if (sub === "Potato Chips") return n.includes("चिप्स") || n.includes("लेज़");
    if (sub === "Bhujia & Namkeen") return n.includes("भुजिया");
    if (sub === "Tea") return n.includes("चाय");
    if (sub === "Coffee") return n.includes("कॉफी");
    if (sub === "Sugar") return n.includes("चीनी");
    if (sub === "Noodles") return n.includes("मैगी") || n.includes("नूडल्स");
    if (sub === "Soaps") return n.includes("साबुन") || n.includes("डिटॉल");
    if (sub === "Dishwash") return n.includes("विम") || n.includes("बर्तन");
    if (sub === "Detergent") return n.includes("सर्फ");
    if (sub === "Agarbatti") return n.includes("अगरबत्ती");
    if (sub === "Kapoor") return n.includes("कपूर");
    return true;
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = matchesBlinkitCategory(p, selectedCategory) && matchesSubCategory(p, selectedSubCat);
    return matchesSearch && matchesCategory;
  });

  if (orderSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-teal-50">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-md border border-teal-100">
          <CheckCircle className="w-16 h-16 text-teal-700 mx-auto mb-4" />
          <h1 className="text-2xl font-extrabold text-gray-900">ऑर्डर कन्फर्म हो गया!</h1>
          <p className="text-sm text-gray-600 mt-2">
            Zavik टीम आपका राशन पैक कर रही है। मिनटों में आपके घर आंगन तक डिलीवरी होगी।
          </p>
          <button
            onClick={() => {
              setOrderSuccess(false);
              setShowCheckout(false);
            }}
            className="mt-6 w-full bg-teal-800 text-white px-6 py-3 rounded-xl font-bold shadow hover:bg-teal-900"
          >
            और सामान खरीदें
          </button>
        </div>
      </div>
    );
  }

  if (showProfile) {
    return (
      <ProfileView
        onBack={() => setShowProfile(false)}
        userPhoto={userPhoto}
        onPhotoChange={(img) => {
          setUserPhoto(img);
          if (img) localStorage.setItem("zavik_user_photo", img);
        }}
        userName={name}
        userPhone={phone}
        onSaveUser={(n, p) => {
          setName(n);
          setPhone(p);
          localStorage.setItem("zavik_user_info", JSON.stringify({ name: n, phone: p }));
        }}
        selectedLoc={selectedLoc}
        onOpenLocation={() => {
          setShowProfile(false);
          setShowLocationModal(true);
        }}
        onOpenParchi={() => setShowCheckout(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-36 font-sans">
      {/* Blinkit-Style Hero Header in Zavik Teal & Mint Theme */}
      <header className="bg-gradient-to-b from-teal-900 via-teal-800 to-emerald-700 text-white rounded-b-3xl shadow-md">
        <div className="max-w-6xl mx-auto px-4 pt-4 pb-3">
          <div className="flex justify-between items-start gap-2">
            <div className="flex items-start gap-2.5">
              <img
                src="/icon-192.png"
                alt="Zavik"
                className="w-11 h-11 rounded-2xl object-contain bg-white p-0.5 shadow mt-0.5"
              />
              <div>
                <p className="text-[11px] font-bold text-teal-100 tracking-wide">
                  Zavik • मिनटों में राशन, घर आंगन
                </p>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
                  20 minutes
                </h1>
                <button
                  onClick={() => setShowLocationModal(true)}
                  className="mt-0.5 flex items-center gap-1 text-xs font-bold text-amber-300 hover:text-amber-200"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate max-w-[180px]">
                    {selectedLoc?.label || "Shastri Nagar, Alwar"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="bg-amber-400 hover:bg-amber-300 text-teal-950 text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow"
                >
                  📲 ऐप डाउनलोड
                </button>
              )}
              <button
                onClick={() => setShowProfile(true)}
                className="w-10 h-10 rounded-full bg-white text-teal-900 flex items-center justify-center overflow-hidden shadow border-2 border-amber-300"
                title="Profile"
              >
                {userPhoto ? (
                  <img src={userPhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-3 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder='Search "आटा", "सरसों तेल", "दूध", "मैगी"...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm bg-white shadow-sm outline-none text-gray-900"
            />
          </div>

          {/* Horizontal Icon Category Tabs inside Header */}
          <div className="flex gap-4 overflow-x-auto pt-3.5 pb-1">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex flex-col items-center shrink-0 pb-1.5 border-b-2 transition ${
                    active ? "border-amber-300 text-white" : "border-transparent text-teal-100/80"
                  }`}
                >
                  <span className="text-xl leading-none mb-1">{CATEGORY_ICONS[cat] || "🛍️"}</span>
                  <span className="text-[11px] font-bold whitespace-nowrap">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Welcome Strip */}
        {!showCheckout && selectedCategory === "सभी" && !search && (
          <div className="bg-teal-950/35 py-2.5 px-4 text-center rounded-b-3xl">
            <p className="text-sm font-black tracking-widest text-amber-300">
              ✦ WELCOME TO ZAVIK ✦
            </p>
            <p className="text-[11px] text-teal-100">
              ₹199 से ऊपर के ऑर्डर पर <span className="font-bold text-white">FREE डिलीवरी</span>
            </p>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto">
        {!showCheckout ? (
          <>
            {/* Free Delivery Progress Bar */}
            {totalAmount > 0 && (
              <div className="mx-3 md:mx-4 mt-3 p-3 bg-teal-50 border border-teal-200 rounded-2xl">
                <p className="text-xs font-bold text-teal-900">
                  {remainingForFree > 0
                    ? `🚚 ₹${remainingForFree} का सामान और जोड़ें और पाएं FREE डिलीवरी!`
                    : "🎉 बधाई हो! इस ऑर्डर पर FREE डिलीवरी अनलॉक हो गई है!"}
                </p>
                <div className="w-full bg-teal-200 h-2 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-teal-700 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (totalAmount / FREE_DELIVERY_LIMIT) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            
            {showCategoriesPage && !search && !showCheckout ? (
              <div className="px-3 md:px-4 pt-4 pb-6 space-y-6">
                {BLINKIT_SECTIONS.map((sec) => (
                  <section key={sec.title}>
                    <h2 className="text-base md:text-lg font-extrabold text-gray-900 mb-3">
                      {sec.title}
                    </h2>
                    <div className="grid grid-cols-4 gap-2.5">
                      {sec.items.map((cat) => (
                        <button
                          key={cat.name}
                          onClick={() => {
                            setSelectedCategory(cat.name);
                            setShowCategoriesPage(false);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="flex flex-col items-center text-center group"
                        >
                          <div className="w-full aspect-square rounded-2xl bg-[#EDF5FA] border border-[#dcecf5] group-hover:border-teal-500 p-1.5 flex items-center justify-center gap-0.5 overflow-hidden shadow-2xs">
                            {cat.imgs && cat.imgs.length > 0 ? (
                              cat.imgs.map((src, i) => (
                                <img
                                  key={i}
                                  src={src}
                                  alt={cat.name}
                                  className={cat.imgs.length > 1 ? "w-1/2 h-4/5 object-contain mix-blend-multiply rounded-lg" : "w-4/5 h-4/5 object-contain mix-blend-multiply rounded-lg"}
                                />
                              ))
                            ) : (
                              <span className="text-2xl">{cat.emoji}</span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-gray-800 leading-tight mt-1.5 line-clamp-2">
                            {cat.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
                <div className="pt-4 pb-2 select-none">
                  <p className="text-3xl font-black text-gray-300 leading-none">
                    Alwar&apos;s last<br />minute app ❤️
                  </p>
                </div>
              </div>
            ) : (
              <>

            {/* Blinkit-Style Bestsellers 2x2 Collage Grid */}
            {selectedCategory === "सभी" && !search && bestsellerCategories.length > 0 && (
              <section className="px-3 md:px-4 mt-4">
                <h2 className="text-base md:text-lg font-extrabold text-gray-900 mb-3">
                  Bestsellers
                </h2>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
                  {bestsellerCategories.map((cat) => (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(cat.name)}
                      className="bg-white rounded-2xl p-2 shadow-sm border border-gray-100 flex flex-col items-center hover:border-teal-400 transition"
                    >
                      <div className="grid grid-cols-2 gap-1 w-full bg-slate-50 p-1.5 rounded-xl">
                        {cat.items.map((prod) => (
                          <div
                            key={prod.id}
                            className="aspect-square bg-white rounded-lg flex items-center justify-center overflow-hidden shadow-2xs"
                          >
                            {getProductImage(prod) ? (
                              <img
                                src={getProductImage(prod)}
                                alt={prod.name}
                                className="w-full h-full object-contain p-0.5"
                              />
                            ) : (
                              <span className="text-lg">
                                {getProductIcon(prod.name, prod.category)}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                      <span className="-mt-2.5 bg-white border border-gray-200 text-gray-700 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-2xs">
                        {cat.totalCount} items
                      </span>
                      <p className="text-[11px] font-extrabold text-gray-800 text-center mt-1.5 line-clamp-2 leading-tight">
                        {cat.name}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Parchi Slip Banner */}
            <div className="mx-3 md:mx-4 mt-4 p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <p className="font-extrabold text-xs md:text-sm text-teal-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> पर्ची की फोटो से ऑर्डर करें
                </p>
                <p className="text-[11px] text-gray-600">कैमरा या गैलरी से पर्ची भेजें</p>
              </div>
              <button
                onClick={() => setShowCheckout(true)}
                className="bg-teal-800 hover:bg-teal-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Camera className="w-3.5 h-3.5" /> पर्ची भेजें
              </button>
            </div>

            {/* Grocery & Kitchen Product Grid */}
            <section className="px-3 md:px-4 mt-5">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-base md:text-lg font-extrabold text-gray-900">
                  {selectedCategory === "सभी" ? "Grocery & Kitchen" : selectedCategory}
                </h2>
                {selectedCategory !== "सभी" && (
                  <button
                    onClick={() => setSelectedCategory("सभी")}
                    className="text-xs font-bold text-teal-800 underline"
                  >
                    सभी देखें
                  </button>
                )}
              </div>

              <div className={SUBCATEGORY_CONFIG[selectedCategory] && !search ? "flex gap-2 items-start" : ""}>
                {SUBCATEGORY_CONFIG[selectedCategory] && !search && (
                  <aside className="w-[74px] shrink-0 bg-white rounded-2xl border border-gray-100 py-2 flex flex-col gap-2 sticky top-24 shadow-2xs">
                    {SUBCATEGORY_CONFIG[selectedCategory].map((sub) => {
                      const active = selectedSubCat === sub.name;
                      return (
                        <button
                          key={sub.name}
                          onClick={() => setSelectedSubCat(sub.name)}
                          className={`relative flex flex-col items-center px-1 py-1.5 text-center transition ${
                            active ? "bg-teal-50/60" : ""
                          }`}
                        >
                          {active && (
                            <span className="absolute right-0 top-2 bottom-2 w-1 bg-teal-700 rounded-l-full" />
                          )}
                          <div className={`w-12 h-12 rounded-full overflow-hidden flex items-center justify-center border p-1 bg-slate-50 ${
                            active ? "border-teal-600 ring-2 ring-teal-100" : "border-gray-200"
                          }`}>
                            <img src={sub.img} alt={sub.name} className="w-full h-full object-contain" />
                          </div>
                          <span className={`text-[10px] leading-tight mt-1 line-clamp-2 ${
                            active ? "font-black text-teal-900" : "font-semibold text-gray-600"
                          }`}>
                            {sub.name}
                          </span>
                        </button>
                      );
                    })}
                  </aside>
                )}
                <div className="flex-1 min-w-0">
              {fetching ? (
                <div className={SUBCATEGORY_CONFIG[selectedCategory] && !search ? "flex-1 min-w-0 grid grid-cols-2 gap-2.5" : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"}>
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="bg-white rounded-2xl p-3 h-52 animate-pulse border border-gray-100"
                    />
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <p className="text-gray-500 font-semibold">कोई सामान नहीं मिला।</p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setSelectedCategory("सभी");
                    }}
                    className="mt-3 text-xs font-bold text-teal-800 underline"
                  >
                    सभी सामान देखें
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {filteredProducts.map((item) => {
                    const qty = cart[item.id]?.qty || 0;
                    const discount =
                      item.mrp > item.selling_price
                        ? Math.round(((item.mrp - item.selling_price) / item.mrp) * 100)
                        : 0;

                    return (
                      <div
                        key={item.id}
                        className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex flex-col justify-between relative hover:shadow-md transition"
                      >
                        {discount > 0 && (
                          <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-md z-10">
                            {discount}% OFF
                          </span>
                        )}

                        <div onClick={() => setActiveProduct(item)} className="h-28 w-full bg-white rounded-xl flex items-center justify-center overflow-hidden mb-2 cursor-pointer active:scale-95 transition">
                          {getProductImage(item) ? (
                            <img
                              src={getProductImage(item)}
                              alt={item.name}
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <span className="text-4xl">
                              {getProductIcon(item.name, item.category)}
                            </span>
                          )}
                        </div>

                        <div>
                          <p className="text-[11px] text-gray-400 font-semibold">{item.unit}</p>
                          <h3 className="font-bold text-gray-800 text-xs md:text-sm line-clamp-2 leading-snug mt-0.5">
                            {item.name}
                          </h3>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div>
                            <p className="font-extrabold text-gray-900 text-sm">
                              ₹{item.selling_price}
                            </p>
                            {item.mrp > item.selling_price && (
                              <p className="text-[11px] text-gray-400 line-through">₹{item.mrp}</p>
                            )}
                          </div>

                          {qty === 0 ? (
                            <button
                              onClick={() => addToCart(item)}
                              className="border border-teal-700 bg-teal-50 text-teal-800 px-3.5 py-1 rounded-lg text-xs font-extrabold hover:bg-teal-100"
                            >
                              ADD
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5 bg-teal-800 text-white px-2 py-1 rounded-lg shadow-sm">
                              <button onClick={() => removeFromCart(item.id)}>
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-bold text-xs px-0.5">{qty}</span>
                              <button onClick={() => addToCart(item)}>
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
                </div>
              </div>
            </section>
              </>
            )}
          </>
        ) : (
          /* Checkout Form */
          <form
            onSubmit={handleOrder}
            className="max-w-lg mx-auto p-5 bg-white m-4 rounded-3xl shadow-sm border border-gray-100 space-y-4"
          >
            <div className="flex items-center gap-2 border-b pb-3">
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                <ArrowLeft className="w-4 h-4 text-gray-700" />
              </button>
              <h2 className="font-extrabold text-gray-900">Zavik ऑर्डर पूरा करें</h2>
            </div>

            {cartItems.length > 0 && (
              <div className="bg-slate-50 p-3.5 rounded-2xl space-y-2">
                <p className="text-xs font-bold text-gray-700">आपका कार्ट ({totalQty} सामान)</p>
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center text-xs text-gray-700"
                  >
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <span className="font-bold">₹{item.selling_price * item.qty}</span>
                  </div>
                ))}
                <div className="border-t pt-2 space-y-1 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span>सामान का कुल</span>
                    <span>₹{totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>डिलीवरी चार्ज</span>
                    <span className={deliveryFee === 0 ? "text-teal-700 font-bold" : ""}>
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                    </span>
                  </div>
                </div>
                <div className="border-t pt-2 flex justify-between font-extrabold text-sm text-gray-900">
                  <span>कुल देय राशि</span>
                  <span>₹{grandTotal}</span>
                </div>
                {totalSavings > 0 && (
                  <p className="text-[11px] font-bold text-teal-700">
                    🎉 इस ऑर्डर पर आपकी ₹{totalSavings} की बचत हो रही है!
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700">
                राशन की पर्ची (Slip) अपलोड करें (वैकल्पिक)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="cursor-pointer flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-teal-700 bg-teal-50 text-teal-800 text-xs font-bold">
                  <Camera className="w-4 h-4" /> कैमरा से लें
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleParchiSelect(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                <label className="cursor-pointer flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-gray-300 bg-gray-50 text-gray-700 text-xs font-bold">
                  <ImageIcon className="w-4 h-4" /> गैलरी से चुनें
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleParchiSelect(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>
              {parchiPreview && (
                <div className="mt-2 flex items-center gap-3 bg-teal-50 p-2 rounded-xl border border-teal-200">
                  <img
                    src={parchiPreview}
                    alt="Parchi"
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <p className="text-[11px] text-teal-800 font-semibold truncate">
                    ✅ पर्ची चुनी गई: {parchiFile?.name}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">ग्राहक की जानकारी</span>
                <button
                  type="button"
                  onClick={handlePickContact}
                  className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 flex items-center gap-1"
                >
                  <Contact className="w-3.5 h-3.5" /> कॉन्टैक्ट से चुनें
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="आपका पूरा नाम"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-teal-700"
              />
              <input
                type="tel"
                required
                placeholder="10 अंकों का मोबाइल नंबर"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-teal-700"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">डिलीवरी पता</span>
                <button
                  type="button"
                  onClick={() => setShowLocationModal(true)}
                  className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" /> मैप से बदलें
                </button>
              </div>
              {locationLink && (
                <p className="text-[11px] font-bold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-lg">
                  ✅ आपकी GPS लोकेशन ऑर्डर के साथ जुड़ गई है!
                </p>
              )}
              <textarea
                required
                rows={3}
                placeholder="पूरा पता (मकान नंबर, मोहल्ला / कॉलोनी, अलवर)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-teal-700"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-700">पेमेंट का तरीका चुनें</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${
                    paymentMethod === "cod"
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  💵 Cash on Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${
                    paymentMethod === "upi"
                      ? "border-teal-700 bg-teal-50 text-teal-900"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  📱 UPI (GPay / PhonePe)
                </button>
              </div>

              {paymentMethod === "upi" && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs space-y-2">
                  <p className="font-bold text-gray-800">
                    UPI ID: <span className="select-all text-teal-900">{STORE_UPI_ID}</span>
                  </p>
                  <a
                    href={`upi://pay?pa=${STORE_UPI_ID}&pn=Zavik&am=${grandTotal}&cu=INR`}
                    className="block text-center bg-teal-800 hover:bg-teal-900 text-white py-2 rounded-lg font-bold"
                  >
                    UPI ऐप से ₹{grandTotal} Pay करें
                  </a>
                  <p className="text-[11px] text-gray-600">
                    पेमेंट करने के बाद नीचे "ऑर्डर कन्फर्म करें" बटन दबाएं।
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-800 hover:bg-teal-900 text-white py-3.5 rounded-xl font-extrabold text-sm shadow-md disabled:opacity-60"
            >
              {loading
                ? "ऑर्डर भेजा जा रहा है..."
                : paymentMethod === "upi"
                ? "ऑर्डर कन्फर्म करें (UPI)"
                : "ऑर्डर कन्फर्म करें (Cash on Delivery)"}
            </button>
          </form>
        )}
      </main>

                    

{/* Sticky Cart Bar */}
      {totalQty > 0 && !showCheckout && (
        <div className="fixed bottom-20 left-0 right-0 px-3 z-30">
          <button
            onClick={() => setShowCheckout(true)}
            className="max-w-md mx-auto w-full bg-teal-800 hover:bg-teal-900 text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5 text-left">
              <ShoppingBag className="w-5 h-5 text-amber-300" />
              <div>
                <p className="text-xs font-extrabold">
                  {totalQty} सामान • ₹{grandTotal}
                </p>
                {totalSavings > 0 && (
                  <p className="text-[10px] text-amber-200">₹{totalSavings} की बचत</p>
                )}
              </div>
            </div>
            <span className="text-xs font-extrabold bg-amber-400 text-teal-950 px-3 py-1 rounded-xl">
              कार्ट देखें →
            </span>
          </button>
        </div>
      )}

      {/* Blinkit-Style Floating Bottom Pill Navigation */}
      {!showCheckout && (
        <nav className="fixed bottom-3 left-0 right-0 px-4 z-30">
          <div className="max-w-sm mx-auto bg-white/95 backdrop-blur border border-gray-200 rounded-full shadow-xl px-4 py-2 flex justify-around items-center">
            <button
              onClick={() => {
                setShowCategoriesPage(false);
                setSelectedCategory("सभी");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex flex-col items-center text-[10px] font-bold ${
                !showCategoriesPage && selectedCategory === "सभी" ? "text-teal-800" : "text-gray-500"
              }`}
            >
              <Home className="w-5 h-5 mb-0.5" /> Home
            </button>
            <button
              onClick={() => setShowCheckout(true)}
              className="flex flex-col items-center text-[10px] font-bold text-gray-600 relative"
            >
              <ShoppingBag className="w-5 h-5 mb-0.5" />
              कार्ट {totalQty > 0 ? `(${totalQty})` : ""}
            </button>
            <button
              onClick={() => window.scrollTo({ top: 260, behavior: "smooth" })}
              className="flex flex-col items-center text-[10px] font-bold text-gray-600"
            >
              <LayoutGrid className="w-5 h-5 mb-0.5" /> Categories
            </button>
            <button
              onClick={() => setShowCheckout(true)}
              className="flex flex-col items-center text-[10px] font-bold text-gray-600"
            >
              <FileText className="w-5 h-5 mb-0.5" /> पर्ची
            </button>
          </div>
        </nav>
      )}

      {/* Blinkit-Style Startup Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-extrabold text-base text-gray-900">डिलीवरी लोकेशन चुनें</h2>
              {selectedLoc && (
                <button
                  onClick={() => setShowLocationModal(false)}
                  className="text-xs font-bold text-gray-500"
                >
                  बंद करें ✕
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="अपना मोहल्ला / कॉलोनी सर्च करें (जैसे Shastri Nagar)..."
                value={locationSearch}
                onChange={(e) => searchArea(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-teal-700"
              />
            </div>

            {locationResults.length > 0 && (
              <div className="border rounded-xl divide-y max-h-40 overflow-y-auto">
                {locationResults.map((place) => (
                  <button
                    key={place.place_id}
                    type="button"
                    onClick={() => {
                      setSelectedLoc({
                        label: place.display_name.split(",").slice(0, 2).join(", "),
                        lat: Number(place.lat),
                        lng: Number(place.lon),
                        mapsUrl: `https://maps.google.com/?q=${place.lat},${place.lon}`,
                      });
                      setLocationResults([]);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-teal-50"
                  >
                    📍 {place.display_name}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={detectMyLocation}
              disabled={locLoading}
              className="w-full py-2.5 px-4 rounded-xl border border-teal-700 bg-teal-50 text-teal-800 font-bold text-xs flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              {locLoading ? "आपकी लोकेशन ढूंढी जा रही है..." : "Use current location (GPS चालू करें)"}
            </button>

            {selectedLoc && (
              <div className="space-y-3 pt-1">
                <iframe
                  title="Location Map"
                  className="w-full h-44 rounded-2xl border border-gray-200"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedLoc.lng - 0.004},${selectedLoc.lat - 0.004},${selectedLoc.lng + 0.004},${selectedLoc.lat + 0.004}&layer=mapnik&marker=${selectedLoc.lat},${selectedLoc.lng}`}
                />
                <div className="bg-slate-50 p-3 rounded-xl border">
                  <p className="text-[10px] font-bold text-gray-500 uppercase">
                    Delivering your order to
                  </p>
                  <p className="text-xs font-extrabold text-gray-900">{selectedLoc.label}</p>
                </div>
                <button
                  type="button"
                  onClick={confirmLocation}
                  className="w-full bg-teal-800 hover:bg-teal-900 text-white py-3 rounded-xl font-extrabold text-sm shadow"
                >
                  Confirm Location ▶
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    
      <ProductGalleryModal
        item={activeProduct}
        images={activeProduct ? getProductImages(activeProduct) : []}
        qty={activeProduct ? cart[activeProduct.id]?.qty || 0 : 0}
        onClose={() => setActiveProduct(null)}
        onAdd={(it) => addToCart(it)}
        onRemove={(id) => removeFromCart(id)}
      />
    </div>
  );
}