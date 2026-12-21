"use client";
import { useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  Search,
  Share2,
  Plus,
  Minus,
  Check,
  Clock,
  ChevronUp,
  ChevronRight,
  Gift,
  PhoneOff,
  BellOff,
  ShieldCheck,
  DoorOpen,
  Home,
  FileText,
  Truck,
  ShoppingBag,
  LockOpen,
} from "lucide-react";

export default function CheckoutView({
  cart,
  products = [],
  onAdd,
  onRemove,
  onBack,
  onOpenSearch,
  onOpenLocation,
  onOrderSuccess,
  getProductImage,
  selectedLoc,
  userName = "",
  userPhone = "",
}) {
  const [name, setName] = useState(userName || "");
  const [phone, setPhone] = useState(userPhone || "");
  const [address, setAddress] = useState(
    typeof selectedLoc === "string"
      ? selectedLoc
      : selectedLoc?.label || selectedLoc?.address || ""
  );
  const [showAddressSheet, setShowAddressSheet] = useState(false);

  const [giftWrap, setGiftWrap] = useState(false);
  const [tip, setTip] = useState(0);
  const [customTipOpen, setCustomTipOpen] = useState(false);
  const [donation, setDonation] = useState(0);
  const [customDonOpen, setCustomDonOpen] = useState(false);

  const [instructions, setInstructions] = useState({
    avoidCalling: false,
    noBell: false,
    leaveGuard: false,
    leaveDoor: false,
  });

  const [otherOpen, setOtherOpen] = useState(false);
  const [otherName, setOtherName] = useState("");
  const [otherPhone, setOtherPhone] = useState("");

  const [payMethod, setPayMethod] = useState("COD");
  const [showPaySheet, setShowPaySheet] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const cartItems = useMemo(() => Object.values(cart || {}), [cart]);
  const totalQty = cartItems.reduce((s, c) => s + (c.qty || 0), 0);

  const itemsSelling = cartItems.reduce(
    (s, c) => s + Number(c.selling_price || 0) * (c.qty || 0),
    0
  );
  const itemsMrp = cartItems.reduce(
    (s, c) => s + Number(c.mrp || c.selling_price || 0) * (c.qty || 0),
    0
  );
  const itemSavings = Math.max(0, itemsMrp - itemsSelling);

  const isFreeDelivery = itemsSelling >= 199 || itemsSelling === 0;
  const deliveryFee = itemsSelling === 0 ? 0 : isFreeDelivery ? 0 : 20;
  const deliverySaved = isFreeDelivery && itemsSelling > 0 ? 20 : 0;
  const handlingFee = itemsSelling > 0 ? 6 : 0;
  const giftFee = giftWrap && itemsSelling > 0 ? 40 : 0;

  const grandTotal =
    itemsSelling + deliveryFee + handlingFee + giftFee + Number(tip || 0) + Number(donation || 0);
  const totalSavings = itemSavings + deliverySaved;

  const inCartIds = new Set(cartItems.map((c) => c.id));
  const specialDeals = products
    .filter((p) => !inCartIds.has(p.id) && p.in_stock !== false && Number(p.mrp) > Number(p.selling_price))
    .slice(0, 6);
  const suggestions = products
    .filter((p) => !inCartIds.has(p.id) && p.in_stock !== false)
    .slice(0, 10);

  const locLabel =
    address.trim() ||
    (typeof selectedLoc === "string"
      ? selectedLoc
      : selectedLoc?.label || selectedLoc?.address || "");

  function shareCart() {
    const lines = cartItems.map((c) => `• ${c.name} (${c.unit}) x${c.qty} - ₹${c.selling_price * c.qty}`);
    const text = `My Zavik Cart:\n${lines.join("\n")}\nTotal: ₹${grandTotal}`;
    if (navigator.share) {
      navigator.share({ title: "Zavik Cart", text }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      alert("Cart copied!");
    }
  }

  function moveToWishlist(item) {
    try {
      const prev = JSON.parse(localStorage.getItem("zavik_wishlist") || "[]");
      if (!prev.some((w) => w.id === item.id)) {
        localStorage.setItem("zavik_wishlist", JSON.stringify([...prev, item]));
      }
    } catch {}
    for (let i = 0; i < (item.qty || 1); i++) onRemove(item.id);
  }

  async function placeOrder() {
    if (cartItems.length === 0) return;
    if (!phone.trim() || !locLabel.trim()) {
      setShowAddressSheet(true);
      return;
    }
    setSubmitting(true);
    try {
      const notes = [];
      if (instructions.avoidCalling) notes.push("Avoid calling");
      if (instructions.noBell) notes.push("Don't ring the bell");
      if (instructions.leaveGuard) notes.push("Leave with guard");
      if (instructions.leaveDoor) notes.push("Leave at door");
      if (giftWrap) notes.push("Gift bag (+₹40)");
      if (tip > 0) notes.push(`Tip: ₹${tip}`);
      if (donation > 0) notes.push(`Donation: ₹${donation}`);
      if (otherOpen && otherName.trim()) {
        notes.push(`For: ${otherName.trim()} (${otherPhone.trim()})`);
      }

      const payload = {
        customer_name: name.trim() || "Customer",
        phone: phone.trim(),
        address: (() => {
          let gpsPart = "";
          try {
            const rawCoords = localStorage.getItem("zavik_location_coords");
            if (rawCoords) {
              const c = JSON.parse(rawCoords);
              if (c && c.mapsUrl) gpsPart = " | GPS: " + c.mapsUrl;
              else if (c && c.lat && c.lng) gpsPart = " | GPS: https://www.google.com/maps?q=" + c.lat + "," + c.lng;
            }
          } catch {}
          return locLabel + (notes.length ? " | [" + notes.join(", ") + "]" : "") + gpsPart;
        })(),
        items: cartItems.map((c) => ({
          id: c.id,
          name: c.name,
          unit: c.unit,
          qty: c.qty,
          price: c.selling_price,
        })),
        total_amount: grandTotal,
        payment_method: payMethod,
        status: "Pending",
      };

      const { error } = await supabase.from("orders").insert([payload]);
      if (error) throw error;
      try {
        const rawSaved = localStorage.getItem("zavik_saved_addresses");
        const savedList = rawSaved ? JSON.parse(rawSaved) : [];
        const cleanAddr = String(locLabel || "").trim();
        if (cleanAddr) {
          let lat = null, lng = null, mapsUrl = "";
          try {
            const rawCoords = localStorage.getItem("zavik_location_coords");
            if (rawCoords) {
              const c = JSON.parse(rawCoords);
              lat = c?.lat ?? null;
              lng = c?.lng ?? null;
              mapsUrl = c?.mapsUrl || (lat && lng ? "https://www.google.com/maps?q=" + lat + "," + lng : "");
            }
          } catch {}
          const filtered = (Array.isArray(savedList) ? savedList : []).filter(
            (x) => String(x.address || "").trim().toLowerCase() !== cleanAddr.toLowerCase()
          );
          const next = [{
            id: "addr_" + Date.now(),
            label: "Home",
            address: cleanAddr,
            phone: phone.trim(),
            lat,
            lng,
            mapsUrl,
            lastUsedAt: Date.now(),
          }, ...filtered].slice(0, 15);
          localStorage.setItem("zavik_saved_addresses", JSON.stringify(next));
        }
      } catch {}
      try {
        const rawSaved = localStorage.getItem("zavik_saved_addresses");
        const savedList = rawSaved ? JSON.parse(rawSaved) : [];
        const cleanAddr = String(locLabel || "").trim();
        if (cleanAddr) {
          let lat = null, lng = null, mapsUrl = "";
          try {
            const rawCoords = localStorage.getItem("zavik_location_coords");
            if (rawCoords) {
              const c = JSON.parse(rawCoords);
              lat = c?.lat ?? null;
              lng = c?.lng ?? null;
              mapsUrl = c?.mapsUrl || (lat && lng ? "https://www.google.com/maps?q=" + lat + "," + lng : "");
            }
          } catch {}
          const filtered = (Array.isArray(savedList) ? savedList : []).filter(
            (x) => String(x.address || "").trim().toLowerCase() !== cleanAddr.toLowerCase()
          );
          const next = [{
            id: "addr_" + Date.now(),
            label: "Home",
            address: cleanAddr,
            phone: phone.trim(),
            lat,
            lng,
            mapsUrl,
            lastUsedAt: Date.now(),
          }, ...filtered].slice(0, 15);
          localStorage.setItem("zavik_saved_addresses", JSON.stringify(next));
        }
      } catch {}
      onOrderSuccess();
    } catch (err) {
      alert("ऑर्डर में समस्या आई: " + (err.message || err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB] pb-36">
      {/* Top Sticky Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-gray-100 px-3 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center bg-white active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-gray-800" />
          </button>
          <h1 className="text-base font-extrabold text-gray-900">Checkout</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch || onBack}
            className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center bg-white"
          >
            <Search className="w-4 h-4 text-gray-800" />
          </button>
          <button
            type="button"
            onClick={shareCart}
            className="h-9 px-3 rounded-full border border-gray-200 flex items-center gap-1.5 text-xs font-bold text-gray-800 bg-white"
          >
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-3 pt-3 space-y-3">
        {/* Empty Cart */}
        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <p className="font-bold text-gray-800">आपकी कार्ट खाली है</p>
            <button
              type="button"
              onClick={onBack}
              className="mt-3 bg-green-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              सामान देखें
            </button>
          </div>
        ) : (
          <>
            {/* Special deals for you! */}
            {specialDeals.length > 0 && (
              <div className="bg-white rounded-2xl p-3 border border-gray-100">
                <h2 className="text-sm font-extrabold text-gray-900 mb-2.5">
                  Special deals for you!
                </h2>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {specialDeals.map((p) => {
                    const img = getProductImage ? getProductImage(p) : p.image_url;
                    return (
                      <div
                        key={p.id}
                        className="w-64 shrink-0 rounded-2xl border border-purple-100 bg-purple-50/40 overflow-hidden"
                      >
                        <div className="bg-white p-2.5 flex items-center gap-2.5">
                          <div className="w-14 h-14 rounded-xl bg-slate-50 border flex items-center justify-center shrink-0 overflow-hidden">
                            {img ? (
                              <img src={img} alt={p.name} className="w-full h-full object-contain p-0.5" />
                            ) : (
                              <span className="text-lg">🛍️</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                              {p.name}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-xs font-extrabold text-gray-900">₹{p.selling_price}</span>
                              <span className="text-[11px] text-gray-400 line-through">₹{p.mrp}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAdd(p)}
                            className="border border-green-700 text-green-700 bg-white hover:bg-green-50 text-xs font-extrabold px-3 py-1.5 rounded-lg shrink-0"
                          >
                            ADD
                          </button>
                        </div>
                        <div className="px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] text-purple-900">
                          <LockOpen className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                          <span>Yay! Special deal unlocked. <b>Add to cart</b></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Shipment Items Card */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
              <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-gray-900 leading-tight">
                    {isFreeDelivery ? "Free delivery in 12 minutes" : "Delivery in 12 minutes"}
                  </h2>
                  <p className="text-[11px] text-gray-500">
                    Shipment of {totalQty} {totalQty === 1 ? "item" : "items"}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-gray-100">
                {cartItems.map((item) => {
                  const img = getProductImage ? getProductImage(item) : item.image_url;
                  const lineTotal = Number(item.selling_price || 0) * item.qty;
                  const lineMrp = Number(item.mrp || item.selling_price || 0) * item.qty;
                  return (
                    <div key={item.id} className="py-3 flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-slate-50 border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                        {img ? (
                          <img src={img} alt={item.name} className="w-full h-full object-contain p-1" />
                        ) : (
                          <span className="text-xl">📦</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{item.unit}</p>
                        <button
                          type="button"
                          onClick={() => moveToWishlist(item)}
                          className="text-[11px] text-gray-500 underline decoration-dashed underline-offset-2 mt-1"
                        >
                          Move to wishlist
                        </button>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <div className="flex items-center gap-2.5 bg-green-700 text-white px-2.5 py-1.5 rounded-lg shadow-xs">
                          <button type="button" onClick={() => onRemove(item.id)}>
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-extrabold min-w-[12px] text-center">{item.qty}</span>
                          <button type="button" onClick={() => onAdd(item)}>
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          {lineMrp > lineTotal && (
                            <span className="text-[11px] text-gray-400 line-through">₹{lineMrp}</span>
                          )}
                          <span className="text-xs font-extrabold text-gray-900">₹{lineTotal}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Make this a gift! */}
            <div className="rounded-2xl p-3.5 border border-amber-200 bg-gradient-to-r from-amber-50 to-yellow-50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-amber-950">Make this a gift!</h3>
                  <p className="text-[11px] text-amber-900/80 leading-snug">
                    Get your items in a special gift bag for just <b>₹40</b>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGiftWrap((g) => !g)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border shrink-0 transition ${
                  giftWrap
                    ? "bg-green-700 border-green-700 text-white"
                    : "bg-white border-gray-300 text-gray-800"
                }`}
              >
                {giftWrap ? "Added ✓" : "Select"}
              </button>
            </div>

            {/* You might also like */}
            {suggestions.length > 0 && (
              <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
                <h2 className="text-sm font-extrabold text-gray-900 mb-2.5">
                  You might also like
                </h2>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {suggestions.map((p) => {
                    const img = getProductImage ? getProductImage(p) : p.image_url;
                    return (
                      <div key={p.id} className="w-28 shrink-0 flex flex-col">
                        <div className="relative h-24 rounded-xl bg-slate-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                          {img ? (
                            <img src={img} alt={p.name} className="w-full h-full object-contain p-1" />
                          ) : (
                            <span className="text-xl">🛍️</span>
                          )}
                          <button
                            type="button"
                            onClick={() => onAdd(p)}
                            className="absolute bottom-1 right-1 bg-white border border-green-700 text-green-700 text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs"
                          >
                            ADD
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-1">{p.unit}</p>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-extrabold text-gray-900">₹{p.selling_price}</span>
                          {Number(p.mrp) > Number(p.selling_price) && (
                            <span className="text-[10px] text-gray-400 line-through">₹{p.mrp}</span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-gray-800 line-clamp-2 leading-tight mt-0.5">
                          {p.name}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Free Delivery Banner */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isFreeDelivery ? "bg-blue-600 text-white" : "bg-amber-100 text-amber-700"}`}>
                <Check className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-blue-700">
                  {isFreeDelivery
                    ? "Yay! You got FREE Delivery"
                    : `Add ₹${199 - itemsSelling} more for FREE Delivery`}
                </p>
                <p className="text-[11px] text-gray-500">No coupon needed</p>
              </div>
            </div>

            {/* Bill details */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-3.5 space-y-2">
                <h2 className="text-sm font-extrabold text-gray-900 mb-1">Bill details</h2>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <FileText className="w-3.5 h-3.5 text-gray-500" />
                    <span>Items total</span>
                    {itemSavings > 0 && (
                      <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        Saved ₹{itemSavings}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {itemsMrp > itemsSelling && (
                      <span className="text-gray-400 line-through">₹{itemsMrp}</span>
                    )}
                    <span className="font-bold text-gray-900">₹{itemsSelling}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <Truck className="w-3.5 h-3.5 text-gray-500" />
                    <span className="border-b border-dashed border-gray-300">Delivery charge</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isFreeDelivery ? (
                      <>
                        <span className="text-gray-400 line-through">₹20</span>
                        <span className="font-bold text-blue-700">FREE</span>
                      </>
                    ) : (
                      <span className="font-bold text-gray-900">₹{deliveryFee}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-gray-700">
                    <ShoppingBag className="w-3.5 h-3.5 text-gray-500" />
                    <span className="border-b border-dashed border-gray-300">Handling charge</span>
                  </div>
                  <span className="font-bold text-gray-900">₹{handlingFee}</span>
                </div>

                {giftWrap && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-700">Gift bag</span>
                    <span className="font-bold text-gray-900">₹{giftFee}</span>
                  </div>
                )}

                {tip > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-700">Delivery partner tip</span>
                    <span className="font-bold text-gray-900">₹{tip}</span>
                  </div>
                )}

                {donation > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-700">Donation</span>
                    <span className="font-bold text-gray-900">₹{donation}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-gray-900">Grand total</span>
                  <span className="text-sm font-extrabold text-gray-900">₹{grandTotal}</span>
                </div>
              </div>

              {totalSavings > 0 && (
                <div className="bg-blue-50 px-3.5 py-2.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold text-blue-700">Your total savings</p>
                    {deliverySaved > 0 && (
                      <p className="text-[10px] text-blue-700/80">
                        Includes ₹{deliverySaved} savings through free delivery
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-blue-700">₹{totalSavings}</span>
                </div>
              )}
            </div>

            {/* Delivery instructions */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
              <h2 className="text-sm font-extrabold text-gray-900 mb-2.5">
                Delivery instructions
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { key: "avoidCalling", label: "Avoid calling", Icon: PhoneOff },
                  { key: "noBell", label: "Don't ring the bell", Icon: BellOff },
                  { key: "leaveGuard", label: "Leave with guard", Icon: ShieldCheck },
                  { key: "leaveDoor", label: "Leave at door", Icon: DoorOpen },
                ].map(({ key, label, Icon }) => {
                  const active = instructions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setInstructions((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        active ? "border-green-700 bg-green-50" : "border-gray-200 bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <Icon className="w-4 h-4 text-gray-700" />
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center ${
                            active ? "bg-green-700 border-green-700 text-white" : "border-gray-400"
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-gray-800 leading-tight">{label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Donate with this order */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
              <h3 className="text-sm font-extrabold text-gray-900">Support a meal</h3>
              <p className="text-[11px] text-gray-500 mb-2.5">
                Donate with this order to help someone in need
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: 5, label: "₹5" },
                  { val: 10, label: "₹10" },
                  { val: 15, label: "₹15", badge: "1 MEAL" },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      setDonation((d) => (d === opt.val ? 0 : opt.val));
                      setCustomDonOpen(false);
                    }}
                    className={`relative py-2.5 rounded-xl border text-xs font-extrabold transition ${
                      donation === opt.val
                        ? "border-green-700 bg-green-50 text-green-800"
                        : "border-gray-200 bg-white text-gray-800"
                    }`}
                  >
                    {opt.badge && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-emerald-100 text-emerald-800 text-[8px] font-black px-1.5 py-0.5 rounded whitespace-nowrap">
                        {opt.badge}
                      </span>
                    )}
                    {opt.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomDonOpen((v) => !v)}
                  className="py-2.5 rounded-xl border border-gray-200 text-xs font-extrabold text-gray-800"
                >
                  Custom
                </button>
              </div>
              {customDonOpen && (
                <input
                  type="number"
                  min="0"
                  placeholder="Enter amount (₹)"
                  value={donation || ""}
                  onChange={(e) => setDonation(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-2 w-full border rounded-xl px-3 py-2 text-xs text-gray-900"
                />
              )}
            </div>

            {/* Tip your delivery partner */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
              <h3 className="text-sm font-extrabold text-gray-900">Tip your delivery partner</h3>
              <p className="text-[11px] text-gray-500 mb-2.5">
                100% of your tip will go directly to your delivery partner.
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { val: 20, label: "😊 ₹20" },
                  { val: 30, label: "🤩 ₹30" },
                  { val: 50, label: "😍 ₹50" },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => {
                      setTip((t) => (t === opt.val ? 0 : opt.val));
                      setCustomTipOpen(false);
                    }}
                    className={`py-2.5 rounded-xl border text-xs font-extrabold transition ${
                      tip === opt.val
                        ? "border-green-700 bg-green-50 text-green-800"
                        : "border-gray-200 bg-white text-gray-800"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomTipOpen((v) => !v)}
                  className="py-2.5 rounded-xl border border-gray-200 text-xs font-extrabold text-gray-800"
                >
                  Custom
                </button>
              </div>
              {customTipOpen && (
                <input
                  type="number"
                  min="0"
                  placeholder="Enter tip amount (₹)"
                  value={tip || ""}
                  onChange={(e) => setTip(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-2 w-full border rounded-xl px-3 py-2 text-xs text-gray-900"
                />
              )}
            </div>

            {/* Ordering for someone else? */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-gray-900">
                  Ordering for someone else?
                </span>
                <button
                  type="button"
                  onClick={() => setOtherOpen((v) => !v)}
                  className="text-xs font-extrabold text-green-700"
                >
                  {otherOpen ? "Hide" : "Add details"}
                </button>
              </div>
              {otherOpen && (
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Receiver name"
                    value={otherName}
                    onChange={(e) => setOtherName(e.target.value)}
                    className="border rounded-xl px-3 py-2 text-xs text-gray-900"
                  />
                  <input
                    type="tel"
                    placeholder="Receiver phone"
                    value={otherPhone}
                    onChange={(e) => setOtherPhone(e.target.value)}
                    className="border rounded-xl px-3 py-2 text-xs text-gray-900"
                  />
                </div>
              )}
            </div>

            {/* Cancellation Policy */}
            <div className="bg-white rounded-2xl p-3.5 border border-gray-100">
              <h3 className="text-xs font-extrabold text-gray-900 mb-1">Cancellation Policy</h3>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Once order placed, any cancellation may result in a fee. In case of unexpected delays leading to order cancellation, a complete refund will be provided.
              </p>
            </div>
          </>
        )}
      </div>

      {/* Bottom Sticky Place Order Bar */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg">
          <div className="max-w-lg mx-auto">
            {/* Address Row */}
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-gray-100">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Home className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-gray-900 leading-tight">
                    {locLabel ? "Delivering to Home" : "Add delivery address"}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">
                    {locLabel || "Click Change to enter name, phone & address"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressSheet(true)}
                className="text-xs font-extrabold text-green-700 shrink-0"
              >
                Change
              </button>
            </div>

            {/* Pay Using + Place Order */}
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowPaySheet((v) => !v)}
                className="text-left min-w-0"
              >
                <p className="text-[10px] font-bold text-gray-500 flex items-center gap-0.5">
                  PAY USING <ChevronUp className="w-3 h-3" />
                </p>
                <p className="text-xs font-extrabold text-gray-900 truncate">
                  {payMethod === "COD" ? "Cash on Delivery" : "UPI / PhonePe"}
                </p>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={placeOrder}
                className="flex-1 max-w-[230px] bg-green-700 hover:bg-green-800 active:scale-[0.99] text-white rounded-xl px-4 py-2.5 flex items-center justify-between shadow-sm disabled:opacity-60"
              >
                <div className="text-left leading-tight">
                  <p className="text-sm font-extrabold">₹{grandTotal}</p>
                  <p className="text-[9px] font-bold tracking-wide opacity-90">TOTAL</p>
                </div>
                <span className="text-xs font-extrabold flex items-center gap-0.5">
                  {submitting ? "Placing..." : "Place Order"} <ChevronRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Selector Sheet */}
      {showPaySheet && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center" onClick={() => setShowPaySheet(false)}>
          <div className="bg-white w-full max-w-lg rounded-t-3xl p-4 space-y-2.5" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-extrabold text-gray-900 mb-1">Select Payment Method</h3>
            {[
              { id: "COD", title: "Cash on Delivery", sub: "Pay cash when order arrives" },
              { id: "UPI", title: "UPI / PhonePe / GPay", sub: "Pay online at delivery or via UPI" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setPayMethod(m.id);
                  setShowPaySheet(false);
                }}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between ${
                  payMethod === m.id ? "border-green-700 bg-green-50" : "border-gray-200"
                }`}
              >
                <div>
                  <p className="text-xs font-extrabold text-gray-900">{m.title}</p>
                  <p className="text-[11px] text-gray-500">{m.sub}</p>
                </div>
                {payMethod === m.id && <Check className="w-4 h-4 text-green-700" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Address & Contact Details Modal */}
      {showAddressSheet && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center" onClick={() => setShowAddressSheet(false)}>
          <div className="bg-white w-full max-w-lg rounded-t-3xl p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-900">Delivery Details</h3>
              {onOpenLocation && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAddressSheet(false);
                    onOpenLocation();
                  }}
                  className="text-xs font-bold text-green-700"
                >
                  Use GPS
                </button>
              )}
            </div>
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded-xl px-3 py-2.5 text-sm text-gray-900"
            />
            <input
              type="tel"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border rounded-xl px-3 py-2.5 text-sm text-gray-900"
            />
            <textarea
              rows={2}
              placeholder="Full House No., Street, Landmark"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border rounded-xl px-3 py-2.5 text-sm text-gray-900"
            />
            <button
              type="button"
              onClick={() => setShowAddressSheet(false)}
              className="w-full bg-green-700 text-white font-bold text-sm py-3 rounded-xl"
            >
              Save & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
