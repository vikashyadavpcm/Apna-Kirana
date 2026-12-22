"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import {
  RefreshCw,
  LogOut,
  Package,
  ClipboardList,
  Search,
  MapPin,
  Phone,
  MessageCircle,
  Camera,
  Pencil,
  Trash2,
  Plus,
  X,
  FileText,
  Check,
} from "lucide-react";

const ENGLISH_CATEGORIES = [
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
  "Hair",
  "Skin & Face Care",
  "Baby Care",
  "Cleaners & Household",
  "Spiritual Needs",
  "Pet Store",
  "Electronics",
  "Stationery & Toys",
  "Kitchen & Appliances",
  "Kids Corner",
  "Paan Wala",
  "Photo Print & Copy",
];

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState("orders");
  const [refreshing, setRefreshing] = useState(false);

  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");

  const [products, setProducts] = useState([]);
  const [appUsers, setAppUsers] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [uploadingId, setUploadingId] = useState(null);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Atta, Rice & Dal");
  const [newUnit, setNewUnit] = useState("1 kg");
  const [newMrp, setNewMrp] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newImageFiles, setNewImageFiles] = useState([]);

  const [editItem, setEditItem] = useState(null);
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
        osc.start(ctx.currentTime + i * 0.16);
        osc.stop(ctx.currentTime + i * 0.16 + 0.14);
      });
    } catch {}
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_ev, sess) => {
      setSession(sess);
    });
    return () => listener?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    loadData();
    const timer = setInterval(loadData, 15000);
    return () => clearInterval(timer);
  }, [session]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginErr("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setLoginErr(error.message);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
  }

  async function loadData() {
    setRefreshing(true);
    try {
      const [{ data: ordData }, { data: prodData }] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("products").select("*").order("created_at", { ascending: false }),
      ]);
      if (ordData) {
        if (prevOrderCount.current !== null && ordData.length > prevOrderCount.current) {
          playNewOrderSound();
        }
        prevOrderCount.current = ordData.length;
        setOrders(ordData);
      }
      if (prodData) setProducts(prodData);
      try {
        const { data: userData } = await supabase
          .from("app_users")
          .select("*")
          .order("last_seen", { ascending: false });
        if (userData) setAppUsers(userData);
      } catch {}
    } finally {
      setRefreshing(false);
    }
  }

  async function compressAndUploadImage(file) {
    const objectUrl = URL.createObjectURL(file);
    let img;
    try {
      img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = objectUrl;
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }

    // Auto-resize any photo into a crisp centered 600x600 studio square (no crop, no stretch)
    const SIZE = 600;
    const PAD = 24;
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, SIZE, SIZE);

    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const maxInner = SIZE - PAD * 2;
    const scale = Math.min(maxInner / iw, maxInner / ih);
    const dw = Math.round(iw * scale);
    const dh = Math.round(ih * scale);
    const dx = Math.round((SIZE - dw) / 2);
    const dy = Math.round((SIZE - dh) / 2);
    ctx.drawImage(img, dx, dy, dw, dh);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.86)
    );
    if (!blob) throw new Error("Could not resize image.");

    const fileName = "prod_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7) + ".jpg";
    const { error: upErr } = await supabase.storage
      .from("product-images")
      .upload(fileName, blob, { contentType: "image/jpeg", upsert: true });
    if (upErr) throw upErr;
    const { data } = supabase.storage.from("product-images").getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function addProduct(e) {
    e.preventDefault();
    setUploadingId("new");
    try {
      const uploaded = [];
      for (const f of newImageFiles) {
        uploaded.push(await compressAndUploadImage(f));
      }
      const fallbackUrl = newImageUrl.trim();
      const images = uploaded.length > 0 ? uploaded : fallbackUrl ? [fallbackUrl] : [];

      const { error } = await supabase.from("products").insert([
        {
          name: newName.trim(),
          category: newCategory.trim(),
          unit: newUnit.trim(),
          mrp: Number(newMrp),
          selling_price: Number(newPrice),
          image_url: images[0] || null,
          images,
          in_stock: true,
        },
      ]);
      if (error) throw error;

      setNewName("");
      setNewMrp("");
      setNewPrice("");
      setNewImageUrl("");
      setNewImageFiles([]);
      await loadData();
      alert("Product added successfully!");
    } catch (err) {
      alert("Error: " + (err.message || err));
    } finally {
      setUploadingId(null);
    }
  }

  async function handleItemPhotoChange(itemId, fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0) return;
    setUploadingId(itemId);
    try {
      const item = products.find((p) => p.id === itemId);
      const prev =
        Array.isArray(item?.images) && item.images.length > 0
          ? item.images.filter(Boolean)
          : item?.image_url
            ? [item.image_url]
            : [];
      const uploaded = [];
      for (const f of files) {
        uploaded.push(await compressAndUploadImage(f));
      }
      const next = [...prev, ...uploaded];
      const { error } = await supabase
        .from("products")
        .update({ image_url: next[0] || null, images: next })
        .eq("id", itemId);
      if (error) throw error;
      await loadData();
    } catch (err) {
      alert("Photo upload error: " + (err.message || err));
    } finally {
      setUploadingId(null);
    }
  }

  async function handleEditAddPhotos(fileList) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0 || !editItem) return;
    setUploadingId("edit");
    try {
      const prev =
        Array.isArray(editItem.images) && editItem.images.length > 0
          ? editItem.images.filter(Boolean)
          : editItem.image_url
            ? [editItem.image_url]
            : [];
      const uploaded = [];
      for (const f of files) {
        uploaded.push(await compressAndUploadImage(f));
      }
      const next = [...prev, ...uploaded];
      setEditItem({ ...editItem, image_url: next[0] || "", images: next });
    } catch (err) {
      alert("Photo upload error: " + (err.message || err));
    } finally {
      setUploadingId(null);
    }
  }

  async function saveEditItem(e) {
    e.preventDefault();
    if (!editItem) return;
    const imgs =
      Array.isArray(editItem.images) && editItem.images.length > 0
        ? editItem.images.filter(Boolean)
        : editItem.image_url?.trim()
          ? [editItem.image_url.trim()]
          : [];
    const { error } = await supabase
      .from("products")
      .update({
        name: editItem.name.trim(),
        category: editItem.category.trim(),
        unit: editItem.unit.trim(),
        mrp: Number(editItem.mrp),
        selling_price: Number(editItem.selling_price),
        image_url: imgs[0] || null,
        images: imgs,
      })
      .eq("id", editItem.id);
    if (error) {
      alert("Update error: " + error.message);
      return;
    }
    setEditItem(null);
    loadData();
  }

  async function toggleStock(id, currentStatus) {
    await supabase.from("products").update({ in_stock: !currentStatus }).eq("id", id);
    loadData();
  }

  async function deleteProduct(id, name) {
    if (!confirm(`Delete "${name}"?`)) return;
    await supabase.from("products").delete().eq("id", id);
    loadData();
  }

  async function updateOrderStatus(orderId, status) {
    await supabase.from("orders").update({ status }).eq("id", orderId);
    loadData();
  }

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const pending = orders.filter((o) => (o.status || "Pending") === "Pending").length;
    const delivered = orders.filter((o) => o.status === "Delivered").length;
    const todaySales = orders
      .filter((o) => (o.created_at || "").slice(0, 10) === todayStr && o.status !== "Cancelled")
      .reduce((s, o) => s + Number(o.total_amount || 0), 0);
    return { total: orders.length, pending, delivered, todaySales };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const st = o.status || "Pending";
      const matchStatus = orderFilter === "All" || st === orderFilter;
      const matchQ =
        !q ||
        (o.customer_name || "").toLowerCase().includes(q) ||
        (o.phone || "").toLowerCase().includes(q) ||
        (o.address || "").toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, orderFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="text-sm font-bold text-[#64748B]">Loading Zavik Partner...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white border border-[#E6EBF1] p-7 rounded-2xl shadow-sm w-full max-w-sm space-y-4"
        >
          <div className="text-center">
            <p className="text-3xl font-black tracking-tight text-[#0B4D3C]">
              zav<span className="text-[#0C831F]">ik</span>
            </p>
            <span className="inline-block mt-1 text-[10px] font-black uppercase tracking-widest bg-[#EDF5F1] text-[#0B4D3C] px-2.5 py-0.5 rounded-full">
              Partner Admin
            </span>
          </div>

          {loginErr && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {loginErr}
            </p>
          )}

          <div className="space-y-3">
            <input
              type="email"
              required
              placeholder="Admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 border border-[#E2E8F0] rounded-xl px-3.5 text-sm bg-[#F8FAFC]"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 border border-[#E2E8F0] rounded-xl px-3.5 text-sm bg-[#F8FAFC]"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#0C831F] hover:bg-[#096d19] text-white font-extrabold text-sm shadow-xs transition"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0F172A] pb-12">
      {/* === UNIFIED CLEAN WHITE STICKY HEADER === */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EEEEEE]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-[74px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-black tracking-tight text-[#0B4D3C]">
              zav<span className="text-[#0C831F]">ik</span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#EDF5F1] text-[#0B4D3C] px-2 py-0.5 rounded-full">
              Partner
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#EEF2F6] text-xs font-bold text-[#1E293B] flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="h-9 px-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-bold text-red-700 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex gap-6 border-t border-[#F1F5F9]">
          {[
            { id: "orders", label: `Orders (${orders.length})`, Icon: ClipboardList },
            { id: "products", label: `Products (${products.length})`, Icon: Package },
            { id: "users", label: `Users (${appUsers.length})`, Icon: MapPin },
          ].map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`py-3 text-xs md:text-sm font-extrabold flex items-center gap-2 border-b-2 transition ${
                  active
                    ? "border-[#0C831F] text-[#0B4D3C]"
                    : "border-transparent text-[#64748B] hover:text-[#1E293B]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 md:px-6 pt-5 space-y-5">
        {tab === "users" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Devices", value: appUsers.length, color: "text-[#0F172A]" },
                { label: "Installed App", value: appUsers.filter((u) => u.is_installed).length, color: "text-[#0C831F]" },
                {
                  label: "Active Today",
                  value: appUsers.filter((u) => (u.last_seen || "").slice(0, 10) === new Date().toISOString().slice(0, 10)).length,
                  color: "text-[#0B4D3C]",
                },
                { label: "With Location", value: appUsers.filter((u) => u.location_label || u.maps_url).length, color: "text-amber-600" },
              ].map((k) => (
                <div key={k.label} className="bg-white rounded-2xl border border-[#E6EBF1] p-4">
                  <p className="text-xs font-bold text-[#64748B]">{k.label}</p>
                  <p className={"text-2xl font-black mt-1 " + k.color}>{k.value}</p>
                </div>
              ))}
            </div>

            {appUsers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6EBF1] p-10 text-center text-sm font-bold text-[#64748B]">
                No app users recorded yet. Open the User app once to see live tracking here.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {appUsers.map((u) => (
                  <div key={u.device_id} className="bg-white rounded-2xl border border-[#E6EBF1] p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-[#0F172A]">
                          {u.name || "Guest User"} {u.phone ? "(" + u.phone + ")" : ""}
                        </p>
                        <p className="text-[11px] font-semibold text-[#64748B]">
                          {u.device_type || "Device"} | Visits: {u.visits || 1}
                        </p>
                      </div>
                      <span
                        className={
                          "text-[10px] font-extrabold px-2 py-0.5 rounded-full " +
                          (u.is_installed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-600")
                        }
                      >
                        {u.is_installed ? "App Installed" : "Browser"}
                      </span>
                    </div>

                    <div className="text-xs text-[#334155] flex items-center justify-between gap-2">
                      <span className="truncate">
                        Location: <strong>{u.location_label || "Not shared"}</strong>
                      </span>
                      {u.maps_url && (
                        <a
                          href={u.maps_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-extrabold text-[#0C831F] shrink-0 underline"
                        >
                          Open Maps
                        </a>
                      )}
                    </div>

                    <p className="text-[10.5px] text-[#94A3B8]">
                      Last active: {u.last_seen ? new Date(u.last_seen).toLocaleString("en-IN") : "-"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === "orders" ? (
          <>
            {/* KPI Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Total Orders", value: stats.total, color: "text-[#0F172A]" },
                { label: "Pending", value: stats.pending, color: "text-amber-600" },
                { label: "Delivered", value: stats.delivered, color: "text-[#0C831F]" },
                { label: "Today's Sales", value: `₹${stats.todaySales}`, color: "text-[#0B4D3C]" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white rounded-2xl border border-[#E6EBF1] p-4"
                >
                  <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wide">
                    {kpi.label}
                  </p>
                  <p className={`text-2xl font-black mt-1 ${kpi.color}`}>{kpi.value}</p>
                </div>
              ))}
            </div>

            {/* Search & Status Filters */}
            <div className="bg-white rounded-2xl border border-[#E6EBF1] p-3.5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by customer name, phone, or address..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {["All", ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border transition ${
                      orderFilter === st
                        ? "bg-[#0B4D3C] border-[#0B4D3C] text-white"
                        : "bg-white border-[#E2E8F0] text-[#475569] hover:border-[#0B4D3C]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E6EBF1] p-10 text-center text-sm font-bold text-[#64748B]">
                No orders found.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {filteredOrders.map((ord) => {
                  const status = ord.status || "Pending";
                  const itemsList = Array.isArray(ord.items) ? ord.items : [];
                  const rawAddr = ord.address || "";
                  const gpsTag = " | GPS: ";
                  const gIdx = rawAddr.indexOf(gpsTag);
                  const extractedGps = gIdx !== -1 ? rawAddr.slice(gIdx + gpsTag.length).trim() : "";
                  const hasExactGps = extractedGps.startsWith("https://www.google.com/maps?q=");
                  const cleanDisplayAddr = gIdx !== -1 ? rawAddr.slice(0, gIdx).trim() : rawAddr;
                  const mapsUrl = hasExactGps
                    ? extractedGps
                    : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(cleanDisplayAddr || "Alwar, Rajasthan");
                  const cleanPhone = (ord.phone || "").replace(/\D/g, "");
                  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${ord.customer_name || ""}, your Zavik order of ₹${ord.total_amount} is ${status}.`
                  )}`;
                  return (
                    <div
                      key={ord.id}
                      className="bg-white rounded-2xl border border-[#E6EBF1] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-extrabold text-[#0F172A] truncate">
                            {ord.customer_name || "Customer"}
                          </h3>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {ord.phone} •{" "}
                            {ord.created_at
                              ? new Date(ord.created_at).toLocaleString("en-IN", {
                                  dateStyle: "short",
                                  timeStyle: "short",
                                })
                              : ""}
                          </p>
                        </div>
                        <select
                          value={status}
                          onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                          className={`text-xs font-extrabold px-2.5 py-1.5 rounded-xl border ${
                            status === "Delivered"
                              ? "bg-emerald-50 border-emerald-200 text-[#0C831F]"
                              : status === "Cancelled"
                                ? "bg-red-50 border-red-200 text-red-700"
                                : "bg-amber-50 border-amber-200 text-amber-800"
                          }`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>

                      <div className="text-xs text-[#334155] bg-[#F8FAFC] border border-[#EEF2F6] rounded-xl p-2.5 flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#0B4D3C] shrink-0 mt-0.5" />
                        <span className="leading-snug">
                          {cleanDisplayAddr || "No address provided"}
                          {hasExactGps && (
                            <span className="ml-2 inline-block text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              Exact GPS Pin
                            </span>
                          )}
                        </span>
                      </div>

                      {itemsList.length > 0 && (
                        <div className="border border-[#F1F5F9] rounded-xl divide-y divide-[#F1F5F9]">
                          {itemsList.map((it, idx) => (
                            <div
                              key={idx}
                              className="px-3 py-1.5 flex items-center justify-between text-xs"
                            >
                              <span className="font-semibold text-[#1E293B] truncate pr-2">
                                {it.name} {it.unit ? `(${it.unit})` : ""} × {it.qty || 1}
                              </span>
                              <span className="font-bold text-[#0F172A] shrink-0">
                                ₹{Number(it.price || it.selling_price || 0) * Number(it.qty || 1)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-[#0F172A]">
                            ₹{ord.total_amount}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDF5F1] text-[#0B4D3C]">
                            {ord.payment_method || "COD"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`tel:${ord.phone}`}
                            className="h-8 px-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[11px] font-bold flex items-center gap-1"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#0B4D3C]" /> Call
                          </a>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="h-8 px-2.5 rounded-lg bg-[#0C831F] text-white text-[11px] font-bold flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="h-8 px-2.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-bold flex items-center gap-1"
                          >
                            <MapPin className="w-3.5 h-3.5" /> Map
                          </a>
                          {ord.parchi_url && (
                            <a
                              href={ord.parchi_url}
                              target="_blank"
                              rel="noreferrer"
                              className="h-8 px-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center gap-1"
                            >
                              <FileText className="w-3.5 h-3.5" /> Parchi
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* === PRODUCTS TAB === */
          <>
            {/* Add New Product Card */}
            <form
              onSubmit={addProduct}
              className="bg-white rounded-2xl border border-[#E6EBF1] p-4 md:p-5 space-y-3"
            >
              <h2 className="text-base font-extrabold text-[#0F172A] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#0C831F]" /> Add New Product
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Product name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
                >
                  {ENGLISH_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Unit (e.g. 500 g, 1 L)"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
                />
                <input
                  type="number"
                  required
                  placeholder="MRP (₹)"
                  value={newMrp}
                  onChange={(e) => setNewMrp(e.target.value)}
                  className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
                />
                <input
                  type="number"
                  required
                  placeholder="Selling Price (₹)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
                />
                <input
                  type="text"
                  placeholder="Image URL (optional)"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="cursor-pointer h-10 px-4 rounded-xl border border-dashed border-[#0B4D3C] bg-[#EDF5F1] text-[#0B4D3C] text-xs font-extrabold flex items-center gap-1.5">
                    <Camera className="w-4 h-4" />
                    Select Photos (Multiple)
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => setNewImageFiles(Array.from(e.target.files || []))}
                    />
                  </label>
                  {newImageFiles.length > 0 && (
                    <span className="text-xs font-bold text-[#0C831F]">
                      {newImageFiles.length} photo(s) selected
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={uploadingId === "new"}
                  className="h-10 px-6 rounded-xl bg-[#0C831F] hover:bg-[#096d19] text-white text-xs font-extrabold shadow-xs disabled:opacity-60"
                >
                  {uploadingId === "new" ? "Uploading..." : "Add Product"}
                </button>
              </div>
            </form>

            {/* Search Products */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search products by name or category..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#E6EBF1] text-sm"
              />
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredProducts.map((p) => {
                const imgCount =
                  Array.isArray(p.images) && p.images.length > 0
                    ? p.images.length
                    : p.image_url
                      ? 1
                      : 0;
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-[#E6EBF1] p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-[#EDF4F8] border border-[#E2E8F0] flex items-center justify-center shrink-0 overflow-hidden">
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            className="w-full h-full object-contain p-1 mix-blend-multiply"
                          />
                        ) : (
                          <span className="text-xl">📦</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#0F172A] truncate">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {p.category} • {p.unit}
                        </p>
                        <p className="text-xs font-black text-[#0B4D3C] mt-0.5">
                          ₹{p.selling_price}{" "}
                          {p.mrp > p.selling_price && (
                            <span className="text-[10.5px] font-normal text-[#94A3B8] line-through ml-1">
                              ₹{p.mrp}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0 max-w-[170px]">
                      <label className="cursor-pointer px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 text-[10.5px] font-bold flex items-center gap-1">
                        <Camera className="w-3 h-3" />
                        {uploadingId === p.id ? "..." : imgCount > 0 ? imgCount : "Add"}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => handleItemPhotoChange(p.id, e.target.files)}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setEditItem({ ...p })}
                        className="px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[10.5px] font-bold flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStock(p.id, p.in_stock)}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-bold ${
                          p.in_stock
                            ? "bg-emerald-50 border border-emerald-200 text-[#0C831F]"
                            : "bg-red-50 border border-red-200 text-red-700"
                        }`}
                      >
                        {p.in_stock ? "In Stock" : "Out"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id, p.name)}
                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* === EDIT PRODUCT MODAL (WITH MULTI-IMAGE MANAGER) === */}
      {editItem && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setEditItem(null)}
        >
          <form
            onSubmit={saveEditItem}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#E6EBF1] p-5 w-full max-w-md space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">Edit Product</h3>
              <button type="button" onClick={() => setEditItem(null)}>
                <X className="w-5 h-5 text-[#64748B]" />
              </button>
            </div>

            <input
              type="text"
              required
              value={editItem.name}
              onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
              placeholder="Product name"
              className="w-full h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
            />

            <div className="grid grid-cols-2 gap-2">
              <select
                value={editItem.category || ENGLISH_CATEGORIES[0]}
                onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
                className="h-10 border border-[#E2E8F0] rounded-xl px-2.5 text-xs bg-[#F8FAFC]"
              >
                {!ENGLISH_CATEGORIES.includes(editItem.category) && editItem.category && (
                  <option value={editItem.category}>{editItem.category}</option>
                )}
                {ENGLISH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={editItem.unit || ""}
                onChange={(e) => setEditItem({ ...editItem, unit: e.target.value })}
                placeholder="Unit"
                className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                value={editItem.mrp}
                onChange={(e) => setEditItem({ ...editItem, mrp: e.target.value })}
                placeholder="MRP"
                className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
              />
              <input
                type="number"
                required
                value={editItem.selling_price}
                onChange={(e) => setEditItem({ ...editItem, selling_price: e.target.value })}
                placeholder="Selling Price"
                className="h-10 border border-[#E2E8F0] rounded-xl px-3 text-sm bg-[#F8FAFC]"
              />
            </div>

            {/* Multi-Image Gallery Manager */}
            <div className="rounded-xl border border-dashed border-[#0B4D3C]/40 bg-[#EDF5F1]/60 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B4D3C]">
                  Product Photos (
                  {Array.isArray(editItem.images) && editItem.images.length > 0
                    ? editItem.images.length
                    : editItem.image_url
                      ? 1
                      : 0}
                  )
                </span>
                <label className="cursor-pointer bg-[#0B4D3C] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  {uploadingId === "edit" ? "Uploading..." : "+ Add Photos"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleEditAddPhotos(e.target.files)}
                  />
                </label>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {(Array.isArray(editItem.images) && editItem.images.length > 0
                  ? editItem.images
                  : editItem.image_url
                    ? [editItem.image_url]
                    : []
                ).map((url, idx) => (
                  <div
                    key={idx}
                    className="relative w-14 h-14 shrink-0 rounded-lg border bg-white p-0.5"
                  >
                    <img src={url} alt="" className="w-full h-full object-contain rounded" />
                    <button
                      type="button"
                      onClick={() => {
                        const base =
                          Array.isArray(editItem.images) && editItem.images.length > 0
                            ? editItem.images
                            : editItem.image_url
                              ? [editItem.image_url]
                              : [];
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

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditItem(null)}
                className="h-10 px-4 rounded-xl bg-gray-100 text-[#334155] text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#0C831F] text-white text-xs font-extrabold flex items-center gap-1"
              >
                <Check className="w-4 h-4" /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
