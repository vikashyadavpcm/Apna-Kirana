"use client";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import {
  RefreshCw,
  LogOut,
  ClipboardList,
  Package,
  Phone,
  MessageCircle,
  MapPin,
  FileText,
  Search,
  Plus,
  Trash2,
  Clock,
  Upload,
} from "lucide-react";

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("orders");
  const [refreshing, setRefreshing] = useState(false);

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [prodSearch, setProdSearch] = useState("");

  // Add Product States
  const [newName, setNewName] = useState("");
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState("");
  const [uploadingId, setUploadingId] = useState(null);
  const [productSearch, setProductSearch] = useState("");
  const [editItem, setEditItem] = useState(null);
  const [newCategory, setNewCategory] = useState("Atta & Rice");
  const [newUnit, setNewUnit] = useState("1 kg");
  const [newMrp, setNewMrp] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);

  const prevOrderCount = useRef(null);

  function playNewOrderSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [880, 1100].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.18);
        osc.stop(ctx.currentTime + i * 0.18 + 0.15);
      });
    } catch {}
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadData();
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      if (sess) loadData();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      loadData();
    }, 15000);
    return () => clearInterval(interval);
  }, [session]);

  async function handleLogin(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert("लॉगिन फेल: " + error.message);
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

  async function handleProductImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const fileName = `prod_${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
    const { error } = await supabase.storage.from("parchi").upload(fileName, file);
    if (error) {
      alert("फोटो अपलोड में दिक्कत: " + error.message);
      setUploadingImg(false);
      return;
    }
    const { data } = supabase.storage.from("parchi").getPublicUrl(fileName);
    setNewImageUrl(data.publicUrl);
    setUploadingImg(false);
  }

  async function compressAndUploadImage(file) {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = URL.createObjectURL(file);
    });
    const maxDim = 600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    const fileName = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`;
    const { error: upErr } = await supabase.storage
      .from("product-images")
      .upload(fileName, blob, { contentType: "image/jpeg", upsert: true });
    if (upErr) throw upErr;
    const { data } = supabase.storage.from("product-images").getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handleItemPhotoChange(itemId, fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0) return;
    setUploadingId(itemId);
    try {
      const existingItem = products.find((x) => x.id === itemId);
      const prevImages = Array.isArray(existingItem?.images) && existingItem.images.length > 0
        ? existingItem.images.filter(Boolean)
        : existingItem?.image_url
          ? [existingItem.image_url]
          : [];
      const uploaded = [];
      for (const f of files) {
        uploaded.push(await compressAndUploadImage(f));
      }
      const nextImages = [...prevImages, ...uploaded];
      const { error } = await supabase
        .from("products")
        .update({ image_url: nextImages[0] || null, images: nextImages })
        .eq("id", itemId);
      if (error) throw error;
      loadData();
    } catch (err) {
      alert("फोटो अपलोड में समस्या आई: " + (err.message || err));
    } finally {
      setUploadingId(null);
    }
  }

  async function handleEditAddPhotos(fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0 || !editItem) return;
    setUploadingId("edit");
    try {
      const prevImages = Array.isArray(editItem.images) && editItem.images.length > 0
        ? editItem.images.filter(Boolean)
        : editItem.image_url
          ? [editItem.image_url]
          : [];
      const uploaded = [];
      for (const f of files) {
        uploaded.push(await compressAndUploadImage(f));
      }
      const nextImages = [...prevImages, ...uploaded];
      setEditItem({ ...editItem, image_url: nextImages[0] || null, images: nextImages });
    } catch (err) {
      alert("फोटो अपलोड में समस्या आई: " + (err.message || err));
    } finally {
      setUploadingId(null);
    }
  }

  async function saveEditItem(e) {
    e.preventDefault();
    if (!editItem) return;
    const { error } = await supabase
      .from("products")
      .update({
        name: editItem.name.trim(),
        category: editItem.category.trim(),
        unit: editItem.unit.trim(),
        mrp: Number(editItem.mrp),
        selling_price: Number(editItem.selling_price),
        image_url: (Array.isArray(editItem.images) && editItem.images.length > 0 ? editItem.images[0] : editItem.image_url?.trim()) || null,
        images: Array.isArray(editItem.images) ? editItem.images.filter(Boolean) : (editItem.image_url?.trim() ? [editItem.image_url.trim()] : []),
      })
      .eq("id", editItem.id);
    if (error) {
      alert("अपडेट में समस्या आई: " + error.message);
      return;
    }
    setEditItem(null);
    loadData();
  }

  async function addProduct(e) {
    e.preventDefault();
    setUploadingId("new");
    try {
      let finalImageUrl = newImageUrl.trim() || null;
      if (newImageFile) {
        finalImageUrl = await compressAndUploadImage(newImageFile);
      }
      const { error } = await supabase.from("products").insert([
        {
          name: newName.trim(),
          category: newCategory.trim(),
          unit: newUnit.trim(),
          mrp: Number(newMrp),
          selling_price: Number(newPrice),
          image_url: finalImageUrl,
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
      setNewImageFile(null);
      setNewImagePreview("");
      loadData();
      alert("नया सामान फोटो के साथ जुड़ गया!");
    } catch (err) {
      alert("फोटो अपलोड में समस्या आई: " + (err.message || err));
    } finally {
      setUploadingId(null);
    }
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

  const todayStr = new Date().toDateString();
  const pendingCount = orders.filter((o) => !o.status || o.status === "Pending").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;
  const todayRevenue = orders
    .filter((o) => new Date(o.created_at).toDateString() === todayStr && o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const filteredOrders = orders.filter((o) => {
    const status = o.status || "Pending";
    const matchStatus = orderFilter === "All" || status === orderFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      (o.customer_name || "").toLowerCase().includes(q) ||
      (o.phone || "").includes(q) ||
      (o.address || "").toLowerCase().includes(q) ||
      String(o.id).includes(q);
    return matchStatus && matchSearch;
  });

  const filteredProducts = products.filter((p) => {
    const q = prodSearch.trim().toLowerCase();
    return !q || (p.name || "").toLowerCase().includes(q) || (p.category || "").toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-slate-50 max-w-3xl mx-auto pb-12 font-sans">
      {/* Top Header */}
      <div className="bg-teal-900 text-white p-4 flex justify-between items-center sticky top-0 z-20 shadow">
        <div>
          <h1 className="font-bold text-lg leading-tight">Zavik Partner</h1>
          <p className="text-[11px] text-amber-300">Live Orders &amp; Store Control</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="text-xs bg-teal-800 hover:bg-teal-700 px-3 py-1.5 rounded-lg flex items-center gap-1 font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} /> रिफ्रेश
          </button>
          <button
            onClick={handleLogout}
            className="text-xs bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg flex items-center gap-1 font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" /> लॉगआउट
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b bg-white sticky top-[64px] z-10">
        <button
          onClick={() => setTab("orders")}
          className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 ${
            tab === "orders" ? "border-b-2 border-teal-700 text-teal-800" : "text-gray-500"
          }`}
        >
          <ClipboardList className="w-4 h-4" /> ऑर्डर्स ({orders.length})
        </button>
        <button
          onClick={() => setTab("products")}
          className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 ${
            tab === "products" ? "border-b-2 border-teal-700 text-teal-800" : "text-gray-500"
          }`}
        >
          <Package className="w-4 h-4" /> सामान ({products.length})
        </button>
      </div>

      {tab === "orders" ? (
        <div className="p-4 space-y-4">
          {/* Summary Stats */}
          <div className="grid grid-cols-4 gap-2">
            <div className="bg-white p-2.5 rounded-xl border text-center">
              <p className="text-[10px] text-gray-500 font-semibold">कुल ऑर्डर</p>
              <p className="text-base font-black text-gray-900">{orders.length}</p>
            </div>
            <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-center">
              <p className="text-[10px] text-amber-800 font-semibold">पेंडिंग</p>
              <p className="text-base font-black text-amber-900">{pendingCount}</p>
            </div>
            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 text-center">
              <p className="text-[10px] text-emerald-800 font-semibold">डिलीवर्ड</p>
              <p className="text-base font-black text-emerald-900">{deliveredCount}</p>
            </div>
            <div className="bg-teal-50 p-2.5 rounded-xl border border-teal-200 text-center">
              <p className="text-[10px] text-teal-800 font-semibold">आज की सेल</p>
              <p className="text-base font-black text-teal-900">₹{todayRevenue}</p>
            </div>
          </div>

          {/* Search & Status Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="नाम, मोबाइल नंबर, या एरिया से ऑर्डर खोजें..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white border rounded-xl text-xs"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {["All", "Pending", "Packed", "Out for Delivery", "Delivered", "Cancelled"].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${
                    orderFilter === st
                      ? "bg-teal-900 text-white"
                      : "bg-white border text-gray-600"
                  }`}
                >
                  {st === "All" ? "All" : st}
                </button>
              ))}
            </div>
          </div>

          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-10">कोई ऑर्डर नहीं मिला।</p>
          ) : (
            filteredOrders.map((order) => {
              const cleanPhone = (order.phone || "").replace(/\D/g, "").slice(-10);
              const waText = encodeURIComponent(
                `नमस्ते ${order.customer_name || ""}, आपका Zavik Atta, Rice & Dal ऑर्डर #${order.id} (₹${order.total_amount}) कन्फर्म हो गया है।`
              );
              const rawAddress = order.address || "";
              const gpsMatch = rawAddress.match(/https:\/\/maps\.google\.com\/\?q=[^\s\]]+/);
              const cleanAddress = rawAddress.replace(/\[GPS:[^\]]+\]/g, "").trim();
              const mapUrl =
                gpsMatch?.[0] ||
                (cleanAddress
                  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleanAddress)}`
                  : null);

              let itemsList = [];
              if (Array.isArray(order.items)) {
                itemsList = order.items;
              } else if (typeof order.items === "string") {
                try {
                  itemsList = JSON.parse(order.items);
                } catch {}
              }

              const orderTime = order.created_at
                ? new Date(order.created_at).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "";

              return (
                <div key={order.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 space-y-3">
                  {/* Order Header */}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black bg-teal-900 text-white px-2 py-0.5 rounded-md">
                          ऑर्डर #{order.id}
                        </span>
                        <span className="text-[11px] text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {orderTime}
                        </span>
                      </div>
                      <h3 className="font-black text-base text-gray-900 mt-1.5">
                        {order.customer_name || "ग्राहक"}
                      </h3>
                      <p className="text-xs font-bold text-teal-800">
                        📞 {cleanPhone || order.phone || "नंबर उपलब्ध नहीं"}
                      </p>
                    </div>

                    <select
                      value={order.status || "Pending"}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className={`text-xs font-bold p-2 rounded-lg border ${
                        order.status === "Delivered"
                          ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                          : order.status === "Cancelled"
                          ? "bg-red-100 text-red-800 border-red-300"
                          : "bg-amber-100 text-amber-900 border-amber-300"
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Packed">Packed</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Delivery Location */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 space-y-2">
                    <p className="text-xs text-gray-700 font-medium flex items-start gap-1.5">
                      <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{cleanAddress || "पता दर्ज नहीं है"}</span>
                    </p>
                    {mapUrl && (
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs bg-amber-100 text-amber-950 px-3 py-1.5 rounded-lg font-bold"
                      >
                        🗺️ Google Maps पर लोकेशन देखें
                      </a>
                    )}
                  </div>

                  {/* Items List */}
                  {itemsList.length > 0 && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 space-y-1">
                      <p className="text-[11px] font-bold text-gray-500 uppercase mb-1">
                        ऑर्डर किए गए सामान:
                      </p>
                      {itemsList.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-xs text-gray-800">
                          <span>
                            {it.name} × <b>{it.qty || 1}</b>
                          </span>
                          <span className="font-bold">
                            ₹{Number(it.selling_price || 0) * Number(it.qty || 1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Total & Parchi */}
                  <div className="flex justify-between items-center pt-1 border-t">
                    <span className="text-sm font-black text-gray-900">
                      कुल बिल: ₹{order.total_amount}
                    </span>
                    {order.parchi_url && (
                      <a
                        href={order.parchi_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs bg-teal-50 text-teal-800 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 border border-teal-200"
                      >
                        <FileText className="w-3.5 h-3.5" /> पर्ची फोटो देखें
                      </a>
                    )}
                  </div>

                  {/* Call & WhatsApp Actions */}
                  {cleanPhone && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <a
                        href={`tel:${cleanPhone}`}
                        className="flex items-center justify-center gap-1.5 bg-teal-900 text-white py-2 rounded-xl text-xs font-bold"
                      >
                        <Phone className="w-3.5 h-3.5" /> कॉल करें
                      </a>
                      <a
                        href={`https://wa.me/91${cleanPhone}?text=${waText}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-emerald-600 text-white py-2 rounded-xl text-xs font-bold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp कन्फर्म
                      </a>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="p-4 space-y-5">
          {/* Add New Product Form */}
          <form onSubmit={addProduct} className="bg-white p-4 rounded-2xl shadow-sm border space-y-3">
            <h2 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-teal-800" /> नया सामान जोड़ें
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="सामान का नाम"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="border p-2 rounded-lg text-xs col-span-2"
              />
              <input
                required
                placeholder="कैटेगरी (जैसे: Atta, Rice & Dal)"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="border p-2 rounded-lg text-xs"
              />
              <input
                required
                placeholder="वजन/यूनिट (जैसे: 1 kg)"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="border p-2 rounded-lg text-xs"
              />
              <input
                required
                type="number"
                placeholder="MRP (₹)"
                value={newMrp}
                onChange={(e) => setNewMrp(e.target.value)}
                className="border p-2 rounded-lg text-xs"
              />
              <input
                required
                type="number"
                placeholder="बिक्री रेट (₹)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="border p-2 rounded-lg text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer bg-slate-100 border px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                {uploadingImg ? "अपलोड हो रहा है..." : "फोटो अपलोड करें"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductImageUpload}
                  className="hidden"
                />
              </label>
              {newImageUrl && <span className="text-[11px] text-emerald-700 font-bold">✅ फोटो तैयार</span>}
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 p-3 rounded-xl border border-dashed border-teal-300 bg-teal-50/40">
                <label className="cursor-pointer bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg">
                  📷 फोटो चुनें (Gallery / Camera)
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setNewImageFile(f);
                        setNewImagePreview(URL.createObjectURL(f));
                      }
                    }}
                  />
                </label>
                {newImagePreview ? (
                  <div className="flex items-center gap-2">
                    <img src={newImagePreview} alt="Preview" className="w-12 h-12 rounded-lg object-contain bg-white border" />
                    <button
                      type="button"
                      onClick={() => { setNewImageFile(null); setNewImagePreview(""); }}
                      className="text-xs text-red-600 font-bold"
                    >
                      हटाएं
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-gray-500">या ऊपर Image URL भी डाल सकते हैं</span>
                )}
              </div>
              <button
              type="submit"
              className="w-full bg-teal-900 text-white py-2.5 rounded-xl text-xs font-bold"
            >
              लिस्ट में जोड़ें
            </button>
          </form>

          {/* Search Products */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="सामान खोजें..."
              value={prodSearch}
              onChange={(e) => setProdSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-white border rounded-xl text-xs"
            />
          </div>

          {/* Product List */}
          <div className="space-y-2">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white p-3 rounded-xl border flex justify-between items-center gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.image_url ? <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-contain bg-slate-50 border shrink-0" /> : <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-xs text-gray-400 shrink-0">📦</div>}
                  <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{p.name}</p>
                  <p className="text-[11px] text-gray-500">
                    {p.category} • {p.unit} • ₹{p.selling_price}
                  </p>
                </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <label className="cursor-pointer px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-100 text-sky-800 hover:bg-sky-200">
                    {uploadingId === p.id ? "अपलोड..." : `📷 फोटो${Array.isArray(p.images) && p.images.length > 0 ? ` (${p.images.length})` : ""}`}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      multiple
                      onChange={(e) => handleItemPhotoChange(p.id, e.target.files)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditItem({ ...p })}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-800 hover:bg-amber-200"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => toggleStock(p.id, p.in_stock)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                      p.in_stock
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.in_stock ? "In Stock" : "Out"}
                  </button>
                  <button
                    onClick={() => deleteProduct(p.id, p.name)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={saveEditItem} className="bg-white rounded-2xl p-5 w-full max-w-md space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900">सामान एडिट करें</h3>
              <button type="button" onClick={() => setEditItem(null)} className="text-gray-500 font-bold">✕</button>
            </div>
            <input
              type="text"
              value={editItem.name}
              onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
              placeholder="सामान का नाम"
              className="w-full border rounded-xl px-3 py-2 text-sm text-gray-900"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={editItem.category || ""}
                onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
                placeholder="कैटेगरी"
                className="w-full border rounded-xl px-3 py-2 text-sm text-gray-900"
              />
              <input
                type="text"
                value={editItem.unit || ""}
                onChange={(e) => setEditItem({ ...editItem, unit: e.target.value })}
                placeholder="यूनिट (जैसे 1 kg)"
                className="w-full border rounded-xl px-3 py-2 text-sm text-gray-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={editItem.mrp}
                onChange={(e) => setEditItem({ ...editItem, mrp: e.target.value })}
                placeholder="MRP"
                className="w-full border rounded-xl px-3 py-2 text-sm text-gray-900"
                required
              />
              <input
                type="number"
                value={editItem.selling_price}
                onChange={(e) => setEditItem({ ...editItem, selling_price: e.target.value })}
                placeholder="Selling Price"
                className="w-full border rounded-xl px-3 py-2 text-sm text-gray-900"
                required
              />
            </div>
            <input
              type="text"
              value={editItem.image_url || ""}
              onChange={(e) => setEditItem({ ...editItem, image_url: e.target.value })}
              placeholder="Image URL (या नीचे से कई फोटो जोड़ें)"
              className="w-full border rounded-xl px-3 py-2 text-sm text-gray-900"
            />
            <div className="space-y-2 border border-dashed border-teal-300 rounded-xl p-2.5 bg-teal-50/40">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700">
                  प्रोडक्ट फोटो ({Array.isArray(editItem.images) ? editItem.images.length : (editItem.image_url ? 1 : 0)})
                </span>
                <label className="cursor-pointer bg-teal-700 hover:bg-teal-800 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {uploadingId === "edit" ? "अपलोड..." : "+ फोटो जोड़ें"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleEditAddPhotos(e.target.files)}
                  />
                </label>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {(Array.isArray(editItem.images) && editItem.images.length > 0
                  ? editItem.images
                  : editItem.image_url
                    ? [editItem.image_url]
                    : []
                ).map((url, idx) => (
                  <div key={idx} className="relative w-14 h-14 shrink-0 rounded-lg border bg-white p-0.5">
                    <img src={url} alt="" className="w-full h-full object-contain rounded" />
                    <button
                      type="button"
                      onClick={() => {
                        const base = Array.isArray(editItem.images) && editItem.images.length > 0
                          ? editItem.images
                          : editItem.image_url ? [editItem.image_url] : [];
                        const next = base.filter((_, i) => i !== idx);
                        setEditItem({ ...editItem, images: next, image_url: next[0] || "" });
                      }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditItem(null)} className="px-4 py-2 rounded-xl text-sm font-bold bg-gray-100 text-gray-700">
                रद्द करें
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl text-sm font-bold bg-teal-700 text-white">
                सेव करें
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}