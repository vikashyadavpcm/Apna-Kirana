"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  Search,
  Plus,
  Minus,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Contact,
  Camera,
  Image as ImageIcon,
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

export default function ZavikGroceryStore() {
  const [products, setProducts] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("सभी");
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [locationLink, setLocationLink] = useState("");
  const [locLoading, setLocLoading] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [locationResults, setLocationResults] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);

  useEffect(() => {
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
  }, []);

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
        const locObj = {
          label,
          lat: latitude,
          lng: longitude,
          mapsUrl: `https://maps.google.com/?q=${latitude},${longitude}`,
        };
        setSelectedLoc(locObj);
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

  function handleGetLocation() {
    if (!navigator.geolocation) {
      alert("आपका ब्राउज़र लोकेशन सपोर्ट नहीं करता, कृपया पता टाइप करें।");
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocationLink(`https://maps.google.com/?q=${latitude},${longitude}`);
        setLocLoading(false);
      },
      () => {
        setLocLoading(false);
        alert("लोकेशन एक्सेस की अनुमति नहीं मिली। कृपया ब्राउज़र में Location Allow करें।");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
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
        if (c.tel?.[0]) {
          const digits = c.tel[0].replace(/\D/g, "").slice(-10);
          setPhone(digits);
        }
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
      setOrderSuccess(true);
      setCart({});
      localStorage.removeItem("apna_kirana_cart");
      setParchiFile(null);
      setParchiPreview(null);
      setLocationLink("");
    } else {
      alert("ऑर्डर भेजने में समस्या आई, पुनः प्रयास करें।");
    }
  }

  const categories = ["सभी", ...new Set(products.map((p) => p.category).filter(Boolean))];

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "सभी" || p.category === selectedCategory;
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

  return (
    <div className="min-h-screen bg-slate-50 pb-28 font-sans">
      {/* Unique Zavik Teal & Gold Header */}
      <header className="bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-800 text-white sticky top-0 z-20 shadow-md">
        <div className="max-w-6xl mx-auto p-4">
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-3">
              <img
                src="/icon-192.png"
                alt="Zavik"
                className="w-12 h-12 rounded-2xl object-contain bg-white p-1 shadow-md"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-2xl font-black tracking-tight text-white">Zavik</h1>
                  <span className="bg-amber-400 text-teal-950 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 20 मिनट
                  </span>
                </div>
                <p className="text-xs font-semibold text-amber-300">
                  मिनटों में राशन, घर आंगन
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="bg-amber-400 hover:bg-amber-300 text-teal-950 text-xs font-extrabold px-3 py-1.5 rounded-full shadow"
                >
                  📲 ऐप इंस्टॉल करें
                </button>
              )}
              <button
                onClick={() => setShowLocationModal(true)}
                className="bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1 max-w-[130px] truncate"
              >
                <MapPin className="w-3 h-3 shrink-0 text-amber-300" />
                <span className="truncate">{selectedLoc?.label || "लोकेशन चुनें"}</span>
              </button>
            </div>
          </div>

          <div className="mt-3 relative max-w-2xl">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
            <input
              type="text"
              placeholder='Zavik पर खोजें "आटा", "सरसों तेल", "दूध", "मैगी"...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white shadow-sm outline-none text-gray-900"
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {!showCheckout ? (
          <>
            {/* Parchi Slip Order Card */}
            <div className="mx-3 md:mx-4 mt-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-300 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <p className="font-extrabold text-sm text-teal-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> राशन की पर्ची से ऑर्डर करें
                </p>
                <p className="text-xs text-gray-600 mt-0.5">
                  कैमरा या गैलरी से पर्ची की फोटो भेजें
                </p>
              </div>
              <button
                onClick={() => setShowCheckout(true)}
                className="bg-teal-800 hover:bg-teal-900 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Camera className="w-4 h-4" /> पर्ची भेजें
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            {totalAmount > 0 && (
              <div className="mx-3 md:mx-4 mt-3 p-3 bg-teal-50 border border-teal-200 rounded-xl">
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

            {/* Blinkit-Style Visual Category Cards */}
            <div className="flex gap-2.5 overflow-x-auto px-3 md:px-4 py-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex flex-col items-center min-w-[78px] p-2.5 rounded-2xl border transition ${
                    selectedCategory === cat
                      ? "bg-teal-800 text-white border-teal-800 shadow-md"
                      : "bg-white text-gray-800 border-gray-200 hover:border-teal-300"
                  }`}
                >
                  <span className="text-2xl mb-1">{CATEGORY_ICONS[cat] || "🛍️"}</span>
                  <span className="text-[11px] font-bold text-center leading-tight line-clamp-2">
                    {cat}
                  </span>
                </button>
              ))}
            </div>

            {/* Responsive Product Grid */}
            {fetching ? (
              <div className="px-3 md:px-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-3 h-52 animate-pulse border border-gray-100" />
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
              <div className="px-3 md:px-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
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

                      <div className="h-28 w-full bg-slate-50 rounded-xl flex items-center justify-center overflow-hidden mb-2">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <span className="text-3xl">{CATEGORY_ICONS[item.category] || "🛍️"}</span>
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
                          <p className="font-extrabold text-gray-900 text-sm">₹{item.selling_price}</p>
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
                  <div key={item.id} className="flex justify-between items-center text-xs text-gray-700">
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

            {/* Camera & Gallery Parchi Slip Upload */}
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
                  <img src={parchiPreview} alt="Parchi" className="w-12 h-12 rounded-lg object-cover" />
                  <p className="text-[11px] text-teal-800 font-semibold truncate">
                    ✅ पर्ची चुनी गई: {parchiFile?.name}
                  </p>
                </div>
              )}
            </div>

            {/* Contact Access Button + Name & Phone */}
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

            {/* GPS Location Access + Address */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700">डिलीवरी पता</span>
                <button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={locLoading}
                  className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {locLoading ? "लोकेशन ले रहे हैं..." : "मेरी लोकेशन लें"}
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

      {/* Sticky Bottom Cart Bar */}
      {totalQty > 0 && !showCheckout && (
        <div className="fixed bottom-3 left-0 right-0 px-3 z-30">
          <button
            onClick={() => setShowCheckout(true)}
            className="max-w-md mx-auto w-full bg-teal-800 hover:bg-teal-900 text-white px-4 py-3 rounded-2xl shadow-lg flex items-center justify-between"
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
            <span className="text-xs font-extrabold bg-amber-400 text-teal-950 px-3 py-1.5 rounded-xl">
              कार्ट देखें →
            </span>
          </button>
        </div>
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
                <div className="bg-slate-50 p-3 rounded-xl border flex justify-between items-center gap-2">
                  <div>
                    <p className="text-[10px] font-bold text-gray-500 uppercase">Delivering your order to</p>
                    <p className="text-xs font-extrabold text-gray-900">{selectedLoc.label}</p>
                  </div>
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
    </div>
  );
}