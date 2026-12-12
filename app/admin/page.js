"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { LogOut, Package, ClipboardList, Phone, ExternalLink } from "lucide-react";

export default function AdminPanel() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("orders"); // 'orders' या 'products'

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  // नया सामान जोड़ने के लिए स्टेट
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("राशन");
  const [newUnit, setNewUnit] = useState("1 kg");
  const [newMrp, setNewMrp] = useState("");
  const [newPrice, setNewPrice] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadData();
    });
  }, []);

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
    const { data: ord } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (ord) setOrders(ord);

    const { data: prod } = await supabase.from("products").select("*").order("id", { ascending: false });
    if (prod) setProducts(prod);
  }

  async function updateOrderStatus(id, status) {
    await supabase.from("orders").update({ status }).eq("id", id);
    loadData();
  }

  async function addProduct(e) {
    e.preventDefault();
    await supabase.from("products").insert([
      { name: newName, category: newCategory, unit: newUnit, mrp: Number(newMrp), selling_price: Number(newPrice) },
    ]);
    setNewName(""); setNewMrp(""); setNewPrice("");
    loadData();
    alert("नया सामान जुड़ गया!");
  }

  async function toggleStock(id, currentStatus) {
    await supabase.from("products").update({ in_stock: !currentStatus }).eq("id", id);
    loadData();
  }

  // अगर लॉगिन नहीं है तो लॉगिन स्क्रीन दिखाएं
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <form onSubmit={handleLogin} className="bg-white p-6 rounded-xl shadow-md w-full max-w-sm space-y-4">
          <h1 className="text-xl font-bold text-center text-gray-800">स्टोर एडमिन लॉगिन 🔐</h1>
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
          <button type="submit" className="w-full bg-green-600 text-white py-2.5 rounded-lg font-bold">
            लॉगिन करें
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 max-w-2xl mx-auto pb-10">
      {/* एडमिन हेडर */}
      <div className="bg-gray-900 text-white p-4 flex justify-between items-center">
        <h1 className="font-bold text-lg">किराना एडमिन पैनल</h1>
        <button onClick={handleLogout} className="text-xs bg-red-600 px-3 py-1.5 rounded flex items-center gap-1">
          <LogOut className="w-3 h-3" /> लॉगआउट
        </button>
      </div>

      {/* टैब्स */}
      <div className="flex border-b bg-white">
        <button
          onClick={() => setTab("orders")}
          className={`flex-1 py-3 font-semibold text-sm flex items-center justify-center gap-2 ${tab === "orders" ? "border-b-2 border-green-600 text-green-600" : "text-gray-500"}`}
        >
          <ClipboardList className="w-4 h-4" /> ऑर्डर्स ({orders.length})
        </button>
        <button
          onClick={() => setTab("products")}
          className={`flex-1 py-3 font-semibold text-sm flex items-center justify-center gap-2 ${tab === "products" ? "border-b-2 border-green-600 text-green-600" : "text-gray-500"}`}
        >
          <Package className="w-4 h-4" /> सामान मैनेज करें
        </button>
      </div>

      {/* ऑर्डर्स लिस्ट */}
      {tab === "orders" ? (
        <div className="p-4 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-4 rounded-lg shadow-sm border space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold bg-gray-100 px-2 py-0.5 rounded">ऑर्डर #{order.id}</span>
                  <h3 className="font-bold text-gray-800 mt-1">{order.customer_name}</h3>
                  <p className="text-xs text-gray-600">{order.address}</p>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                  className={`text-xs font-bold p-1.5 rounded border ${order.status === "Delivered" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                >
                  <option value="Pending">Pending</option>
                  <option value="Packed">Packed</option>
                  <option value="Delivered">Delivered</option>
                </select>
              </div>

              {/* कस्टमर को कॉल या WhatsApp करने का लिंक */}
              <div className="flex gap-2 pt-1">
                <a href={`tel:${order.phone}`} className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded flex items-center gap-1 font-semibold">
                  <Phone className="w-3 h-3" /> {order.phone}
                </a>
                <a
                  href={`https://wa.me{order.phone}?text=नमस्ते ${order.customer_name}, आपका राशन ऑर्डर #${order.id} कन्फर्म हो गया है।`}
                  target="_blank"
                  className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded font-semibold"
                >
                  WhatsApp मैसेज भेजें
                </a>
              </div>

              {/* पर्ची की फोटो */}
              {order.parchi_url && (
                <div className="pt-2">
                  <a href={order.parchi_url} target="_blank" className="text-xs text-yellow-700 underline flex items-center gap-1 font-semibold">
                    <ExternalLink className="w-3 h-3" /> ग्राहक की पर्ची देखें
                  </a>
                </div>
              )}

              {/* ऑर्डर किए गए आइटम्स */}
              {order.items && order.items.length > 0 && (
                <div className="bg-gray-50 p-2 rounded text-xs space-y-1">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{item.name} ({item.unit}) x {item.qty}</span>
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
          ))}
        </div>
      ) : (
        /* नया सामान जोड़ने और स्टॉक बदलने का सेक्शन */
        <div className="p-4 space-y-6">
          <form onSubmit={addProduct} className="bg-white p-4 rounded-lg shadow-sm border space-y-3">
            <h2 className="font-bold text-sm text-gray-800">+ नया सामान जोड़ें</h2>
            <input required placeholder="सामान का नाम (उदा. बासमती चावल)" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full border p-2 rounded text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="कैटेगरी (राशन, मसाले)" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="border p-2 rounded text-sm" />
              <input required placeholder="वजन (1 kg, 500 g)" value={newUnit} onChange={(e) => setNewUnit(e.target.value)} className="border p-2 rounded text-sm" />
              <input required type="number" placeholder="MRP (₹)" value={newMrp} onChange={(e) => setNewMrp(e.target.value)} className="border p-2 rounded text-sm" />
              <input required type="number" placeholder="आपका रेट (₹)" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="border p-2 rounded text-sm" />
            </div>
            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded font-bold text-sm">लिस्ट में जोड़ें</button>
          </form>

          <div className="space-y-2">
            {products.map((p) => (
              <div key={p.id} className="bg-white p-3 rounded border flex justify-between items-center">
                <div>
                  <p className="font-semibold text-sm">{p.name} ({p.unit})</p>
                  <p className="text-xs text-gray-500">रेट: ₹{p.selling_price} (MRP: ₹{p.mrp})</p>
                </div>
                <button
                  onClick={() => toggleStock(p.id, p.in_stock)}
                  className={`text-xs px-3 py-1 rounded font-bold ${p.in_stock ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                >
                  {p.in_stock ? "In Stock" : "Out of Stock"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
