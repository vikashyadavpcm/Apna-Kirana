"use client";

const SPOTLIGHT_CARDS = [
  { name: "Fresh Picks", img: "/categories/veg-fruits.jpg", cat: "सब्जी और फल" },
  { name: "Daily Ration", img: "/products/atta.jpg", cat: "आटा और चावल" },
  { name: "Snacks Time", img: "/products/chips.jpg", cat: "बिस्कुट और स्नैक्स" },
  { name: "Kids Corner", img: "/categories/kids-corner.jpg", cat: "किड्स कॉर्नर" },
];

const HOME_CATEGORY_SECTIONS = [
  {
    title: "Grocery & Kitchen",
    items: [
      { name: "Vegetables & Fruits", img: "/categories/veg-fruits.jpg", cat: "सब्जी और फल" },
      { name: "Atta, Rice & Dal", img: "/products/atta.jpg", cat: "आटा और चावल" },
      { name: "Oil, Ghee & Masala", img: "/products/mustard-oil.jpg", cat: "तेल और घी" },
      { name: "Dairy & Bread", img: "/products/milk.jpg", cat: "डेयरी" },
      { name: "Bakery & Biscuits", img: "/products/biscuits.jpg", cat: "बिस्कुट और स्नैक्स" },
      { name: "Dry Fruits & Cereals", img: "/categories/dry-fruits.jpg", cat: "ड्राई फ्रूट्स" },
      { name: "Kitchen & Appliances", img: "/categories/kitchenware.jpg", cat: "किचन और बर्तन" },
      { name: "Kids Corner", img: "/categories/kids-corner.jpg", cat: "किड्स कॉर्नर" },
    ],
  },
  {
    title: "Snacks & Drinks",
    items: [
      { name: "Chips & Namkeen", img: "/products/chips.jpg", cat: "बिस्कुट और स्नैक्स" },
      { name: "Sweets & Chocolates", img: "/categories/sweets-chocolates.jpg", cat: "मिठाई और चॉकलेट" },
      { name: "Drinks & Juices", img: "/categories/drinks-juices.jpg", cat: "कोल्ड ड्रिंक्स और जूस" },
      { name: "Tea, Coffee & Milk Drinks", img: "/products/tea.jpg", cat: "चाय और नाश्ता" },
      { name: "Instant Food", img: "/products/noodles.jpg", cat: "चाय और नाश्ता" },
      { name: "Sauces & Spreads", img: "/categories/sauces-spreads.jpg", cat: "सॉस और जैम" },
      { name: "Paan Wala", img: "/categories/paan-corner.jpg", cat: "पान कॉर्नर" },
      { name: "Ice Creams", img: "/categories/ice-creams.jpg", cat: "आइसक्रीम" },
    ],
  },
  {
    title: "Beauty & Personal Care",
    items: [
      { name: "Bath & Body Wash", img: "/products/soap.jpg", cat: "सफाई और साबुन" },
      { name: "Hair", img: "/categories/hair-care.jpg", cat: "हेयर केयर" },
      { name: "Skin & Face Care", img: "/categories/skin-face.jpg", cat: "स्किन केयर" },
      { name: "Beauty & Cosmetics", img: "/categories/beauty-cosmetics.jpg", cat: "ब्यूटी" },
      { name: "Feminine & Hygiene", img: "/categories/feminine-hygiene.jpg", cat: "हाइजीन" },
      { name: "Baby Care", img: "/categories/baby-care.jpg", cat: "बेबी केयर" },
      { name: "Health & Pharma", img: "/categories/health-pharma.jpg", cat: "हेल्थ और फार्मा" },
      { name: "Sexual Wellness", img: "/categories/sexual-wellness.jpg", cat: "सेक्शुअल वेलनेस" },
    ],
  },
  {
    title: "Household Essentials",
    items: [
      { name: "Home & Lifestyle", img: "/categories/home-lifestyle.jpg", cat: "होम और लाइफस्टाइल" },
      { name: "Cleaners & Repellents", img: "/products/detergent.jpg", cat: "सफाई और साबुन" },
      { name: "Electronics", img: "/categories/electronics.jpg", cat: "इलेक्ट्रॉनिक्स" },
      { name: "Stationery & Toys", img: "/categories/stationery-toys.jpg", cat: "स्टेशनरी और गेम्स" },
      { name: "Spiritual Needs", img: "/products/agarbatti.jpg", cat: "पूजा सामग्री" },
      { name: "Pet Store", img: "/categories/pet-store.jpg", cat: "पेट केयर" },
      { name: "Pharma Store", img: "/categories/health-pharma.jpg", cat: "हेल्थ और फार्मा" },
      { name: "Photo Print & Copy", img: "/categories/photo-print.jpg", cat: "प्रिंट और फोटोकॉपी" },
    ],
  },
];

export default function HomeCategorySections({ onSelectCategory }) {
  return (
    <div className="mt-5 space-y-6 pb-4">
      {/* Professional Emerald-Teal Spotlight Strip */}
      <div className="mx-3 md:mx-4 rounded-3xl bg-gradient-to-br from-[#0B4D3C] via-[#0F5E49] to-[#15755B] p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-3 px-0.5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#F6D48A]">
              ZAVIK SPOTLIGHT
            </p>
            <h3 className="text-sm font-extrabold text-white leading-tight">
              Daily Essentials, Delivered Fast
            </h3>
          </div>
          <span className="text-[10px] font-bold bg-white/15 text-white px-2.5 py-1 rounded-full">
            12 min
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {SPOTLIGHT_CARDS.map((card) => (
            <button
              key={card.name}
              type="button"
              onClick={() => onSelectCategory(card.cat)}
              className="bg-gradient-to-b from-[#FFFDF7] to-[#F3EEE1] rounded-2xl p-1.5 flex flex-col items-center text-center border border-[#E7D8B1]/70 active:scale-[0.97] transition"
            >
              <span className="text-[9.5px] font-extrabold text-[#0B4D3C] leading-tight min-h-[24px] flex items-center justify-center">
                {card.name}
              </span>
              <div className="w-full aspect-square rounded-xl bg-white/90 overflow-hidden flex items-center justify-center p-1 mt-0.5">
                <img
                  src={card.img}
                  alt={card.name}
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* All 4 Category Sections (Blinkit Scroll Layout) */}
      {HOME_CATEGORY_SECTIONS.map((sec) => (
        <section key={sec.title} className="px-3 md:px-4">
          <h2 className="text-base md:text-lg font-extrabold text-[#0F172A] mb-3">
            {sec.title}
          </h2>
          <div className="grid grid-cols-4 gap-2.5">
            {sec.items.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => onSelectCategory(item.cat)}
                className="flex flex-col items-center text-center group active:scale-[0.97] transition"
              >
                <div className="w-full aspect-square rounded-2xl bg-[#EEF4F7] border border-[#E0EAF0] group-hover:border-[#0B4D3C] flex items-center justify-center p-1.5 overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-contain mix-blend-multiply rounded-lg"
                  />
                </div>
                <span className="text-[11px] font-bold text-[#1E293B] leading-tight mt-1.5 line-clamp-2">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
