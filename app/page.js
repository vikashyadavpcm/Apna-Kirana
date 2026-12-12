"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { ShoppingCart, Upload, Search, Plus, Minus, CheckCircle } from "lucide-react";

export default function GroceryStore() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [parchiFile, setParchiFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data } = await supabase.from("products").select("*").eq("in_stock", true).order("id");
    if (data) setProducts(data);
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
      if (updated[id].qty > 1) updated[id].qty -= 1;
      else delete updated[id];
      return updated;
    });
  };

  const cartItems = Object.values(cart);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.selling_price * item.qty, 0);

  async function handleOrder(e) {
    e.preventDefault();
    if (cartItems.length === 0 && !parchiFile) {
      alert("कृपया कार्ट में सामान जोड़ें या राशन की पर्ची अपलोड करें!");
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
        customer_name: name,
        phone,
        address,
        items: cartItems,
        total_amount: totalAmount,
        parchi_url: parchiUrl,
      },
    ]);

    setLoading(false);
    if (!error) {
      setOrderSuccess(true);
      setCart({});
      setParchiFile(null);
    } else {
      alert("ऑर्डर भेजने में समस्या आई, पुनः प्रयास करें।");
    }
  }

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (orderSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-green-50 max-w-md mx-auto">
        <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800">ऑर्डर कन्फर्म हो गया!</h1>
        <p className="text-gray-600 mt-2">हम जल्द ही आपके पते पर राशन डिलीवर करेंगे। पेमेंट डिलीवरी के समय (Cash/UPI) करें।</p>
        <button
          onClick={() => { setOrderSuccess(false); setShowCheckout(false); }}
          className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold"
        >
          होम पेज पर जाएं
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 max-w-md mx-auto shadow-md">
      <div className="bg-green-600 text-white p-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold">अपना किराना स्टोर 🛒</h1>
        <p className="text-xs text-green-100">तेज़ होम डिलीवरी • बाज़ार से सस्ता रेट</p>
        <div className="mt-3 relative text-gray-800">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="आटा, दाल, तेल खोजें..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg text-sm outline-none bg-white"
          />
        </div>
      </div>

      <div className="m-4 p-3 bg-yellow-50 border border-yellow-300 rounded-lg flex items-center justify-between">
        <div>
          <p className="font-semibold text-sm text-gray-800">पर्ची से ऑर्डर करें 📝</p>
          <p className="text-xs text-gray-600">लिस्ट की फोटो खींचें और भेजें</p>
        </div>
        <button
          onClick={() => setShowCheckout(true)}
          className="bg-yellow-500 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1"
        >
          <Upload className="w-4 h-4" /> फोटो भेजें
        </button>
      </div>

      {!showCheckout ? (
        <div className="px-4 space-y-3">
          {filteredProducts.map((item) => {
            const qty = cart[item.id]?.qty || 0;
            return (
              <div key={item.id} className="bg-white p-3 rounded-lg shadow-sm flex justify-between items-center border">
                <div>
                  <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600">{item.category}</span>
                  <h3 className="font-semibold text-gray-800 text-sm mt-1">{item.name}</h3>
                  <p className="text-xs text-gray-500">{item.unit}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-bold text-green-700">₹{item.selling_price}</span>
                    <span className="text-xs text-gray-400 line-through">₹{item.mrp}</span>
                  </div>
                </div>

                {qty === 0 ? (
                  <button
                    onClick={() => addToCart(item)}
                    className="border border-green-600 text-green-600 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-50"
                  >
                    + जोड़ें
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-green-600 text-white px-2 py-1 rounded-lg">
                    <button onClick={() => removeFromCart(item.id)}><Minus className="w-4 h-4" /></button>
                    <span className="font-bold text-sm px-1">{qty}</span>
                    <button onClick={() => addToCart(item)}><Plus className="w-4 h-4" /></button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <form onSubmit={handleOrder} className="p-4 bg-white m-4 rounded-lg shadow space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="font-bold text-gray-800">डिलीवरी की जानकारी</h2>
            <button type="button" onClick={() => setShowCheckout(false)} className="text-xs text-red-500">वापस जाएं</button>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700">राशन की पर्ची (वैकल्पिक)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setParchiFile(e.target.files[0])}
              className="w-full text-xs mt-1 border p-2 rounded"
            />
          </div>

          <input
            required
            type="text"
            placeholder="आपका पूरा नाम"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2.5 rounded-lg text-sm"
          />
          <input
            required
            type="tel"
            placeholder="मोबाइल नंबर (WhatsApp)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border p-2.5 rounded-lg text-sm"
          />
          <textarea
            required
            placeholder="पूरा पता (मकान नंबर, गली, कॉलोनी)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border p-2.5 rounded-lg text-sm"
            rows="3"
          />

          <div className="bg-gray-50 p-3 rounded text-sm flex justify-between font-bold">
            <span>कुल बिल (Cash/UPI on Delivery):</span>
            <span>₹{totalAmount}</span>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold"
          >
            {loading ? "ऑर्डर भेजा जा रहा है..." : "ऑर्डर कन्फर्म करें"}
          </button>
        </form>
      )}

      {!showCheckout && cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-green-700 text-white p-4 flex justify-between items-center shadow-lg">
          <div>
            <p className="text-xs">{cartItems.length} आइटम कार्ट में</p>
            <p className="font-bold text-lg">₹{totalAmount}</p>
          </div>
          <button
            onClick={() => setShowCheckout(true)}
            className="bg-white text-green-700 px-5 py-2 rounded-lg font-bold text-sm flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" /> आगे बढ़ें
          </button>
        </div>
      )}
    </div>
  );
}
