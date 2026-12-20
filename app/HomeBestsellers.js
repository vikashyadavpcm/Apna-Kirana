"use client";

const BESTSELLER_CARDS = [
  {
    name: "Dairy & Bread",
    more: "+22 more",
    cat: "Dairy & Bread",
    imgs: [
      "/products/milk.jpg",
      "/products/butter.jpg",
      "/products/dahi.jpg",
      "/products/paneer.jpg",
    ],
  },
  {
    name: "Chips & Namkeen",
    more: "+48 more",
    cat: "Snacks & Namkeen",
    imgs: [
      "/products/chips.jpg",
      "/products/bhujia.jpg",
      "/products/noodles.jpg",
      "/products/biscuits.jpg",
    ],
  },
  {
    name: "Vegetables & Fruits",
    more: "+36 more",
    cat: "Vegetables & Fruits",
    imgs: [
      "/categories/veg-fruits.jpg",
      "/categories/dry-fruits.jpg",
      "/products/dhania.jpg",
      "/products/mirch.jpg",
    ],
  },
  {
    name: "Drinks & Juices",
    more: "+42 more",
    cat: "Drinks & Juices",
    imgs: [
      "/categories/drinks-juices.jpg",
      "/products/tea.jpg",
      "/products/coffee.jpg",
      "/categories/ice-creams.jpg",
    ],
  },
  {
    name: "Bakery & Biscuits",
    more: "+30 more",
    cat: "Snacks & Namkeen",
    imgs: [
      "/products/biscuits.jpg",
      "/categories/sweets-chocolates.jpg",
      "/products/noodles.jpg",
      "/products/butter.jpg",
    ],
  },
  {
    name: "Oil, Ghee & Masala",
    more: "+54 more",
    cat: "Oil, Ghee & Masala",
    imgs: [
      "/products/mustard-oil.jpg",
      "/products/soybean-oil.jpg",
      "/products/ghee.jpg",
      "/products/haldi.jpg",
    ],
  },
];

export default function HomeBestsellers({ onSelectCategory }) {
  return (
    <section className="px-3 md:px-4 mt-4">
      <h2 className="text-lg font-extrabold text-gray-900 mb-3">
        Bestsellers
      </h2>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
        {BESTSELLER_CARDS.map((card) => (
          <button
            key={card.name}
            type="button"
            onClick={() => onSelectCategory(card.cat)}
            className="bg-[#F2F5FA] rounded-2xl p-1.5 flex flex-col items-center text-center active:scale-[0.98] transition"
          >
            <div className="relative w-full">
              <div className="grid grid-cols-2 gap-1">
                {card.imgs.map((src, idx) => (
                  <div
                    key={idx}
                    className="aspect-square bg-white rounded-xl overflow-hidden flex items-center justify-center p-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                  >
                    <img
                      src={src}
                      alt={card.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ))}
              </div>
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white text-gray-700 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs border border-gray-100 whitespace-nowrap">
                {card.more}
              </span>
            </div>
            <span className="text-[11px] font-extrabold text-gray-900 leading-tight mt-3.5 mb-1 line-clamp-2 min-h-[28px] flex items-center justify-center">
              {card.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
