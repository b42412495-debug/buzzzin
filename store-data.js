const STORAGE_KEYS = {
  categories: "buzzzin_categories_v3",
  products: "buzzzin_products_v3"
};

const DEFAULT_CATEGORIES = [
  { id: "drinks", name: "Juices & Drinks", emoji: "🥤", bg: "bg-blue" },
  { id: "eggs", name: "Eggs", emoji: "🥚", bg: "bg-amber" },
  { id: "snacks", name: "Chips & Namkeens", emoji: "🍟", bg: "bg-amber" },
  { id: "instant", name: "Instant Food", emoji: "🍜", bg: "bg-amber" },
  { id: "cleaners", name: "Cleaners", emoji: "🧴", bg: "bg-green" },
  { id: "stationery", name: "Stationery", emoji: "📓", bg: "bg-purple" },
  { id: "chocolates", name: "Chocolates", emoji: "🍫", bg: "bg-amber" },
  { id: "medicines", name: "Medicines", emoji: "💊", bg: "bg-green" }
];

const DEFAULT_PRODUCTS = [
  // 1. Juices & Drinks
  { id: "j1", name: "Paper Boat Juice", unit: "250 ml", price: 10, category: "drinks", image: "assets/products/paperboat_aamras.jpg", eta: "8 MINS", trending: true, variants: [
    { label: "Aamras (250 ml)", price: 10, image: "assets/products/paperboat_aamras.jpg" },
    { label: "Guava (250 ml)", price: 10, image: "assets/products/paperboat_guava.jpg" },
    { label: "Lychee (250 ml)", price: 10, image: "assets/products/paperboat_lychee.jpg" }
  ]},
  { id: "j2", name: "Sprite Zero Sugar", unit: "250 ml", price: 20, category: "drinks", image: "assets/products/sprite.jpg", eta: "8 MINS" },
  { id: "j3", name: "Sprite", unit: "250 ml", price: 20, category: "drinks", image: "assets/products/sprite.jpg", eta: "8 MINS" },
  { id: "j4", name: "Red Bull Energy Drink", unit: "250 ml", price: 125, category: "drinks", image: "assets/products/redbull.jpg", eta: "9 MINS", trending: true },
  { id: "j5", name: "Monster Energy Drink", unit: "350 ml", price: 125, category: "drinks", image: "assets/products/monster.jpg", eta: "9 MINS" },
  { id: "j6", name: "Diet Coke", unit: "300 ml", price: 40, category: "drinks", image: "assets/products/dietcoke.jpg", eta: "9 MINS" },
  { id: "j7", name: "Coca-Cola", unit: "250 ml", price: 20, category: "drinks", image: "assets/products/coke.jpg", eta: "8 MINS", trending: true },
  { id: "j8", name: "Smoodh Flavoured Milk", unit: "150 ml", price: 20, category: "drinks", image: "assets/products/smoodh_choco.jpg", eta: "8 MINS", variants: [
    { label: "Chocolate (150 ml)", price: 20, image: "assets/products/smoodh_choco.jpg" },
    { label: "Toffee Caramel (150 ml)", price: 20, image: "assets/products/smoodh_caramel.jpg" },
    { label: "Chocolate Hazelnut (150 ml)", price: 20, image: "assets/products/smoodh_hazelnut.jpg" }
  ]},
  { id: "j9", name: "Fresh Lassi", unit: "200 ml", price: 20, category: "drinks", image: "assets/products/p7.jpg", eta: "8 MINS" },
  { id: "j10", name: "Spiced Buttermilk (Chaas)", unit: "200 ml", price: 15, category: "drinks", image: "assets/products/p7.jpg", eta: "8 MINS" },

  // 2. Eggs
  { id: "e1", name: "Farm Fresh Eggs", unit: "Pack of 6", price: 48, category: "eggs", image: "assets/products/eggs.png", eta: "9 MINS", trending: true, variants: [
    { label: "Pack of 6", price: 48 },
    { label: "Pack of 12", price: 90 }
  ]},

  // 3. Chips & Namkeens
  { id: "s1", name: "Lay's Potato Chips", unit: "58 g", price: 20, category: "snacks", image: "assets/products/p3.jpg", eta: "8 MINS", trending: true, variants: [
    { label: "Magic Masala (58g)", price: 20 },
    { label: "Classic Salted (58g)", price: 20 },
    { label: "American Cream & Onion (58g)", price: 20 },
    { label: "Spanish Tomato Tango (58g)", price: 20 }
  ]},
  { id: "s2", name: "Kurkure Masala Munch", unit: "75 g", price: 20, category: "snacks", image: "assets/products/p12.jpg", eta: "8 MINS", trending: true },
  { id: "s3", name: "Kurkure Puffcorn", unit: "58 g", price: 20, category: "snacks", image: "assets/products/p12.jpg", eta: "8 MINS" },
  { id: "s4", name: "Bingo! Mad Angles", unit: "56 g", price: 20, category: "snacks", image: "assets/products/bingo.jpg", eta: "8 MINS" },
  { id: "s5", name: "Haldiram's Aloo Bhujia", unit: "42 g", price: 10, category: "snacks", image: "assets/products/bhujia.jpg", eta: "8 MINS" },
  { id: "s6", name: "Sev Murmura", unit: "Pack", price: 10, category: "snacks", image: "assets/products/bhujia.jpg", eta: "8 MINS" },

  // 4. Instant Food
  { id: "i1", name: "Maggi 2-Min Masala Noodles", unit: "70 g", price: 14, category: "instant", image: "assets/products/p1.jpg", eta: "8 MINS", trending: true },
  { id: "i2", name: "Cup Noodles Masala", unit: "70 g", price: 50, category: "instant", image: "assets/products/p1.jpg", eta: "9 MINS" },
  { id: "i3", name: "Sunfeast YiPPee! Noodles", unit: "70 g", price: 14, category: "instant", image: "assets/products/yippee.jpg", eta: "8 MINS" },
  { id: "i4", name: "Maggi Spicy Garlic Noodles", unit: "75 g", price: 25, category: "instant", image: "assets/products/p1.jpg", eta: "8 MINS" },
  { id: "i5", name: "Knorr Soup Packet", unit: "15 g", price: 10, category: "instant", image: "assets/products/knorr.jpg", eta: "8 MINS", variants: [
    { label: "Hot & Sour (₹10)", price: 10 },
    { label: "Classic Tomato (₹10)", price: 10 },
    { label: "Sweet Corn (₹10)", price: 10 }
  ]},

  // 5. Cleaners
  { id: "cl1", name: "Ariel Liquid Detergent", unit: "500 ml", price: 199, category: "cleaners", image: "assets/products/p9.jpg", eta: "10 MINS", variants: [
    { label: "Front Load (500 ml)", price: 199 },
    { label: "Top Load (500 ml)", price: 189 }
  ]},
  { id: "cl2", name: "Tide Liquid Detergent", unit: "500 ml", price: 179, category: "cleaners", image: "assets/products/p9.jpg", eta: "10 MINS", variants: [
    { label: "Front Load (500 ml)", price: 179 },
    { label: "Top Load (500 ml)", price: 169 }
  ]},

  // 6. Stationery
  { id: "st1", name: "College Notebook", unit: "100 / 200 Pages", price: 35, category: "stationery", image: "assets/products/p5.jpg", eta: "10 MINS", trending: true, variants: [
    { label: "100 Pages Ruled", price: 35 },
    { label: "100 Pages Unruled", price: 35 },
    { label: "200 Pages Ruled", price: 60 },
    { label: "200 Pages Unruled", price: 60 }
  ]},
  { id: "st2", name: "Ball & Gel Pens", unit: "1 pc", price: 10, category: "stationery", image: "assets/products/p6.jpg", eta: "10 MINS", variants: [
    { label: "Classmate Octane", price: 10 },
    { label: "Hauser XO", price: 10 },
    { label: "Zoox", price: 15 }
  ]},
  { id: "st3", name: "Mechanical Pencil (0.7mm)", unit: "1 pc", price: 15, category: "stationery", image: "assets/products/p6.jpg", eta: "10 MINS" },
  { id: "st4", name: "A4 Printing Sheets", unit: "100 sheets", price: 85, category: "stationery", image: "assets/products/p11.jpg", eta: "10 MINS" },

  // 7. Chocolates
  { id: "ch1", name: "Cadbury Dairy Milk", unit: "Select pack", price: 10, category: "chocolates", image: "assets/products/dairymilk.jpg", eta: "8 MINS", trending: true, variants: [
    { label: "₹10 Pack", price: 10 },
    { label: "₹20 Pack", price: 20 },
    { label: "₹50 Pack", price: 50 },
    { label: "₹90 Pack", price: 90 },
    { label: "₹105 Pack", price: 105 },
    { label: "Family Pack", price: 175 }
  ]},
  { id: "ch2", name: "Nestlé KitKat", unit: "Select pack", price: 10, category: "chocolates", image: "assets/products/dairymilk.jpg", eta: "8 MINS", variants: [
    { label: "₹10 Pack", price: 10 },
    { label: "₹20 Pack", price: 20 },
    { label: "₹60 Pack", price: 60 },
    { label: "₹80 Pack", price: 80 }
  ]},
  { id: "ch3", name: "Nestlé Milkybar", unit: "Select pack", price: 10, category: "chocolates", image: "assets/products/fivestar.jpg", eta: "8 MINS", variants: [
    { label: "₹10 Pack", price: 10 },
    { label: "₹20 Pack", price: 20 }
  ]},
  { id: "ch4", name: "Cadbury 5 Star 3D", unit: "42 g", price: 40, category: "chocolates", image: "assets/products/fivestar.jpg", eta: "8 MINS" },
  { id: "ch5", name: "Cadbury Crispello", unit: "13 g", price: 10, category: "chocolates", image: "assets/products/dairymilk.jpg", eta: "8 MINS" },
  { id: "ch6", name: "Nestlé Munch Maxx", unit: "32 g", price: 20, category: "chocolates", image: "assets/products/fivestar.jpg", eta: "8 MINS" },

  // 8. Medicines
  { id: "m1", name: "Dolo 650 Tablet", unit: "15 tablets", price: 34, category: "medicines", image: "assets/products/dolo.jpg", eta: "9 MINS", trending: true },
  { id: "m2", name: "Paracetamol 500mg", unit: "10 tablets", price: 15, category: "medicines", image: "assets/products/dolo.jpg", eta: "9 MINS" },
  { id: "m3", name: "Cetirizine 10mg", unit: "10 tablets", price: 20, category: "medicines", image: "assets/products/dolo.jpg", eta: "9 MINS" },
  { id: "m4", name: "TusQ-DX Cough Syrup", unit: "100 ml", price: 115, category: "medicines", image: "assets/products/dolo.jpg", eta: "9 MINS" }
];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function getCategories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.categories);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  const initial = clone(DEFAULT_CATEGORIES);
  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(initial));
  return initial;
}

function saveCategories(list) {
  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(list));
}

function getProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.products);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  const initial = clone(DEFAULT_PRODUCTS);
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(initial));
  return initial;
}

function saveProducts(list) {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(list));
}

function resetStoreData() {
  localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(clone(DEFAULT_CATEGORIES)));
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(clone(DEFAULT_PRODUCTS)));
}
