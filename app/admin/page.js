"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
  LogOut,
  Package,
  ClipboardList,
  Phone,
  ExternalLink,
  RefreshCw,
  Trash2,
} from "lucide-react";

export default function AdminPanel() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("orders");
  const [refreshing, setRefreshing] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("आटा और चावल");
  const [newUnit, setNewUnit] = useState("1 kg");
  const [newMrp, setNewMrp] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");

  const prevOrderCount = useRef(null);

  function playNewOrderSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [880, 1100].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.18);
        osc.stop(ctx.currentTime + i * 0.18 + 0.16);
      });
    } catch {}
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadData();
    });

    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      loadData();
    }, 15000);
    return () => clearInterval(timer);
  }, [session]);

  async function handleInstallAdminApp() {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setInstallPrompt(null);
  }

  async function handleLogin(e) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert("गलत ईमेल या पासवर्ड!");
    else {
      setSession(data.session);
      loadData();
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
  }

  async function loadData() {
    setRefreshing(true);
    const { data: ord } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (ord) {
      if (prevOrderCount.current !== null && ord.length > prevOrderCount.current) {
        playNewOrderSound();
      }
      prevOrderCount.current = ord.length;
      setOrders(ord);
    }

    const { data: prod } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });
    if (prod) setProducts(prod);
    setRefreshing(false);
  }

  async function updateOrderStatus(id, status) {
    await supabase.from("orders").update({ status }).eq("id", id);
    loadData();
  }

  async function addProduct(e) {
    e.preventDefault();
    const { error } = await supabase.from("products").insert([
      {
        name: newName.trim(),
        category: newCategory.trim(),
        unit: newUnit.trim(),
        mrp: Number(newMrp),
        selling_price: Number(newPrice),
        image_url: newImageUrl.trim() || null,
        in_stock: true,
      },
    ]);

    if (error) {
      alert("सामान जोड़ने में समस्या आई: " + error.message);
      return;
    }

    setNewName("");
    setNewMrp("");
    setNewPrice("");
    setNewImageUrl("");
    loadData();
    alert("नया सामान जुड़ गया!");
  }

  async function toggleStock(id, currentStatus) {
    await supabase.from("products").update({ in_stock: !currentStatus }).eq("id", id);
    loadData();
  }

  async function deleteProduct(id, name) {
    if (!confirm(`क्या आप "${name}" को लिस्ट से हटाना चाहते हैं?`)) return;
    await supabase.from("products").delete().eq("id", id);
    loadData();
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
        <form onSubmit={handleLogin} className="bg-white p-6 rounded-2xl shadow-md w-full max-w-sm space-y-4">
          <h1 className="text-xl font-bold text-center text-gray-800">Zavik एडमिन लॉगिन 🔐</h1>
          <input
            required
            type="email"
            placeholder="एडमिन ईमेल"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2.5 rounded-lg text-sm"
          />
          <input
            required
            type="password"
            placeholder="पासवर्ड"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2.5 rounded-lg text-sm"
          />
          <button type="submit" className="w-full bg-teal-800 text-white py-2.5 rounded-lg font-bold">
            लॉगिन करें
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 max-w-3xl mx-auto pb-10">
      <div className="bg-teal-900 text-white p-4 flex justify-between items-center sticky top-0 z-20">
        <h1 className="font-bold text-lg">Zavik Partner (Admin)</h1>
        <div className="flex items-center gap-2">
          {installPrompt && (
            <button
              onClick={handleInstallAdminApp}
              className="text-xs bg-amber-400 text-teal-950 font-bold px-3 py-1.5 rounded"
            >
              📲 Admin App
            </button>
          )}
          <button
            onClick={loadData}
            className="text-xs bg-teal-800 hover:bg-teal-700 px-3 py-1.5 rounded flex items-center gap-1"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? "animate-spin" : ""}`} /> रिफ्रेश
          </button>
          <button
            onClick={handleLogout}
            className="text-xs bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded flex items-center gap-1"
          >
            <LogOut className="w-3 h-3" /> लॉगआउट
          </button>
        </div>
      </div>

      <div className="flex border-b bg-white">
        <button
          onClick={() => setTab("orders")}
          className={`flex-1 py-3 font-semibold text-sm flex items-center justify-center gap-2 ${
            tab === "orders" ? "border-b-2 border-teal-700 text-teal-800" : "text-gray-500"
          }`}
        >
          <ClipboardList className="w-4 h-4" /> ऑर्डर्स ({orders.length})
        </button>
        <button
          onClick={() => setTab("products")}
          className={`flex-1 py-3 font-semibold text-sm flex items-center justify-center gap-2 ${
            tab === "products" ? "border-b-2 border-teal-700 text-teal-800" : "text-gray-500"
          }`}
        >
          <Package className="w-4 h-4" /> सामान मैनेज करें ({products.length})
        </button>
      </div>

      {tab === "orders" ? (
        <div className="p-4 space-y-4">
          {orders.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-10">अभी कोई ऑर्डर नहीं आया है।</p>
          ) : (
            orders.map((order) => {
              const cleanPhone = (order.phone || "").replace(/\D/g, "").slice(-10);
              const waText = encodeURIComponent(
                `नमस्ते ${order.customer_name}, आपका Zavik राशन ऑर्डर #${order.id} (₹${order.total_amount}) कन्फर्म हो गया है।`
              );
              const mapUrl = order.address?.match(/https:\/\/maps\.google\.com\/\?q=[^\s\]]+/)?.[0];

              return (
                <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-xs font-bold bg-gray-100 px-2 py-0.5 rounded">
                        ऑर्डर #{order.id}
                      </span>
                      <h3 className="font-bold text-gray-800 mt-1">{order.customer_name}</h3>
                      <p className="text-xs text-gray-600">{order.address}</p>
                    </div>
                    <select
                      value={order.status || "Pending"}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className={`text-xs font-bold p-1.5 rounded border ${
                        order.status === "Delivered"
                          ? "bg-green-100 text-green-800"
                          : order.status === "Packed"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Packed">Packed</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`tel:${cleanPhone}`}
                      className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded flex items-center gap-1 font-semibold"
                    >
                      <Phone className="w-3 h-3" /> {order.phone}
                    </a>
                    <a
                      href={`https://wa.me/91${cleanPhone}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded font-semibold"
                    >
                      WhatsApp मैसेज भेजें
                    </a>
                    {mapUrl && (
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs bg-amber-50 text-amber-800 px-3 py-1.5 rounded font-semibold"
                      >
                        🗺️ Maps खोलें
                      </a>
                    )}
                  </div>

                  {order.parchi_url && (
                    <div className="pt-1">
                      <a
                        href={order.parchi_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-amber-700 underline flex items-center gap-1 font-semibold"
                      >
                        <ExternalLink className="w-3 h-3" /> ग्राहक की पर्ची देखें
                      </a>
                    </div>
                  )}

                  {order.items && order.items.length > 0 && (
                    <div className="bg-slate-50 p-2.5 rounded text-xs space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {item.name} ({item.unit}) × {item.qty}
                          </span>
                          <span>₹{item.selling_price * item.qty}</span>
                        </div>
                      ))}
                      <div className="border-t pt-1 font-bold flex justify-between text-sm">
                        <span>कुल बिल:</span>
                        <span>₹{order.total_amount}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="p-4 space-y-6">
          <form onSubmit={addProduct} className="bg-white p-4 rounded-xl shadow-sm border space-y-3">
            <h2 className="font-bold text-sm text-gray-800">+ नया सामान जोड़ें</h2>
            <input
              required
              placeholder="सामान का नाम (उदा. बासमती चावल)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full border p-2 rounded text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="कैटेगरी (आटा और चावल, मसाले)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="border p-2 rounded text-sm"
              />
              <input
                required
                placeholder="वजन (1 kg, 500 g)"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="border p-2 rounded text-sm"
              />
              <input
                required
                type="number"
                placeholder="MRP (₹)"
                value={newMrp}
                onChange={(e) => setNewMrp(e.target.value)}
                className="border p-2 rounded text-sm"
              />
              <input
                required
                type="number"
                placeholder="आपका रेट (₹)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="border p-2 rounded text-sm"
              />
            </div>
            <input
              type="url"
              placeholder="फोटो का लिंक (Image URL - वैकल्पिक)"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              className="w-full border p-2 rounded text-sm"
            />
            <button type="submit" className="w-full bg-teal-800 hover:bg-teal-900 text-white py-2.5 rounded font-bold text-sm">
              लिस्ट में जोड़ें
            </button>
          </form>

          <div className="space-y-2">
            {products.map((p) => (
              <div key={p.id} className="bg-white p-3 rounded border flex justify-between items-center gap-2">
                <div>
                  <p className="font-semibold text-sm">
                    {p.name} ({p.unit})
                  </p>
                  <p className="text-xs text-gray-500">
                    रेट: ₹{p.selling_price} (MRP: ₹{p.mrp})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleStock(p.id, p.in_stock)}
                    className={`text-xs px-3 py-1 rounded font-bold ${
                      p.in_stock ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.in_stock ? "In Stock" : "Out of Stock"}
                  </button>
                  <button
                    onClick={() => deleteProduct(p.id, p.name)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                    title="हटाएं"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}