"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  Upload,
  Search,
  Plus,
  Minus,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

export default function BlinkitStyleStore() {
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
  const [parchiFile, setParchiFile] = useState(null);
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

    const { error } = await supabase.from("orders").insert([
      {
        customer_name: name.trim(),
        phone: phone.trim(),
        address: `${address.trim()} [${paymentMethod === "upi" ? "UPI Payment" : "Cash on Delivery"}]`,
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
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-green-50">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-green-100">
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h1 className="text-2xl font-extrabold text-gray-900">ऑर्डर कन्फर्म हो गया!</h1>
          <p className="text-sm text-gray-600 mt-2">
            आपका राशन पैक हो रहा है। पेमेंट डिलीवरी के समय (Cash/UPI) करें।
          </p>
          <button
            onClick={() => {
              setOrderSuccess(false);
              setShowCheckout(false);
            }}
            className="mt-6 w-full bg-green-700 text-white px-6 py-3 rounded-xl font-bold shadow hover:bg-green-800"
          >
            और सामान खरीदें
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-28 font-sans">
      {/* Sticky Header */}
      <header className="bg-gradient-to-b from-yellow-300 to-yellow-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto p-4">
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/icon-192.png"
                alt="Zavik Grocery Wala"
                className="w-11 h-11 rounded-xl object-contain bg-white p-0.5 shadow-sm"
              />
              <div>
                <div className="flex items-center gap-1 text-xs font-extrabold text-gray-800 uppercase tracking-wide">
                  <Clock className="w-3.5 h-3.5 text-green-700" /> 20-30 मिनट में डिलीवरी
                </div>
                <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">
                  अपना किराना <span className="text-green-700">एक्सप्रेस</span>
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {installPrompt && (
                <button
                  onClick={handleInstallApp}
                  className="bg-gray-900 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm"
                >
                  📲 ऐप डाउनलोड करें
                </button>
              )}
              <span className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                अलवर लोकल
              </span>
            </div>
          </div>

          <div className="mt-3 relative max-w-2xl">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-gray-500" />
            <input
              type="text"
              placeholder='खोजें "आटा", "सरसों तेल", "दूध"...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-white shadow-sm border border-gray-200 outline-none text-gray-800"
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {!showCheckout ? (
          <>
            {/* Parchi Order Banner */}
            <div className="mx-3 md:mx-4 mt-4 p-3.5 bg-white border border-yellow-400 rounded-xl flex items-center justify-between shadow-sm">
              <div>
                <p className="font-extrabold text-sm text-gray-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-yellow-500" /> पर्ची की फोटो से ऑर्डर करें
                </p>
                <p className="text-xs text-gray-500">लिस्ट लिखने की झंझट नहीं, सीधे फोटो भेजें</p>
              </div>
              <button
                onClick={() => setShowCheckout(true)}
                className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Upload className="w-3.5 h-3.5" /> अपलोड
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            {totalAmount > 0 && (
              <div className="mx-3 md:mx-4 mt-3 p-3 bg-green-50 border border-green-200 rounded-xl">
                <p className="text-xs font-bold text-green-800">
                  {remainingForFree > 0
                    ? `🚚 ₹${remainingForFree} का सामान और जोड़ें और पाएं FREE डिलीवरी!`
                    : "🎉 बधाई हो! इस ऑर्डर पर FREE डिलीवरी अनलॉक हो गई है!"}
                </p>
                <div className="w-full bg-green-200 h-2 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-green-700 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (totalAmount / FREE_DELIVERY_LIMIT) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Category Filter Chips */}
            <div className="flex gap-2 overflow-x-auto px-3 md:px-4 py-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? "bg-green-700 text-white shadow-sm"
                      : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Responsive Product Grid */}
            {fetching ? (
              <div className="px-3 md:px-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-3 h-52 animate-pulse border border-gray-100" />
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
                  className="mt-3 text-xs font-bold text-green-700 underline"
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
                      className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-col justify-between relative hover:shadow-md transition"
                    >
                      {discount > 0 && (
                        <span className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded z-10">
                          {discount}% OFF
                        </span>
                      )}

                      <div className="h-28 w-full bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden mb-2">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <span className="text-3xl">🛍️</span>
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
                            className="border border-green-700 bg-green-50 text-green-700 px-3.5 py-1 rounded-lg text-xs font-extrabold hover:bg-green-100"
                          >
                            ADD
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 bg-green-700 text-white px-2 py-1 rounded-lg shadow-sm">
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
            className="max-w-lg mx-auto p-5 bg-white m-4 rounded-2xl shadow-sm border border-gray-100 space-y-4"
          >
            <div className="flex items-center gap-2 border-b pb-3">
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200"
              >
                <ArrowLeft className="w-4 h-4 text-gray-700" />
              </button>
              <h2 className="font-extrabold text-gray-900">ऑर्डर पूरा करें</h2>
            </div>

            {cartItems.length > 0 && (
              <div className="bg-gray-50 p-3 rounded-xl space-y-2">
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
                    <span className={deliveryFee === 0 ? "text-green-700 font-bold" : ""}>
                      {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                    </span>
                  </div>
                </div>
                <div className="border-t pt-2 flex justify-between font-extrabold text-sm text-gray-900">
                  <span>कुल देय राशि</span>
                  <span>₹{grandTotal}</span>
                </div>
                {totalSavings > 0 && (
                  <p className="text-[11px] font-bold text-green-700">
                    🎉 इस ऑर्डर पर आपकी ₹{totalSavings} की बचत हो रही है!
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                राशन की पर्ची अपलोड करें (वैकल्पिक)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setParchiFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-gray-600 border border-dashed border-gray-300 rounded-xl p-2.5 bg-gray-50"
              />
              {parchiFile && (
                <p className="text-[11px] text-green-700 font-semibold mt-1">
                  चयनित: {parchiFile.name}
                </p>
              )}
            </div>

            <input
              type="text"
              required
              placeholder="आपका पूरा नाम"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-green-700"
            />
            <input
              type="tel"
              required
              placeholder="10 अंकों का मोबाइल नंबर"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-green-700"
            />
            <textarea
              required
              rows={3}
              placeholder="पूरा पता (मकान नंबर, मोहल्ला / कॉलोनी, अलवर)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-green-700"
            />

            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-700">पेमेंट का तरीका चुनें</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-2.5 rounded-xl border text-xs font-bold ${
                    paymentMethod === "cod"
                      ? "border-green-700 bg-green-50 text-green-800"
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
                      ? "border-green-700 bg-green-50 text-green-800"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  📱 UPI (GPay / PhonePe)
                </button>
              </div>

              {paymentMethod === "upi" && (
                <div className="p-3 bg-yellow-50 border border-yellow-300 rounded-xl text-xs space-y-2">
                  <p className="font-bold text-gray-800">
                    UPI ID: <span className="select-all text-green-800">{STORE_UPI_ID}</span>
                  </p>
                  <a
                    href={`upi://pay?pa=${STORE_UPI_ID}&pn=ApnaKirana&am=${grandTotal}&cu=INR`}
                    className="block text-center bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold"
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
              className="w-full bg-green-700 hover:bg-green-800 text-white py-3.5 rounded-xl font-extrabold text-sm shadow-md disabled:opacity-60"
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
            className="max-w-md mx-auto w-full bg-green-700 hover:bg-green-800 text-white px-4 py-3 rounded-2xl shadow-lg flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5 text-left">
              <ShoppingBag className="w-5 h-5" />
              <div>
                <p className="text-xs font-extrabold">
                  {totalQty} सामान • ₹{grandTotal}
                </p>
                {totalSavings > 0 && (
                  <p className="text-[10px] text-green-100">₹{totalSavings} की बचत</p>
                )}
              </div>
            </div>
            <span className="text-xs font-extrabold bg-green-800 px-3 py-1.5 rounded-xl">
              कार्ट देखें →
            </span>
          </button>
        </div>
      )}
    </div>
  );
}