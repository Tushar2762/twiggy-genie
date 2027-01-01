import React, { useEffect, useRef, useState } from "react";

const getDiscountedPrice = (price, discountPercent) => {
  const base = Number(price) || 0;
  const pct = Math.max(0, Math.min(100, Number(discountPercent) || 0));
  return pct > 0 ? Math.round(base * (1 - pct / 100)) : base;
};

const LANDING_MENU_PREVIEW_ITEMS = [
  { dishId: "D_MISAL_01", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Special Misal Pav", price: 120, discountPercent: 0, diet: "veg", spiceLevel: "spicy", etaMinutes: 20, location: "Vashi", photo: "/imag/Special-misal.jpg" },
  { dishId: "D_VPULAV_03", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Masala Veg Pulav", price: 175, discountPercent: 15, diet: "veg", spiceLevel: "spicy", etaMinutes: 21, location: "Vashi", photo: "/imag/masala-pulav.jpg" },
  { dishId: "D_CBIRYANI_02", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Chicken Biryani Handi", price: 290, discountPercent: 0, diet: "nonveg", spiceLevel: "spicy", etaMinutes: 27, location: "Nerul", photo: "/imag/chicken-biryani-handi.jpg" },
  { dishId: "D_CBIRYANI_01", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Chicken Biryani", price: 240, discountPercent: 15, diet: "nonveg", spiceLevel: "medium", etaMinutes: 25, location: "Nerul", photo: "/imag/chicken-biryani.jpg" },
  { dishId: "D_MBIRYANI_01", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Mutton Biryani Handi", price: 360, discountPercent: 15, diet: "nonveg", spiceLevel: "spicy", etaMinutes: 29, location: "Belapur", photo: "/imag/mutton-biryani-handi.jpg" },
  { dishId: "D_EBIRYANI_01", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Egg Biryani", price: 190, discountPercent: 0, diet: "eggetarian", spiceLevel: "spicy", etaMinutes: 22, location: "Vashi", photo: "/imag/eggs-biryani.jpg" },
  { dishId: "D_VPULAV_01", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Veg Pulav", price: 160, discountPercent: 0, diet: "veg", spiceLevel: "mild", etaMinutes: 20, location: "Kopar Khairane", photo: "/imag/veg-pulav.jpg" },
  { dishId: "D_PANEER_01", restaurantId: "R021", restaurantName: "Kolhapur Spice House", name: "Paneer Tikka Masala", price: 230, discountPercent: 0, diet: "veg", spiceLevel: "medium", etaMinutes: 23, location: "Vashi", photo: "/imag/paneer-tikka-masala-3.jpg" }
];

const ORDER_STEPS = [
  { key: "PLACED", label: "Order Placed" },
  { key: "ACCEPTED", label: "Accepted" },
  { key: "PREPARING", label: "Preparing" },
  { key: "OUT_FOR_DELIVERY", label: "On the Way" },
  { key: "DELIVERED", label: "Delivered" }
];

const CARD_COLORS = [
  ["#c2410c", "#fb923c"],
  ["#b91c1c", "#f87171"],
  ["#0f766e", "#2dd4bf"],
  ["#4338ca", "#818cf8"],
  ["#a16207", "#facc15"],
  ["#9d174d", "#f472b6"]
];

const SVG_ROUTE_COORDS = [
  { x: 96, y: 112 },
  { x: 215, y: 92 },
  { x: 350, y: 74 },
  { x: 492, y: 58 },
  { x: 612, y: 46 }
];

const STEP_DISTANCE_LABELS = [
  "2.4 km away",
  "2.1 km away",
  "1.8 km away",
  "0.6 km away",
  "At doorstep"
];

const DELIVERY_PARTNERS = [
  {
    name: "Rohan Patil",
    phone: "+91 98201 44120",
    tel: "+919820144120",
    vehicle: "MH 43 BZ 4821",
    rating: "4.8"
  },
  {
    name: "Sagar Shinde",
    phone: "+91 98192 73510",
    tel: "+919819273510",
    vehicle: "MH 43 CK 1904",
    rating: "4.7"
  },
  {
    name: "Amit Jadhav",
    phone: "+91 97690 58231",
    tel: "+919769058231",
    vehicle: "MH 43 DN 7742",
    rating: "4.9"
  }
];

const FEATURED_HOTELS = [
  {
    restaurantId: "R017",
    name: "Masala Kitchen 17",
    cuisine: "North Indian & Breads",
    rating: "4.6",
    prompt: "Show Garlic Naan, Butter Roti, and Roti"
  },
  {
    restaurantId: "R023",
    name: "Peshwai Misal Hub",
    cuisine: "Maharashtrian Misal",
    rating: "4.8",
    prompt: "Show misal items"
  },
  {
    restaurantId: "R021",
    name: "Kolhapur Spice House",
    cuisine: "Non-Veg & Kolhapuri",
    rating: "4.7",
    prompt: "Show non-veg items"
  },
  {
    restaurantId: "R022",
    name: "Udupi Tiffin Express",
    cuisine: "South Indian Tiffin",
    rating: "4.6",
    prompt: "Show Idli Vada and Mendu Vada"
  }
];

const SWEET_CATALOG_ITEMS = [
  {
    dishId: "D_PURAN_01",
    restaurantId: "R021",
    name: "Puranpoli",
    price: 110,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 22,
    available: true,
    photo: "/imag/puranpoli.jpg"
  },
  {
    dishId: "D_SWEET_01",
    restaurantId: "R021",
    name: "Chiroti",
    price: 105,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 18,
    available: true,
    photo: "/imag/chiroti.jpg"
  },
  {
    dishId: "D_SWEET_02",
    restaurantId: "R021",
    name: "Special Halwa",
    price: 125,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 18,
    available: true,
    photo: "/imag/halwa-special.jpg"
  },
  {
    dishId: "D_SWEET_03",
    restaurantId: "R021",
    name: "Ice Cream Combo",
    price: 150,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 15,
    available: true,
    photo: "/imag/ice-cream-combo.jpg"
  },
  {
    dishId: "D_SWEET_04",
    restaurantId: "R021",
    name: "Jilebi",
    price: 95,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 16,
    available: true,
    photo: "/imag/jilebi.jpg"
  },
  {
    dishId: "D_SWEET_05",
    restaurantId: "R021",
    name: "Kaju Katli",
    price: 220,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 15,
    available: true,
    photo: "/imag/kajukatri.jpg"
  },
  {
    dishId: "D_SWEET_06",
    restaurantId: "R021",
    name: "Modak",
    price: 140,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/Modak.jpg"
  },
  {
    dishId: "D_SWEET_07",
    restaurantId: "R021",
    name: "Motichur Ladu",
    price: 130,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 15,
    available: true,
    photo: "/imag/motichur-ladu.jpg"
  },
  {
    dishId: "D_SWEET_08",
    restaurantId: "R021",
    name: "Normal Pedhe",
    price: 120,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 15,
    available: true,
    photo: "/imag/normal-pedhe.jpg"
  },
  {
    dishId: "D_SWEET_09",
    restaurantId: "R021",
    name: "Rasgulla",
    price: 110,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 16,
    available: true,
    photo: "/imag/rus-guulla.webp"
  },
  {
    dishId: "D_SWEET_10",
    restaurantId: "R021",
    name: "Satara Kandi Pedha",
    price: 180,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 16,
    available: true,
    photo: "/imag/Satara-kandipedha.jpg"
  },
  {
    dishId: "D_SWEET_11",
    restaurantId: "R021",
    name: "Special Kheer",
    price: 115,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 18,
    available: true,
    photo: "/imag/spicel-khir.jpg"
  }
];

const STREET_FOOD_CATALOG_ITEMS = [
  {
    dishId: "D_STREET_01",
    restaurantId: "R023",
    name: "Wada Pav",
    price: 35,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 15,
    available: true,
    photo: "/imag/wada-pav.jpg"
  },
  {
    dishId: "D_STREET_02",
    restaurantId: "R023",
    name: "Special Vada Pav",
    price: 55,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 16,
    available: true,
    photo: "/imag/special-vadapav.jpg"
  },
  {
    dishId: "D_STREET_03",
    restaurantId: "R023",
    name: "Pani Puri",
    price: 50,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 15,
    available: true,
    photo: "/imag/pani-puri.jpg"
  },
  {
    dishId: "D_STREET_04",
    restaurantId: "R023",
    name: "Momos",
    price: 90,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/momoos.jpg"
  },
  {
    dishId: "D_STREET_05",
    restaurantId: "R023",
    name: "Noodles",
    price: 110,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/noodels.jpg"
  },
  {
    dishId: "D_STREET_06",
    restaurantId: "R023",
    name: "Sandwich",
    price: 85,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 16,
    available: true,
    photo: "/imag/sandwich.jpg"
  },
  {
    dishId: "D_STREET_07",
    restaurantId: "R023",
    name: "Chole Bhature",
    price: 130,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 22,
    available: true,
    photo: "/imag/chole-bhature.jpg"
  },
  {
    dishId: "D_STREET_08",
    restaurantId: "R023",
    name: "Chole Masala",
    price: 110,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/chole.jpg"
  }
];

const PIZZA_CATALOG_ITEMS = [
  {
    dishId: "D_PIZZA_01",
    restaurantId: "R017",
    name: "East Roasted Veggie Pizza",
    price: 240,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 25,
    available: true,
    photo: "/imag/East-Roasted-Veggie-Pizza.jpg"
  },
  {
    dishId: "D_PIZZA_02",
    restaurantId: "R017",
    name: "Ultimate Veggie Pizza",
    price: 270,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 26,
    available: true,
    photo: "/imag/Ultimate-Veggie-Pizza.jpg"
  },
  {
    dishId: "D_PIZZA_03",
    restaurantId: "R017",
    name: "Veg Corn Pizza",
    price: 220,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 24,
    available: true,
    photo: "/imag/veg-con-pizza.webp"
  },
  {
    dishId: "D_PIZZA_05",
    restaurantId: "R017",
    name: "BBQ Chicken Pizza",
    price: 310,
    discountPercent: 20,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 27,
    available: true,
    photo: "/imag/BBQ-chicekn-Pizza.jpg"
  },
  {
    dishId: "D_PIZZA_06",
    restaurantId: "R017",
    name: "Buffalo Chicken Pizza",
    price: 320,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 27,
    available: true,
    photo: "/imag/bufaalo-chicken-pizaa.jpg"
  },
  {
    dishId: "D_PIZZA_10",
    restaurantId: "R017",
    name: "Skillet Chicken Pizza",
    price: 340,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 28,
    available: true,
    photo: "/imag/skileet-pizza-ckicken.jpg"
  }
];

const BURGER_CATALOG_ITEMS = [
  {
    dishId: "D_BURGER_01",
    restaurantId: "R017",
    name: "Classic Burger",
    price: 120,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 18,
    available: true,
    photo: "/imag/burger.png"
  },
  {
    dishId: "D_BURGER_02",
    restaurantId: "R017",
    name: "Extra Spicy Burger",
    price: 150,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 19,
    available: true,
    photo: "/imag/extra-spicy-burger.jpg"
  },
  {
    dishId: "D_BURGER_03",
    restaurantId: "R017",
    name: "Extra Loaded Veg Burger",
    price: 190,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/extra-loaded.jpg"
  },
  {
    dishId: "D_BURGER_04",
    restaurantId: "R017",
    name: "Crispy Chicken Burger",
    price: 210,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 21,
    available: true,
    photo: "/imag/chicen-pizza.jpg"
  },
  {
    dishId: "D_BURGER_05",
    restaurantId: "R017",
    name: "Double Loaded Chicken Burger",
    price: 250,
    discountPercent: 15,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 22,
    available: true,
    photo: "/imag/extra-loaded-chicke-pizza.jpg"
  },
  {
    dishId: "D_BURGER_06",
    restaurantId: "R017",
    name: "Classic Chicken Burger Combo",
    price: 230,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 21,
    available: true,
    photo: "/imag/regular-chicken-pizza.jpg"
  }
];

const BIRYANI_CATALOG_ITEMS = [
  {
    dishId: "D_VPULAV_01",
    restaurantId: "R021",
    name: "Veg Pulav",
    price: 160,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/veg-pulav.jpg"
  },
  {
    dishId: "D_VPULAV_02",
    restaurantId: "R021",
    name: "Normal Veg Pulav",
    price: 145,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    allergens: [],
    etaMinutes: 19,
    available: true,
    photo: "/imag/normal-veg-pulav.jpg"
  },
  {
    dishId: "D_VPULAV_03",
    restaurantId: "R021",
    name: "Masala Veg Pulav",
    price: 175,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 21,
    available: true,
    photo: "/imag/Paneer-Tikka-Masala-with%20rice.jpg"
  },
  {
    dishId: "D_EBIRYANI_01",
    restaurantId: "R021",
    name: "Egg Biryani",
    price: 190,
    discountPercent: 0,
    diet: "eggetarian",
    spiceLevel: "spicy",
    allergens: ["egg"],
    etaMinutes: 22,
    available: true,
    photo: "/imag/eggs-biryani.jpg"
  },
  {
    dishId: "D_EBIRYANI_02",
    restaurantId: "R021",
    name: "Egg Biryani Combo",
    price: 230,
    discountPercent: 15,
    diet: "eggetarian",
    spiceLevel: "spicy",
    allergens: ["egg"],
    etaMinutes: 24,
    available: true,
    photo: "/imag/eggs-biryani-combo.jpg"
  },
  {
    dishId: "D_EBIRYANI_03",
    restaurantId: "R021",
    name: "Normal Egg Biryani",
    price: 180,
    discountPercent: 0,
    diet: "eggetarian",
    spiceLevel: "medium",
    allergens: ["egg"],
    etaMinutes: 21,
    available: true,
    photo: "/imag/normal-eggs-biryani.jpg"
  },
  {
    dishId: "D_EBIRYANI_04",
    restaurantId: "R021",
    name: "Spicy Egg Biryani",
    price: 210,
    discountPercent: 0,
    diet: "eggetarian",
    spiceLevel: "spicy",
    allergens: ["egg"],
    etaMinutes: 23,
    available: true,
    photo: "/imag/spicy-eggs-biryani.jpg"
  },
  {
    dishId: "D_CBIRYANI_01",
    restaurantId: "R021",
    name: "Chicken Biryani",
    price: 240,
    discountPercent: 15,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 25,
    available: true,
    photo: "/imag/chicken-biryani.jpg"
  },
  {
    dishId: "D_CBIRYANI_02",
    restaurantId: "R021",
    name: "Chicken Biryani Handi",
    price: 290,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 27,
    available: true,
    photo: "/imag/chicken-biryani-handi.jpg"
  },
  {
    dishId: "D_CBIRYANI_03",
    restaurantId: "R021",
    name: "Spicy Chicken Biryani",
    price: 260,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 25,
    available: true,
    photo: "/imag/spicy-chiken-biryani.jpg"
  },
  {
    dishId: "D_MBIRYANI_01",
    restaurantId: "R021",
    name: "Mutton Biryani Handi",
    price: 360,
    discountPercent: 15,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 29,
    available: true,
    photo: "/imag/mutton-biryani-handi.jpg"
  },
  {
    dishId: "D_MBIRYANI_02",
    restaurantId: "R021",
    name: "Regular Mutton Biryani",
    price: 310,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 27,
    available: true,
    photo: "/imag/regular-mutton-biryani.jpg"
  }
];

const EGG_BIRYANI_CATALOG_ITEMS = BIRYANI_CATALOG_ITEMS.filter((dish) => dish.diet === "eggetarian");

const PAV_BHAJI_CATALOG_ITEMS = [
  {
    dishId: "D_PBHAJI_01",
    restaurantId: "R023",
    name: "Pav Bhaji",
    price: 110,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/pavbhaji.jpg"
  },
  {
    dishId: "D_PBHAJI_02",
    restaurantId: "R023",
    name: "Butter Pav Bhaji",
    price: 130,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/pavbhajicombo.jpg"
  },
  {
    dishId: "D_PBHAJI_03",
    restaurantId: "R023",
    name: "Peanut Pav Bhaji",
    price: 140,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/penutpavbhaji.jpg"
  },
  {
    dishId: "D_PBHAJI_04",
    restaurantId: "R023",
    name: "Spicy Pav Bhaji",
    price: 160,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/spicypavbhaji.jpg"
  }
];

const MISAL_CATALOG_ITEMS = [
  {
    dishId: "D_MISAL_01",
    name: "Misal Pav",
    price: 120,
    discountPercent: 20,
    diet: "veg",
    spiceLevel: "spicy",
    etaMinutes: 21,
    photo: "/imag/misal-pav-normal.avif"
  },
  {
    dishId: "D_KMISAL_01",
    name: "Kolhapuri Misal",
    price: 150,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    etaMinutes: 22,
    photo: "/imag/kolhapuri-misal.jpg"
  },
  {
    dishId: "D_KSPEC_01",
    name: "Special Misal",
    price: 220,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "spicy",
    etaMinutes: 24,
    photo: "/imag/Special-misal.jpg"
  }
];

const NONVEG_CATALOG_ITEMS = [
  {
    dishId: "D_KNONVEG_01",
    name: "Kolhapuri Non-Veg Thali",
    price: 290,
    discountPercent: 20,
    diet: "nonveg",
    spiceLevel: "spicy",
    etaMinutes: 26,
    photo: "/imag/kolhapure-non-veg.jpg"
  },
  {
    dishId: "D_BCHIK_01",
    name: "Butter Chicken",
    price: 260,
    discountPercent: 20,
    diet: "nonveg",
    spiceLevel: "medium",
    etaMinutes: 24,
    photo: "/imag/butter-chiken.avif"
  },
  {
    dishId: "D_BCHIK_02",
    name: "Butter Chicken Special",
    price: 310,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "spicy",
    etaMinutes: 26,
    photo: "/imag/butter-chicken-2.jpg"
  },
  {
    dishId: "D_BCHIK_03",
    name: "Butter Chicken Handi",
    price: 360,
    discountPercent: 15,
    diet: "nonveg",
    spiceLevel: "spicy",
    etaMinutes: 28,
    photo: "/imag/butter-chicken-hundi.jpg"
  },
  {
    dishId: "D_CHIK_01",
    restaurantId: "R021",
    name: "Chicken Wade",
    price: 220,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 24,
    available: true,
    photo: "/imag/checken-wade.jpg"
  },
  {
    dishId: "D_CHIK_02",
    restaurantId: "R021",
    name: "Chicken With Eggs",
    price: 250,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 25,
    available: true,
    photo: "/imag/checken-with-eggs.jpg"
  },
  {
    dishId: "D_CHIK_03",
    restaurantId: "R021",
    name: "Chicken Chilli",
    price: 210,
    discountPercent: 15,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 22,
    available: true,
    photo: "/imag/Chicken-chilli.jpg"
  },
  {
    dishId: "D_CHIK_04",
    restaurantId: "R021",
    name: "Chicken Combo",
    price: 330,
    discountPercent: 20,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 28,
    available: true,
    photo: "/imag/chicken-combo.avif"
  },
  {
    dishId: "D_CHIK_05",
    restaurantId: "R021",
    name: "Chicken Raan",
    price: 390,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "spicy",
    allergens: [],
    etaMinutes: 30,
    available: true,
    photo: "/imag/chicken-ran.jpg"
  },
  {
    dishId: "D_CHIK_06",
    restaurantId: "R021",
    name: "Chicken Roll",
    price: 170,
    discountPercent: 0,
    diet: "nonveg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/chicken-rools.jpg"
  }
];

const PANEER_CATALOG_ITEMS = [
  {
    dishId: "D_PANEER_01",
    name: "Shahi Paneer",
    price: 210,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "medium",
    etaMinutes: 22,
    photo: "/imag/paneer.webp"
  },
  {
    dishId: "D_PANEER_02",
    name: "Paneer Tikka Masala",
    price: 240,
    discountPercent: 20,
    diet: "veg",
    spiceLevel: "spicy",
    etaMinutes: 24,
    photo: "/imag/paneer-tikka-masala-3.jpg"
  },
  {
    dishId: "D_PANEER_03",
    name: "Paneer Tikka Rice Bowl",
    price: 260,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "spicy",
    etaMinutes: 25,
    photo: "/imag/Paneer-Tikka-Masala-with%20rice.jpg"
  },
  {
    dishId: "D_PANEER_04",
    restaurantId: "R017",
    name: "Paneer Roll",
    price: 160,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "medium",
    allergens: [],
    etaMinutes: 20,
    available: true,
    photo: "/imag/paneer-rools.jpg"
  }
];

const BREADS_CATALOG_ITEMS = [
  {
    dishId: "D_GNAAN_01",
    name: "Garlic Naan",
    price: 65,
    discountPercent: 15,
    diet: "veg",
    spiceLevel: "mild",
    etaMinutes: 20,
    photo: "/imag/Garlic-naan1.jpg"
  },
  {
    dishId: "D_BROTI_01",
    name: "Butter Roti",
    price: 35,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    etaMinutes: 18,
    photo: "/imag/butter-ro.webp"
  },
  {
    dishId: "D_ROTI_01",
    name: "Roti",
    price: 25,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    etaMinutes: 18,
    photo: "/imag/roti.jpg"
  }
];

const SOUTH_INDIAN_CATALOG_ITEMS = [
  {
    dishId: "D_IDLI_01",
    name: "Idli Vada",
    price: 90,
    discountPercent: 0,
    diet: "veg",
    spiceLevel: "mild",
    etaMinutes: 19,
    photo: "/imag/idli_vada.avif"
  },
  {
    dishId: "D_MENDU_01",
    name: "Mendu Vada",
    price: 85,
    discountPercent: 20,
    diet: "veg",
    spiceLevel: "mild",
    etaMinutes: 19,
    photo: "/imag/mendu-vada.jpg"
  }
];

const DISH_OFFERS_BY_ID = {
  D_MISAL_01: 20,
  D_KSPEC_01: 15,
  D_KNONVEG_01: 20,
  D_BCHIK_01: 20,
  D_BCHIK_03: 15,
  D_PANEER_01: 15,
  D_PANEER_02: 20,
  D_GNAAN_01: 15,
  D_MENDU_01: 20
};

function getDishDiscountPercent(dish = {}) {
  const fromDb = Number(dish.discountPercent || 0);
  if (fromDb > 0) return fromDb;
  if (DISH_OFFERS_BY_ID[dish.dishId]) return DISH_OFFERS_BY_ID[dish.dishId];
  const lower = String(dish.name || "").toLowerCase();
  if (lower.includes("butter chicken")) return 20;
  if (lower.includes("biryani")) return 15;
  return 0;
}

function getFoodCategory(text = "") {
  const value = String(text || "");
  if (hasWholeTerm(value, "kolhapuri") || hasWholeTerm(value, "kolhapure")) {
    if (hasAnyWholeTerm(value, ["non-veg", "nonveg", "non veg", "chicken", "mutton"])) {
      return "chicken";
    }
    if (hasWholeTerm(value, "misal")) return "misal";
    return "kolhapuri";
  }

  if (hasWholeTerm(value, "pizza")) return "pizza";
  if (hasWholeTerm(value, "burger")) return "burger";
  if (isPavBhajiText(value)) return "pavbhaji";
  if (hasAnyWholeTerm(value, [
    "sweet", "sweets", "mithai", "dessert", "desserts",
    "puran", "puranpoli", "puran poli", "chiroti", "halwa", "ice cream", "ice-cream",
    "jilebi", "jalebi", "kaju", "modak", "ladu", "ladoo", "pedhe", "pedha", "rasgulla",
    "rusgulla", "khir", "kheer"
  ])) return "sweet";
  if (hasAnyWholeTerm(value, [
    "street", "chaat", "fast food", "wada pav", "wada-pav", "vada pav", "vada-pav", "vadapav", "pani puri", "pani-puri",
    "panipuri", "momo", "momos", "momoose", "noodle", "noodles", "noodel", "sandwich", "chole"
  ])) return "street";
  if (hasAnyWholeTerm(value, ["biryani", "briyani", "pulao", "rice"])) return "rice";
  if (hasAnyWholeTerm(value, ["paneer", "panir"])) return "paneer";
  if (hasAnyWholeTerm(value, ["roti", "naan", "nan"])) return "roti";
  if (hasAnyWholeTerm(value, ["misal", "mispav", "mislpav"])) return "misal";
  if (hasAnyWholeTerm(value, ["idli", "mendu", "medu", "vada"])) return "south";
  if (hasAnyWholeTerm(value, ["non-veg", "nonveg", "non veg", "chicken", "mutton"])) return "chicken";
  return "";
}

function hasWholeTerm(text = "", term = "") {
  const escaped = String(term)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  return new RegExp(`\\b${escaped}\\b`, "i").test(String(text || ""));
}

function hasAnyWholeTerm(text = "", terms = []) {
  return terms.some((term) => hasWholeTerm(text, term));
}

function isPavBhajiText(text = "") {
  return hasWholeTerm(text, "pav bhaji") || hasWholeTerm(text, "pavbhaji") || hasWholeTerm(text, "bhaji");
}

function isEggBiryaniText(text = "") {
  return hasAnyWholeTerm(text, [
    "egg biryani", "eggs biryani", "anda biryani", "egg-biryani", "eggs-biryani", "anda-biryani",
    "egg briyani", "eggs briyani", "anda briyani", "egg-briyani", "eggs-briyani", "anda-briyani"
  ]);
}

function isRiceBiryaniText(text = "") {
  return /\b(?:biryani|briyani|pulao|rice)\b/i.test(String(text || ""));
}

function isNonDeliveryInquiry(text = "") {
  return /\bnot\s+received\b|\bdid\s+not\s+receive\b|\bdidn[' ]?t\s+receive\b|\bnahi\s+mila\b|\bnahi\s+aali\b|\bmissing\s+parcel\b|\bmarked\s+delivered\b/i.test(
    String(text || "")
  );
}

function isOrderStatusInquiry(text = "") {
  const q = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return /\bwhere\s+(?:is|are)\s+(?:my\s+)?orders?\b|\btrack(?:ing)?\s+(?:my\s+)?orders?\b|\border\s+status\b|\bmazhi\s+order\s+kuthe(?:\s+aahe)?\b|\bmazi\s+order\s+kuthe(?:\s+aahe)?\b/i.test(q);
}

function normalizeSpokenQuery(raw = "") {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,!?]+$/g, "")
    .replace(/\bnon[\s-]+veg(etarian)?\b/g, "nonveg")
    .replace(/\bpure\s+veg(etarian)?\b/g, "veg")
    .replace(/\bsweet(s)?\b|\bswits?\b|\bswwts?\b/g, "sweets")
    .replace(/\bmis[ao]l\s*pa+v\b/g, "misal pav")
    .replace(/\bpa+v\s*bhaji\b/g, "pav bhaji")
    .replace(/\b[wv]ada\s*pa+v\b/g, "wada pav")
    .replace(/\bmomo+s?\b|\bmum+o+s?\b/g, "momos")
    .replace(/\bbir[iy]a+ni\b/g, "biryani")
    .replace(/\bkolhapur[ie]\b/g, "kolhapuri");
}

const toTenDigitMobile = (val) => String(val || "").replace(/\D/g, "").slice(-10);

function getUniqueCategoryDishes(dishes = []) {
  const seenIds = new Set();
  const seenNames = new Set();
  return dishes.filter((dish) => {
    const id = String(dish?.dishId || "").trim().toLowerCase();
    const name = String(dish?.name || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!id && !name) return false;
    if ((id && seenIds.has(id)) || (name && seenNames.has(name))) return false;
    if (id) seenIds.add(id);
    if (name) seenNames.add(name);
    return true;
  });
}

function isNonVegQuery(text = "") {
  const q = String(text || "").toLowerCase().trim();
  return /\bnon[\s-]*veg\b/.test(q);
}

function isVegQuery(text = "") {
  const q = String(text || "").toLowerCase().trim();
  return !isNonVegQuery(q) && /\b(pure\s+)?veg(etarian)?\b/.test(q);
}

function getStrictVegDishes() {
  return getUniqueCategoryDishes([
    ...SWEET_CATALOG_ITEMS,
    ...STREET_FOOD_CATALOG_ITEMS,
    ...PIZZA_CATALOG_ITEMS,
    ...BURGER_CATALOG_ITEMS,
    ...PAV_BHAJI_CATALOG_ITEMS,
    ...MISAL_CATALOG_ITEMS,
    ...PANEER_CATALOG_ITEMS,
    ...BREADS_CATALOG_ITEMS,
    ...SOUTH_INDIAN_CATALOG_ITEMS
  ]).filter((dish) => String(dish.diet || "").toLowerCase() === "veg");
}

function getCategoryPresetDishes(text = "", userDiet = "") {
  const q = String(text || "").toLowerCase().trim();
  if (/\bnon[\s-]*veg\b/.test(q)) {
    return { label: "Non-Veg Specials", dishes: getUniqueCategoryDishes(NONVEG_CATALOG_ITEMS) };
  }
  if (/\b(pure\s+)?veg(etarian)?\b/.test(q) && !/\b(chicken|mutton|fish|egg)\b/.test(q)) {
    return { label: "Vegetarian Specials", dishes: getStrictVegDishes() };
  }
  if (/\bpizzas?\b/i.test(q)) {
    return { label: "Pizza", dishes: getUniqueCategoryDishes(PIZZA_CATALOG_ITEMS) };
  }
  if (/\bburgers?\b/i.test(q)) {
    return { label: "Burgers", dishes: getUniqueCategoryDishes(BURGER_CATALOG_ITEMS) };
  }
  if (/\bpav\s*bhaji\b|\bpavbhaji\b|\bbhaji\b/i.test(q)) {
    return { label: "Pav Bhaji", dishes: getUniqueCategoryDishes(PAV_BHAJI_CATALOG_ITEMS) };
  }
  if (/\bkolhapur[ie]\b/i.test(q)) {
    if (/\bnon[\s-]*veg\b|\bchickens?\b|\bmutton\b/i.test(q)) {
      return {
        label: "Non-Veg Kolhapuri",
        dishes: getUniqueCategoryDishes(
          NONVEG_CATALOG_ITEMS.filter((dish) => dish.dishId === "D_KNONVEG_01")
        )
      };
    }
    if (/\bmisal\b/i.test(q)) {
      return { label: "Misal Specials", dishes: getUniqueCategoryDishes(MISAL_CATALOG_ITEMS) };
    }
    return {
      label: "Kolhapuri Specials",
      dishes: getUniqueCategoryDishes([
        ...MISAL_CATALOG_ITEMS.filter((dish) => ["D_KMISAL_01", "D_KSPEC_01"].includes(dish.dishId)),
        ...NONVEG_CATALOG_ITEMS.filter((dish) => dish.dishId === "D_KNONVEG_01")
      ])
    };
  }

  if (/\bsweets?\b|\bmithai\b|\bdesserts?\b|\bpuran\s*poli\b|\bpuranpoli\b|\bchiroti\b|\bhalwa\b|\bj[ai]lebi\b|\bkaju\b|\bmodak\b|\blad[ou]+\b|\bpedh[ae]\b|\brasgulla\b|\brusgulla\b|\bkh[ei]+r\b/i.test(q)) {
    return {
      label: "Sweets & Desserts",
      dishes: getUniqueCategoryDishes(SWEET_CATALOG_ITEMS)
    };
  }

  if (/\bstreet\b|\bchaat\b|\bfast\s*food\b|\b[wv]ada\s*pav\b|\bvadapav\b|\bpani\s*puri\b|\bpanipuri\b|\bmomo+s?\b|\bnoodle+s?\b|\bnoodels?\b|\bsandwich(?:es)?\b|\bchole\b/i.test(q)) {
    return { label: "Street Food", dishes: getUniqueCategoryDishes(STREET_FOOD_CATALOG_ITEMS) };
  }

  if (/\b(?:eggs?|anda)\s*(?:biryani|briyani)\b/i.test(q)) {
    return {
      label: "Egg Biryani",
      dishes: getUniqueCategoryDishes(EGG_BIRYANI_CATALOG_ITEMS)
    };
  }

  if (/\b(?:biryani|briyani|pulav|pulao)\b/i.test(q)) {
    const vegPulavIds = new Set(["D_VPULAV_01", "D_VPULAV_02", "D_VPULAV_03"]);
    const nonVegDietIds = new Set([
      ...vegPulavIds,
      "D_CBIRYANI_01", "D_CBIRYANI_02", "D_CBIRYANI_03",
      "D_MBIRYANI_01", "D_MBIRYANI_02", "D_EBIRYANI_01", "D_EBIRYANI_02"
    ]);
    const allowedIds = userDiet === "nonveg" ? nonVegDietIds : vegPulavIds;
    const dishes = BIRYANI_CATALOG_ITEMS.filter((dish) => allowedIds.has(dish.dishId));
    return { label: "Biryani & Rice", dishes: getUniqueCategoryDishes(dishes) };
  }

  if (/\b(?:biryani|briyani|pulao|rice)\b/i.test(q)) {
    return { label: "Biryani & Rice", dishes: [], loadFromMenu: true };
  }
  if (/\bpaneer\b|\bpaner\b|\bpanir\b/i.test(q)) {
    return { label: "Paneer Specials", dishes: getUniqueCategoryDishes(PANEER_CATALOG_ITEMS) };
  }
  if (/\brotis?\b|\bna+ns?\b|\bchapati\b/i.test(q)) {
    return { label: "Roti & Naan", dishes: getUniqueCategoryDishes(BREADS_CATALOG_ITEMS) };
  }
  if (/\bmisal\b|\bmispav\b|\bmislpav\b/i.test(q)) {
    return { label: "Misal Specials", dishes: getUniqueCategoryDishes(MISAL_CATALOG_ITEMS) };
  }
  if (/\bidli\b|\bmedu\b|\bmendu\b|\bvada\b/i.test(q)) {
    return { label: "South Indian Tiffin", dishes: getUniqueCategoryDishes(SOUTH_INDIAN_CATALOG_ITEMS) };
  }
  if (/\bnon[\s-]*veg\b|\bchickens?\b|\bmutton\b/i.test(q)) {
    return { label: "Non-Veg Specials", dishes: getUniqueCategoryDishes(NONVEG_CATALOG_ITEMS) };
  }
  return null;
}

function formatOrderDate(rawDate) {
  if (!rawDate) return "Today";
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return "Today";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getAssignedRider(orderId = "") {
  let hash = 0;
  const text = String(orderId || "ord");
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return DELIVERY_PARTNERS[hash % DELIVERY_PARTNERS.length];
}

function getFallbackOtp(orderId = "") {
  let hash = 0;
  const text = String(orderId || "ord");
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return String(1000 + (hash % 9000));
}

function cleanChatMarkdown(text = "") {
  return String(text || "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*\*\s+/gm, "- ");
}

function getInitials(name = "Dish") {
  return (
    String(name)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "TG"
  );
}

function getColorPair(name = "Dish") {
  let hash = 0;
  const s = String(name);
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return CARD_COLORS[hash % CARD_COLORS.length];
}

function formatSpiceLabel(level) {
  const value = String(level ?? "").trim();
  if (!value) return "Spicy";

  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)) {
    const numericLevel = Number(value);
    if (numericLevel <= 1) return "Mild";
    if (numericLevel <= 2) return "Medium";
    if (numericLevel <= 3) return "Spicy";
    return "Extra Spicy";
  }

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

const CATEGORY_IMAGE_POOLS = {
  rice: [
    "/imag/masala-rice.jpg",
    "/imag/Paneer-Tikka-Masala-with%20rice.jpg",
    "/imag/veg-pulav.jpg",
    "/imag/normal-veg-pulav.jpg",
    "/imag/masala-pulav.jpg",
    "/imag/chicken-biryani.jpg",
    "/imag/chicken-biryani-handi.jpg",
    "/imag/spicy-chiken-biryani.jpg",
    "/imag/mutton-biryani-handi.jpg",
    "/imag/regular-mutton-biryani.jpg",
    "/imag/spicy-mutton-biryani.jpg",
    "/imag/chicken-combo.avif",
    "/imag/kolhapure-non-veg.jpg",
    "/imag/chicken-ran.jpg",
    "/imag/kolhapure-Special.jpg",
    "/imag/eggs-biryani.jpg",
    "/imag/eggs-biryani-combo.jpg",
    "/imag/normal-eggs-biryani.jpg",
    "/imag/spicy-eggs-biryani.jpg"
  ],
  pizza: PIZZA_CATALOG_ITEMS.map((dish) => dish.photo),
  burger: BURGER_CATALOG_ITEMS.map((dish) => dish.photo),
  pavbhaji: PAV_BHAJI_CATALOG_ITEMS.map((dish) => dish.photo),
  sweet: SWEET_CATALOG_ITEMS.map((dish) => dish.photo),
  street: STREET_FOOD_CATALOG_ITEMS.map((dish) => dish.photo),
  paneer: PANEER_CATALOG_ITEMS.map((dish) => dish.photo),
  roti: [
    ...BREADS_CATALOG_ITEMS.map((dish) => dish.photo),
    "/imag/Garlic-Nan-2.jpg"
  ],
  misal: MISAL_CATALOG_ITEMS.map((dish) => dish.photo),
  south: [
    ...SOUTH_INDIAN_CATALOG_ITEMS.map((dish) => dish.photo),
    "/imag/mendu-vadamix.jpg"
  ],
  chicken: NONVEG_CATALOG_ITEMS.map((dish) => dish.photo),
  dal: ["/imag/dal-fry.jpg"],
  kolhapuri: ["/imag/kolhapure-Special.jpg"]
};

function normalizePhotoPath(photo) {
  try {
    return decodeURIComponent(String(photo || "")).toLowerCase();
  } catch {
    return String(photo || "").toLowerCase();
  }
}

function pickLocalDishPhoto(name = "", explicitPhoto = "", usedPhotos = null) {
  const text = String(name).toLowerCase();
  const compactText = text.replace(/[^a-z0-9]+/g, "");
  const category = getFoodCategory(text);
  const normalizedExplicit = normalizePhotoPath(explicitPhoto);
  const allExplicitCategoryPool = Object.values(CATEGORY_IMAGE_POOLS).find((imagePool) =>
    imagePool.some((photo) => normalizePhotoPath(photo) === normalizedExplicit)
  );
  const categoryPool = CATEGORY_IMAGE_POOLS[category];
  const explicitCategoryPool = category === "pizza" || category === "burger"
    ? categoryPool?.some((photo) => normalizePhotoPath(photo) === normalizedExplicit)
      ? categoryPool
      : null
    : allExplicitCategoryPool;
  const exactPhoto = explicitCategoryPool?.find(
    (photo) => normalizePhotoPath(photo) === normalizedExplicit
  );
  const isEggBiryani = isEggBiryaniText(text);
  let exactDishPhoto = "";
  if (isPavBhajiText(text)) {
    if (hasWholeTerm(text, "butter")) {
      exactDishPhoto = "/imag/pavbhajicombo.jpg";
    } else if (hasWholeTerm(text, "peanut")) {
      exactDishPhoto = "/imag/penutpavbhaji.jpg";
    } else if (hasWholeTerm(text, "spicy")) {
      exactDishPhoto = "/imag/spicypavbhaji.jpg";
    } else {
      exactDishPhoto = "/imag/pavbhaji.jpg";
    }
  } else if (hasWholeTerm(text, "rasmalai")) {
    exactDishPhoto = "/imag/rus-guulla.webp";
  } else if (hasWholeTerm(text, "gulab jamun")) {
    exactDishPhoto = "/imag/motichur-ladu.jpg";
  } else if (hasWholeTerm(text, "fruit custard")) {
    exactDishPhoto = "/imag/ice-cream-combo.jpg";
  } else if (hasWholeTerm(text, "custard")) {
    exactDishPhoto = "/imag/halwa-special.jpg";
  } else if (hasWholeTerm(text, "sweet")) {
    exactDishPhoto = "/imag/puranpoli.jpg";
  } else if (hasAnyWholeTerm(text, ["momo", "momos", "momoose"])) {
    exactDishPhoto = "/imag/momoos.jpg";
  } else if (hasAnyWholeTerm(text, ["noodle", "noodles", "noodel", "noodels"])) {
    exactDishPhoto = "/imag/noodels.jpg";
  } else if (hasAnyWholeTerm(text, ["pani puri", "pani-puri", "panipuri"])) {
    exactDishPhoto = "/imag/pani-puri.jpg";
  } else if (hasWholeTerm(text, "sandwich")) {
    exactDishPhoto = "/imag/sandwich.jpg";
  } else if (hasAnyWholeTerm(text, ["special vada pav", "special vada-pav", "special vadapav"])) {
    exactDishPhoto = "/imag/special-vadapav.jpg";
  } else if (hasAnyWholeTerm(text, ["wada pav", "wada-pav", "vadapav", "vada pav", "vada-pav"])) {
    exactDishPhoto = "/imag/wada-pav.jpg";
  } else if (hasAnyWholeTerm(text, ["chole bhature", "chole-bhature", "cholebhature"])) {
    exactDishPhoto = "/imag/chole-bhature.jpg";
  } else if (hasWholeTerm(text, "chole")) {
    exactDishPhoto = "/imag/chole.jpg";
  } else if (hasAnyWholeTerm(text, ["normal veg pulav", "normal veg pulao"])) {
    exactDishPhoto = "/imag/normal-veg-pulav.jpg";
  } else if (hasAnyWholeTerm(text, ["masala veg pulav", "masala veg pulao"])) {
    exactDishPhoto = "/imag/Paneer-Tikka-Masala-with%20rice.jpg";
  } else if (hasAnyWholeTerm(text, ["veg pulav", "veg pulao"])) {
    exactDishPhoto = "/imag/veg-pulav.jpg";
  } else if (isEggBiryani && compactText.includes("normal")) {
    exactDishPhoto = "/imag/normal-eggs-biryani.jpg";
  } else if (isEggBiryani && compactText.includes("spicy")) {
    exactDishPhoto = "/imag/spicy-eggs-biryani.jpg";
  } else if (isEggBiryani && compactText.includes("combo")) {
    exactDishPhoto = "/imag/eggs-biryani-combo.jpg";
  } else if (isEggBiryani) {
    exactDishPhoto = "/imag/eggs-biryani.jpg";
  } else if (hasAnyWholeTerm(text, ["spicy chicken biryani", "spicy chiken biryani"])) {
    exactDishPhoto = "/imag/spicy-chiken-biryani.jpg";
  } else if (hasWholeTerm(text, "chicken biryani handi")) {
    exactDishPhoto = "/imag/chicken-biryani-handi.jpg";
  } else if (hasAnyWholeTerm(text, ["chicken biryani", "chicken-briyani"])) {
    exactDishPhoto = "/imag/chicken-biryani.jpg";
  } else if (hasAnyWholeTerm(text, ["mutton biryani handi", "mutton-biryani-handi"])) {
    exactDishPhoto = "/imag/mutton-biryani-handi.jpg";
  } else if (hasAnyWholeTerm(text, ["regular mutton biryani", "regular-mutton-biryani"])) {
    exactDishPhoto = "/imag/regular-mutton-biryani.jpg";
  } else if (
    hasAnyWholeTerm(text, ["mutton biryani", "mutton-biryani", "mutton briyani", "mutton-briyani"]) &&
    hasWholeTerm(text, "special")
  ) {
    exactDishPhoto = "/imag/chicken-ran.jpg";
  } else if (hasAnyWholeTerm(text, ["mutton biryani", "mutton-biryani", "mutton briyani", "mutton-briyani"])) {
    exactDishPhoto = "/imag/kolhapure-non-veg.jpg";
  } else if (hasAnyWholeTerm(text, ["hyderabadi chicken biryani", "hyderabadi chicken briyani"])) {
    exactDishPhoto = "/imag/chicken-combo.avif";
  } else if (hasAnyWholeTerm(text, ["paneer biryani", "paneer briyani"])) {
    exactDishPhoto = "/imag/Paneer-Tikka-Masala-with%20rice.jpg";
  } else if (
    hasAnyWholeTerm(text, ["veg dum biryani", "veg dum briyani"]) &&
    hasWholeTerm(text, "regular")
  ) {
    exactDishPhoto = "/imag/kolhapure-Special.jpg";
  } else if (hasAnyWholeTerm(text, ["veg dum biryani", "veg dum briyani"])) {
    exactDishPhoto = "/imag/masala-rice.jpg";
  }

  const pool = exactDishPhoto
    ? category === "rice" || category === "sweet"
      ? CATEGORY_IMAGE_POOLS[category]
      : [exactDishPhoto]
    : explicitCategoryPool || CATEGORY_IMAGE_POOLS[category] ||
    (text.includes("dal") ? CATEGORY_IMAGE_POOLS.dal :
      text.includes("kolhapur") ? CATEGORY_IMAGE_POOLS.kolhapuri : []);
  if (!pool.length) return "";

  const preferredPhoto = exactDishPhoto || exactPhoto;
  const orderedPool = preferredPhoto
    ? [preferredPhoto, ...pool.filter((photo) => photo !== preferredPhoto)]
    : pool;
  const used = usedPhotos instanceof Set ? usedPhotos : null;
  const selected = orderedPool.find((photo) => !used?.has(normalizePhotoPath(photo))) || orderedPool[0];
  used?.add(normalizePhotoPath(selected));
  return selected;
}

function DishPhoto({ name, photo, resolvedPhoto, usedPhotos, style }) {
  const src = resolvedPhoto || pickLocalDishPhoto(name, photo, usedPhotos);
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setFailed(!src);
  }, [src]);

  if (!src || failed) {
    const [c1, c2] = getColorPair(name);
    const compact = Number(style?.height) <= 64;
    return (
      <div
        aria-label={name}
        style={{
          ...style,
          background: `linear-gradient(135deg, ${c1}, ${c2})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#ffffff",
          fontWeight: 700,
          padding: 6,
          textAlign: "center",
          userSelect: "none"
        }}
      >
        <div
          style={{
            width: compact ? 30 : 42,
            height: compact ? 30 : 42,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.94)",
            color: c1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: compact ? 12 : 15
          }}
        >
          {getInitials(name)}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      style={{ ...style, objectFit: "cover", background: "#eef1f7", display: "block" }}
      onError={() => setFailed(true)}
    />
  );
}

function LiveRouteMap({ stepIndex, distanceLabel, cityName }) {
  const clamped = Math.min(Math.max(0, stepIndex), SVG_ROUTE_COORDS.length - 1);
  const riderPos = SVG_ROUTE_COORDS[clamped];
  const traveledPoints = SVG_ROUTE_COORDS.slice(0, clamped + 1)
    .map((p) => `${p.x},${p.y}`)
    .join(" ");
  const fullPoints = SVG_ROUTE_COORDS.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div
      className="live-route-map"
      style={{
        width: "100%",
        height: 155,
        background: "#eef3f8",
        position: "relative",
        borderBottom: "1px solid #e4e7ef"
      }}
    >
      <svg
        viewBox="0 0 700 155"
        preserveAspectRatio="xMidYMid meet"
        style={{ width: "100%", height: "100%", display: "block" }}
        role="img"
        aria-label={`Live delivery route map in ${cityName}`}
      >
        <rect width="700" height="155" fill="#edf2f7" />
        <rect x="30" y="18" width="110" height="44" rx="6" fill="#e2e9f1" />
        <rect x="175" y="14" width="135" height="38" rx="6" fill="#d9eedd" />
        <rect x="355" y="96" width="150" height="42" rx="6" fill="#e2e9f1" />
        <rect x="545" y="88" width="120" height="48" rx="6" fill="#d9eedd" />
        <rect x="44" y="118" width="160" height="24" rx="5" fill="#e2e9f1" />

        <path d="M0 64 L700 22" stroke="#ffffff" strokeWidth="10" fill="none" />
        <path d="M0 126 L700 42" stroke="#ffffff" strokeWidth="14" fill="none" />
        <path d="M155 0 L195 155" stroke="#ffffff" strokeWidth="9" fill="none" />
        <path d="M390 0 L355 155" stroke="#ffffff" strokeWidth="9" fill="none" />
        <path d="M540 0 L515 155" stroke="#ffffff" strokeWidth="8" fill="none" />

        <text
          x="200"
          y="38"
          fontSize="10"
          fontWeight="600"
          fill="#4f6f58"
          fontFamily="Arial, sans-serif"
        >
          Sector 14 Park
        </text>
        <text
          x="562"
          y="116"
          fontSize="10"
          fontWeight="600"
          fill="#4f6f58"
          fontFamily="Arial, sans-serif"
        >
          {cityName || "Navi Mumbai"}
        </text>

        <polyline
          points={fullPoints}
          fill="none"
          stroke="#98a2b3"
          strokeWidth="4"
          strokeDasharray="7 6"
          strokeLinecap="round"
        />
        <polyline
          points={traveledPoints}
          fill="none"
          stroke="#d92d20"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        <g transform="translate(96, 112)">
          <circle r="7" fill="#182032" stroke="#ffffff" strokeWidth="2.5" />
          <rect x="-38" y="10" width="76" height="19" rx="9" fill="#182032" />
          <text
            x="0"
            y="23"
            fontSize="10"
            fontWeight="700"
            fill="#ffffff"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
          >
            Restaurant
          </text>
        </g>

        <g transform="translate(612, 46)">
          <circle r="7" fill="#157347" stroke="#ffffff" strokeWidth="2.5" />
          <rect x="-24" y="10" width="48" height="19" rx="9" fill="#157347" />
          <text
            x="0"
            y="23"
            fontSize="10"
            fontWeight="700"
            fill="#ffffff"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
          >
            You
          </text>
        </g>

        <g transform={`translate(${riderPos.x}, ${riderPos.y})`}>
          <rect x="-40" y="-42" width="80" height="18" rx="9" fill="#182032" />
          <text
            x="0"
            y="-30"
            fontSize="9.5"
            fontWeight="700"
            fill="#ffffff"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
          >
            {distanceLabel}
          </text>
          <circle r="17" fill="#d92d20" stroke="#ffffff" strokeWidth="3" />
          <circle cx="-5.5" cy="4.5" r="3.2" fill="none" stroke="#ffffff" strokeWidth="2" />
          <circle cx="5.5" cy="4.5" r="3.2" fill="none" stroke="#ffffff" strokeWidth="2" />
          <path
            d="M-5.5 4.5 L-1 -2 L3.5 -2 L5.5 4.5 M-1 -2 L-3 -5.5 M2.5 -2 L4 -5.5 L6.5 -5.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}

function LiveOrderTracker({
  liveOrder,
  cityName,
  customerPhone,
  onVerifyOtp,
  onResendOtpSms,
  onSendSupportMessage
}) {
  const trackerRef = useRef(null);
  const [expanded, setExpanded] = useState(true);
  const [otpInput, setOtpInput] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendMsg, setResendMsg] = useState("");

  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState("Marked delivered, not received at door");
  const [disputeResolution, setDisputeResolution] = useState("Instant Redelivery");
  const [disputeTicket, setDisputeTicket] = useState(null);

  const rider = getAssignedRider(liveOrder.orderId);
  const displayOtp = String(liveOrder.deliveryOtp || getFallbackOtp(liveOrder.orderId)).slice(0, 4);
  const otpDigits = displayOtp.padEnd(4, "0").split("");

  const stepIndex = Math.max(
    0,
    ORDER_STEPS.findIndex((s) => s.key === liveOrder.status)
  );
  const progressPct = Math.round((stepIndex / (ORDER_STEPS.length - 1)) * 100);
  const distanceLabel = STEP_DISTANCE_LABELS[Math.min(stepIndex, STEP_DISTANCE_LABELS.length - 1)];

  const baseEta = Number(liveOrder.etaMinutes) || 25;
  const dynamicEtaText =
    liveOrder.status === "DELIVERED"
      ? "Delivered"
      : liveOrder.status === "OUT_FOR_DELIVERY"
      ? "Arriving \u00B7 5 mins"
      : `${Math.max(6, Math.round(baseEta * (1 - stepIndex * 0.22)))} mins`;

  const statusHeadline =
    liveOrder.status === "PLACED"
      ? "Order sent to restaurant"
      : liveOrder.status === "ACCEPTED"
      ? "Restaurant accepted your order"
      : liveOrder.status === "PREPARING"
      ? "Chef is preparing your meal"
      : liveOrder.status === "OUT_FOR_DELIVERY"
      ? "Order ready & out for delivery - share OTP"
      : liveOrder.status === "DELIVERED"
      ? "OTP verified - Order delivered safely"
      : `Order status: ${liveOrder.status}`;

  useEffect(() => {
    setExpanded(true);
    setOtpInput("");
    setOtpFeedback("");
    setOtpError("");
    setResendMsg("");
    setDisputeOpen(false);
    setDisputeTicket(null);
  }, [liveOrder.orderId]);

  async function handleOtpSubmit(e) {
    e.preventDefault();
    const cleaned = otpInput.replace(/\D/g, "").slice(0, 4);
    if (cleaned.length !== 4) {
      setOtpError("Enter the 4-digit delivery OTP.");
      return;
    }
    setOtpBusy(true);
    setOtpError("");
    setOtpFeedback("");
    try {
      await onVerifyOtp(liveOrder.orderId, cleaned);
      setOtpFeedback("OTP verified. Order marked Delivered.");
      setOtpInput("");
    } catch (err) {
      setOtpError(err.message);
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleResendClick() {
    setResendMsg("Sending SMS...");
    try {
      const info = await onResendOtpSms(liveOrder.orderId);
      setResendMsg(
        info?.mode === "sent"
          ? `SMS sent to ${info.to} with OTP ${displayOtp}`
          : info?.reason || `SMS queued for ${info?.to || customerPhone}`
      );
    } catch (err) {
      setResendMsg(err.message);
    }
  }

  function handleSubmitDispute(e) {
    e.preventDefault();
    const ticketId = `TKT-${String(liveOrder.orderId || "ORD").slice(-4).toUpperCase()}-91`;
    setDisputeTicket({
      ticketId,
      reason: disputeReason,
      resolution: disputeResolution
    });
    setDisputeOpen(false);
    if (onSendSupportMessage) {
      onSendSupportMessage(
        `Order ${liveOrder.orderId} is marked DELIVERED but I did not receive it. Reason: ${disputeReason}. Requested: ${disputeResolution}. Ticket: ${ticketId}.`,
        { source: "dispute-form" }
      );
    }
  }

  const smsAlert = liveOrder.smsAlert;
  const smsIsSent = smsAlert?.mode === "sent";

  return (
    <div
      ref={trackerRef}
      style={{
        margin: "8px 16px 10px",
        border: "1px solid #f3c4c0",
        background: "#fff",
        borderRadius: 14,
        height: "auto",
        overflow: "visible",
        boxShadow: "0 8px 20px rgba(24, 32, 50, 0.08)",
        flexShrink: 0
      }}
    >
      <div
        style={{
          background: "linear-gradient(135deg, #c92519 0%, #e03a2d 100%)",
          color: "#fff",
          padding: "9px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
          borderTopLeftRadius: 14,
          borderTopRightRadius: 14
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>{statusHeadline}</div>
          <div style={{ fontSize: 11, opacity: 0.92 }}>
            Order {liveOrder.orderId} {"\u00B7"} {liveOrder.restaurantName || "Twiggy Kitchen"} ({cityName})
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              background: "#fff",
              color: "#d92d20",
              fontWeight: 800,
              fontSize: 11,
              padding: "4px 10px",
              borderRadius: 999
            }}
          >
            {dynamicEtaText}
          </span>
          <button
            type="button"
            onClick={() => {
              const nextExpanded = !expanded;
              setExpanded(nextExpanded);
              if (nextExpanded) {
                requestAnimationFrame(() => {
                  window.setTimeout(() => {
                    trackerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  }, 60);
                });
              }
            }}
            style={{
              background: "rgba(255,255,255,0.2)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.45)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            {expanded ? "Hide Map" : "Show Map"}
          </button>
        </div>
      </div>

      {(smsAlert || liveOrder.status === "OUT_FOR_DELIVERY") && (
        <div
          style={{
            padding: "7px 14px",
            background: smsIsSent ? "#e9f9ef" : "#fff8eb",
            borderBottom: `1px solid ${smsIsSent ? "#b7e4c7" : "#f5dfc0"}`,
            color: smsIsSent ? "#157347" : "#9a5b00",
            fontSize: 12,
            fontWeight: 700,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap"
          }}
        >
          <span>
            {smsIsSent
              ? `SMS sent to ${smsAlert.to}: Order ready & out for delivery - OTP ${displayOtp}`
              : `${smsAlert?.to || customerPhone || "Phone"}: Ready & Out for Delivery - OTP ${displayOtp}${
                  smsAlert?.reason ? ` (${smsAlert.reason})` : ""
                }`}
          </span>
          <button
            type="button"
            onClick={handleResendClick}
            style={{
              background: "#fff",
              color: "#182032",
              border: "1px solid #d0d5dd",
              borderRadius: 6,
              padding: "3px 8px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            Send OTP SMS
          </button>
        </div>
      )}

      {resendMsg && (
        <div
          style={{
            padding: "5px 14px",
            background: "#f8fafc",
            borderBottom: "1px solid #eef1f7",
            fontSize: 11,
            color: "#344054"
          }}
        >
          {resendMsg}
        </div>
      )}

      {expanded && (
        <div
          className="live-order-expanded-body"
          style={{ height: "auto", overflow: "visible" }}
        >
          <LiveRouteMap
            stepIndex={stepIndex}
            distanceLabel={distanceLabel}
            cityName={cityName}
          />

          <div
            style={{
              padding: "8px 14px",
              borderBottom: "1px solid #eef1f7",
              background: "#fafbfe",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  background: "#182032",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 12
                }}
              >
                {getInitials(rider.name)}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#182032" }}>
                  {rider.name} - {rider.rating} -
                  <span style={{ color: "#d92d20", fontWeight: 700 }}>{distanceLabel}</span>
                </div>
                <div style={{ fontSize: 11, color: "#5d677e" }}>
                  Bike: {rider.vehicle} - {rider.phone}
                </div>
              </div>
            </div>

            <a
              href={`tel:${rider.tel}`}
              style={{
                background: "#157347",
                color: "#fff",
                textDecoration: "none",
                fontSize: 12,
                fontWeight: 700,
                padding: "6px 11px",
                borderRadius: 8
              }}
            >
              Call Rider
            </a>
          </div>

          {liveOrder.status !== "DELIVERED" && liveOrder.status !== "CANCELLED" && (
            <div
              style={{
                padding: "8px 14px",
                background: "#fff8eb",
                borderBottom: "1px solid #f5dfc0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap"
              }}
            >
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, color: "#9a5b00", letterSpacing: 0.5 }}>
                  DELIVERY HANDOVER OTP
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  {otpDigits.map((digit, dIdx) => (
                    <span
                      key={dIdx}
                      style={{
                        width: 28,
                        height: 32,
                        borderRadius: 7,
                        background: "#fff",
                        border: "1px solid #ecc98f",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#182032"
                      }}
                    >
                      {digit}
                    </span>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleOtpSubmit}
                style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}
              >
                <input
                  className="delivery-otp-input"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="Enter OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  style={{
                    width: 124,
                    padding: "7px 9px",
                    borderRadius: 8,
                    border: "1px solid #d0d5dd",
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: 2,
                    textAlign: "center",
                    background: "#fff"
                  }}
                />
                <button
                  type="submit"
                  disabled={otpBusy}
                  style={{
                    background: "#157347",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 12px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: otpBusy ? "wait" : "pointer"
                  }}
                >
                  {otpBusy ? "Verifying..." : "Verify & Receive"}
                </button>
              </form>

              {otpError && (
                <div style={{ width: "100%", fontSize: 11, color: "#b42318", fontWeight: 600 }}>
                  {otpError}
                </div>
              )}
            </div>
          )}

          {otpFeedback && (
            <div
              style={{
                padding: "7px 14px",
                background: "#e9f9ef",
                color: "#157347",
                fontSize: 12,
                fontWeight: 700
              }}
            >
              {otpFeedback}
            </div>
          )}

          <div style={{ padding: "8px 14px 10px" }}>
            <div
              style={{
                position: "relative",
                height: 6,
                background: "#eceff5",
                borderRadius: 999,
                margin: "8px 0 9px"
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${progressPct}%`,
                  background: "#d92d20",
                  borderRadius: 999,
                  transition: "width 0.45s ease"
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: `${progressPct}%`,
                  transform: "translate(-50%, -50%)",
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: "#d92d20",
                  border: "2px solid #fff",
                  boxShadow: "0 2px 8px rgba(217,45,32,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "left 0.45s ease"
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="5.5" cy="17.5" r="3.5" />
                  <circle cx="18.5" cy="17.5" r="3.5" />
                  <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h2" />
                </svg>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 4,
                flexWrap: "wrap",
                fontSize: 11
              }}
            >
              {ORDER_STEPS.map((step, idx) => {
                const done = idx <= stepIndex;
                return (
                  <span
                    key={step.key}
                    style={{
                      fontWeight: done ? 700 : 500,
                      color: done ? "#d92d20" : "#667085"
                    }}
                  >
                    {step.label}
                  </span>
                );
              })}
            </div>

            {liveOrder.status === "DELIVERED" && !disputeTicket && (
              <div
                className="order-not-received-row"
                style={{
                  marginTop: 8,
                  paddingTop: 8,
                  borderTop: "1px dashed #e4e7ef",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  flexWrap: "wrap"
                }}
              >
                <span style={{ fontSize: 12, color: "#5d677e" }}>
                  Didn&apos;t receive the parcel even though it says Delivered?
                </span>
                <button
                  type="button"
                  onClick={() => setDisputeOpen((v) => !v)}
                  style={{
                    background: "#fff1f0",
                    color: "#b42318",
                    border: "1px solid #f5c2be",
                    borderRadius: 8,
                    padding: "5px 10px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  Order Not Received
                </button>
              </div>
            )}

            {disputeOpen && (
              <form
                className="dispute-form"
                onSubmit={handleSubmitDispute}
                style={{
                  marginTop: 8,
                  padding: 10,
                  borderRadius: 10,
                  background: "#fff8f7",
                  border: "1px solid #f5c2be",
                  display: "grid",
                  gap: 8,
                  fontSize: 12
                }}
              >
                <select
                  className="dispute-form-control"
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  style={{ padding: 6, borderRadius: 6, border: "1px solid #d0d5dd" }}
                >
                  <option>Marked delivered, not received at door</option>
                  <option>Left at wrong flat or security gate</option>
                  <option>Rider unreachable on phone</option>
                </select>
                <select
                  className="dispute-form-control"
                  value={disputeResolution}
                  onChange={(e) => setDisputeResolution(e.target.value)}
                  style={{ padding: 6, borderRadius: 6, border: "1px solid #d0d5dd" }}
                >
                  <option>Instant Redelivery</option>
                  <option>Full Refund to Original Payment</option>
                </select>
                <button
                  className="dispute-form-control"
                  type="submit"
                  style={{
                    background: "#b42318",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "7px 10px",
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  Raise Non-Delivery Claim
                </button>
              </form>
            )}

            {disputeTicket && (
              <div
                style={{
                  marginTop: 8,
                  padding: "7px 10px",
                  borderRadius: 8,
                  background: "#fff6e5",
                  color: "#9a5b00",
                  fontSize: 12,
                  fontWeight: 600
                }}
              >
                Claim {disputeTicket.ticketId} logged ({disputeTicket.resolution}) - GPS drop-off
                verified &amp; escalated to support.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function appendEggBiryaniToMenuTrace(trace) {
  if (trace?.tool !== "get_menu" || !trace.result) return trace;
  if (Array.isArray(trace.result)) {
    return {
      ...trace,
      result: getUniqueCategoryDishes([
        ...trace.result,
        ...EGG_BIRYANI_CATALOG_ITEMS
      ])
    };
  }

  const listKey = ["dishes", "items", "menu"].find((key) =>
    Array.isArray(trace.result?.[key])
  ) || "dishes";
  return {
    ...trace,
    result: {
      ...trace.result,
      [listKey]: getUniqueCategoryDishes([
        ...(trace.result[listKey] || []),
        ...EGG_BIRYANI_CATALOG_ITEMS
      ])
    }
  };
}

async function fetchRiceCategoryDishes(token, city) {
  const headers = { Authorization: `Bearer ${token}` };
  const restaurantsResponse = await fetch(
    `/api/restaurants?city=${encodeURIComponent(String(city || ""))}`,
    { headers }
  );
  if (!restaurantsResponse.ok) throw new Error(`Restaurant lookup failed (${restaurantsResponse.status})`);
  const restaurantData = await restaurantsResponse.json();
  const restaurants = Array.isArray(restaurantData.restaurants) ? restaurantData.restaurants : [];
  const menuResults = await Promise.all(
    restaurants.map(async (restaurant) => {
      try {
        const response = await fetch(
          `/api/restaurants/${encodeURIComponent(restaurant.restaurantId)}/menu`,
          { headers }
        );
        if (!response.ok) return [];
        const result = await response.json();
        return Array.isArray(result.dishes) ? result.dishes : [];
      } catch {
        return [];
      }
    })
  );
  const menuMatches = menuResults.flat().filter((dish) =>
    /\b(?:biryani|briyani|pulao|rice)\b/i.test(`${dish.name || ""} ${dish.category || ""}`)
  );
  const dishes = getUniqueCategoryDishes([
    ...menuMatches,
    ...EGG_BIRYANI_CATALOG_ITEMS
  ]);
  const ricePhotoSet = new Set(CATEGORY_IMAGE_POOLS.rice.map(normalizePhotoPath));
  const usedPhotos = new Set();
  return dishes.map((dish) => {
    const explicitPhoto = ricePhotoSet.has(normalizePhotoPath(dish.photo)) ? dish.photo : "";
    const photo = pickLocalDishPhoto(dish.name, explicitPhoto, usedPhotos);
    return { ...dish, photo };
  });
}

function extractDishesFromTraces(traces = [], usedPhotos = new Set(), query = "") {
  const seenIds = new Set();
  const seenNames = new Set();
  const dishes = [];
  for (const trace of traces) {
    if (trace.tool !== "get_menu") continue;
    const rawList =
      (Array.isArray(trace.result?.dishes) && trace.result.dishes) ||
      (Array.isArray(trace.result?.items) && trace.result.items) ||
      (Array.isArray(trace.result?.menu) && trace.result.menu) ||
      (Array.isArray(trace.result) && trace.result) ||
      [];
    for (const dish of rawList) {
      if (isVegQuery(query) && (
        String(dish?.diet || "").toLowerCase() !== "veg" ||
        /\b(fish|surmai|pomfret|bangda|prawns?|shrimp|crab|seafood|chicken|mutton|lamb|keema|egg|eggs|anda|non[\s-]*veg)\b/i.test(String(dish?.name || ""))
      )) continue;
      const id = dish?.dishId || dish?.id || "";
      const normalizedId = String(id).trim().toLowerCase();
      const normalizedName = String(dish?.name || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
      const baseName = normalizedName.replace(/\s+\((?:regular|special|large|combo)\)$/, "").trim();
      if ((!normalizedId && !normalizedName) ||
          (normalizedId && seenIds.has(normalizedId)) ||
          (baseName && seenNames.has(baseName))) {
        continue;
      }
      if (normalizedId) seenIds.add(normalizedId);
      if (baseName) seenNames.add(baseName);
      const resolvedId = id || dish.name;
      const resolvedPhoto = pickLocalDishPhoto(dish?.name, dish?.photo, usedPhotos);
      dishes.push({
        ...dish,
        dishId: dish.dishId || dish.id || resolvedId,
        resolvedPhoto
      });
    }
  }
  return dishes;
}

function parseSseChunk(rawChunk) {
  const blocks = rawChunk.split("\n\n");
  const remainder = blocks.pop() || "";
  const events = [];

  for (const block of blocks) {
    let eventName = "message";
    const dataLines = [];
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length > 0) {
      try {
        events.push({ event: eventName, data: JSON.parse(dataLines.join("\n")) });
      } catch {
        events.push({ event: eventName, data: { text: dataLines.join("\n") } });
      }
    }
  }

  return { events, remainder };
}

async function detectRealLocation() {
  if (!navigator.geolocation) {
    throw new Error("Location access is not supported in this browser. Please enter it manually.");
  }

  const coords = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      (err) => {
        if (err.code === 1) {
          reject(new Error("Location permission denied. You can type your city and address manually."));
        } else {
          reject(new Error("Could not detect GPS location. Please type it manually."));
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  const { latitude, longitude } = coords;
  const fallbackAddress = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

  try {
    const geoHost = ["nominatim", "openstreetmap", "org"].join(".");
    const reverseUrl = new URL(`https://${geoHost}/reverse`);
    reverseUrl.searchParams.set("format", "jsonv2");
    reverseUrl.searchParams.set("lat", String(latitude));
    reverseUrl.searchParams.set("lon", String(longitude));

    const resp = await fetch(reverseUrl.toString());
    if (!resp.ok) {
      return { city: "Navi Mumbai", address: fallbackAddress };
    }
    const geo = await resp.json();
    const addr = geo.address || {};
    const detectedCity =
      addr.city || addr.town || addr.suburb || addr.county || addr.state_district || "Navi Mumbai";
    const detectedAddress = geo.display_name
      ? geo.display_name.split(",").slice(0, 4).join(", ")
      : fallbackAddress;
    return { city: detectedCity, address: detectedAddress };
  } catch {
    return { city: "Navi Mumbai", address: fallbackAddress };
  }
}

function GenieLampIcon() {
  return (
    <svg className="tg-lamp-icon" width="24" height="18" viewBox="0 0 32 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 13.5C3 13.5 2 12 2.4 10.4C2.8 8.9 4.4 8.2 6.1 9L7.4 9.7C8.6 8.3 10.9 7.5 13.8 7.5H16.4C19.8 7.5 22.8 5.9 26.8 4.4C27.5 4.1 28.1 4.8 27.6 5.4C25.5 8 24.4 10.3 23.8 12.1C22.9 14.8 20.1 16.5 16.2 16.5H12.2C9.2 16.5 7 15.2 6.4 13.4L5 13.5Z" fill="#e65125" />
      <path d="M12.2 16.5H16.6L17.8 19.2H11L12.2 16.5Z" fill="#d63d1f" />
      <rect x="9.5" y="19" width="9.8" height="1.8" rx="0.9" fill="#d63d1f" />
      <path d="M27.8 3.6C29.1 2.7 29.2 1.4 28.1 0.8" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ThemeToggle({ theme, onClick }) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      className="tg-theme-toggle"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={onClick}
    >
      {dark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
          <circle cx="12" cy="12" r="3.6" fill="currentColor" />
          <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2.5 12h2m15 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
          <path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.7 8.7 0 1 0 20.2 15.2Z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}

const AUTH_SPOTLIGHT_DISHES = [
  { id: "kolhapuri", name: "Kolhapuri", caption: "Kolhapuri Special - Spicy & Rich", image: "/imag/kolhapure-Special.jpg" },
  { id: "chicken", name: "Chicken", caption: "Chicken Masala - Fresh & Smoky", image: "/imag/chicken-combo.avif" },
  { id: "sweets", name: "Sweets", caption: "Classic Sweets - Warm & Festive", image: "/imag/jilebi.jpg" }
];

function AuthSpotlight({ activeIndex, onSelect, onPause }) {
  const activeDish = AUTH_SPOTLIGHT_DISHES[activeIndex];
  const previews = AUTH_SPOTLIGHT_DISHES.filter((_, index) => index !== activeIndex);
  return (
    <div className="auth-spotlight" onMouseEnter={() => onPause(true)} onMouseLeave={() => onPause(false)} onFocus={() => onPause(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onPause(false); }}>
      <div className="tg-spotlight-stage">
        {previews.map((dish) => {
          const index = AUTH_SPOTLIGHT_DISHES.indexOf(dish);
          return <button key={dish.id} type="button" className={`tg-spotlight-thumb ${index === 0 ? "tg-spotlight-thumb-left" : "tg-spotlight-thumb-right"}`} onClick={() => onSelect(index)} aria-label={`Show ${dish.name}`}><img src={dish.image} alt="" /></button>;
        })}
        <div className="tg-spotlight-float"><img key={activeDish.id} className="tg-spotlight-img" src={activeDish.image} alt={activeDish.name} /></div>
      </div>
      <strong className="auth-spotlight-caption">{activeDish.caption}</strong>
      <div className="auth-spotlight-dots" aria-label="Dish spotlight">
        {AUTH_SPOTLIGHT_DISHES.map((dish, index) => <button type="button" key={dish.id} className={index === activeIndex ? "active" : ""} onClick={() => onSelect(index)} aria-label={dish.name}>{dish.name}</button>)}
      </div>
      <div className="auth-trust-strip">4.9/5 Rating - 8 MCP Tools - Real-Time MongoDB Cart</div>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("twiggy_token") || "");
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("tg_theme") === "dark" ? "dark" : "light");
  const [authMode, setAuthMode] = useState("signup");
  const [authView, setAuthView] = useState(null);
  const [pendingCartDish, setPendingCartDish] = useState(null);
  const [isDesktopViewport, setIsDesktopViewport] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 769px)").matches
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [menuSlideIndex, setMenuSlideIndex] = useState(0);
  const menuCarouselViewportRef = useRef(null);
  const [menuSlideDistance, setMenuSlideDistance] = useState(0);
  const [isMenuPaused, setIsMenuPaused] = useState(false);
  const [showAllMobileMenu, setShowAllMobileMenu] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [showAuthPassword, setShowAuthPassword] = useState(false);

  useEffect(() => {
    if (!user && (authView === "login" || authView === "signup") && !prefersReducedMotion && !spotlightPaused) {
      const timer = window.setInterval(() => setSpotlightIndex((index) => (index + 1) % AUTH_SPOTLIGHT_DISHES.length), 2500);
      return () => window.clearInterval(timer);
    }
    return undefined;
  }, [authView, user, prefersReducedMotion, spotlightPaused]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("tg_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");
  const [authError, setAuthError] = useState("");
  const [authForm, setAuthForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    city: "",
    address: "",
    diet: "veg",
    allergens: "",
    budget: ""
  });

  const [cityInput, setCityInput] = useState("Navi Mumbai");
  const [addressInput, setAddressInput] = useState("Kopar Khairane, Navi Mumbai");
  const [customerPhone, setCustomerPhone] = useState(
    () => toTenDigitMobile(localStorage.getItem("twiggy_customer_phone"))
  );
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState("");
  const [mobileTab, setMobileTab] = useState("chat");
  const [cartPanelTab, setCartPanelTab] = useState("cart");
  const [addingDishId, setAddingDishId] = useState("");
  const [cartNotice, setCartNotice] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState("");

  const [orderHistory, setOrderHistory] = useState([]);
  const [confirmDeleteHistory, setConfirmDeleteHistory] = useState(false);
  const [historyNotice, setHistoryNotice] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I am Genie. Say or type paneer, misal, non-veg, roti, or pick a hotel above.",
      traces: []
    }
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [pendingPaymentPreview, setPendingPaymentPreview] = useState(null);
  const [upiId, setUpiId] = useState("");
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentVerifying, setPaymentVerifying] = useState(false);
  const [paymentNow, setPaymentNow] = useState(Date.now());
  const [cart, setCart] = useState({
    restaurantName: null,
    restaurantRating: null,
    items: [],
    itemTotal: 0,
    deliveryFee: 0,
    taxes: 0,
    totalAmount: 0,
    etaMinutes: 0,
    checks: null
  });
  const [memory, setMemory] = useState(null);
  const [liveOrder, setLiveOrder] = useState(null);
  const streamAbortRef = useRef(null);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);
  const chatInputRef = useRef(null);

  const hasActiveOnlinePayment = messages.some((message) => message.paymentCard?.onlineExpanded);
  useEffect(() => {
    if (!hasActiveOnlinePayment) return undefined;
    const timer = window.setInterval(() => setPaymentNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [hasActiveOnlinePayment]);

  useEffect(() => {
    if (customerPhone) localStorage.setItem("twiggy_customer_phone", customerPhone);
    else localStorage.removeItem("twiggy_customer_phone");
  }, [customerPhone]);

  useEffect(() => {
    const savedMobile = toTenDigitMobile(
      user?.phone || user?.mobile || ""
    );
    if (savedMobile.length === 10) setCustomerPhone(savedMobile);
  }, [user?._id, user?.id, user?.phone, user?.mobile]);

  async function apiFetch(url, options = {}, activeToken = token) {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        ...(options.headers || {})
      }
    });
    const rawText = await res.text();
    let data = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Server returned non-JSON response (${res.status})`);
      }
    }
    if (!res.ok) {
      throw new Error(
        data.error ||
          `Backend server unreachable or returned empty error (${res.status}). Check that server is running on port 5000.`
      );
    }
    return data;
  }

  async function refreshOrderHistory(activeToken = token) {
    if (!activeToken) return;
    try {
      const res = await apiFetch("/api/orders", {}, activeToken);
      setOrderHistory(Array.isArray(res.orders) ? res.orders : []);
    } catch {
      setOrderHistory([]);
    }
  }

  async function handleDeleteOrderHistory() {
    try {
      await apiFetch("/api/orders/history", { method: "DELETE" });
      setOrderHistory((current) => current.filter(
        (order) => !["DELIVERED", "CANCELLED"].includes(String(order.status || "").toUpperCase())
      ));
      setConfirmDeleteHistory(false);
      setHistoryNotice("Previous order history cleared.");
      window.setTimeout(() => setHistoryNotice(""), 3500);
    } catch (error) {
      setConfirmDeleteHistory(false);
      setHistoryNotice(error.message || "Could not clear previous order history.");
      window.setTimeout(() => setHistoryNotice(""), 4500);
    }
  }

  async function hydrateSession(activeToken) {
    try {
      const [profileRes, cartRes, memRes] = await Promise.all([
        apiFetch("/api/profile", {}, activeToken),
        apiFetch("/api/cart", { method: "DELETE" }, activeToken),
        apiFetch("/api/memory", {}, activeToken)
      ]);
      setUser(profileRes.user);
      setCityInput(profileRes.user.city || "Navi Mumbai");
      setAddressInput(profileRes.user.address || "");
      const savedMobile = toTenDigitMobile(
        profileRes.user.phone || profileRes.user.mobile || ""
      );
      setCustomerPhone(savedMobile);
      setCart(cartRes);
      setMemory(memRes.memory || null);
      refreshOrderHistory(activeToken);
    } catch {
      localStorage.removeItem("twiggy_token");
      setToken("");
      setUser(null);
    }
  }

  useEffect(() => {
    if (token) {
      hydrateSession(token);
    }
  }, [token]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (!liveOrder?.orderId || !token) return;
    if (liveOrder.status === "DELIVERED" || liveOrder.status === "CANCELLED") return;

    const controller = new AbortController();
    streamAbortRef.current = controller;

    (async () => {
      try {
        const encodedPhone = encodeURIComponent(customerPhone.trim());
        const res = await fetch(
          `/api/orders/${liveOrder.orderId}/stream?phone=${encodedPhone}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal
          }
        );
        if (!res.ok || !res.body) return;

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const { events, remainder } = parseSseChunk(buffer);
          buffer = remainder;
          for (const ev of events) {
            if (ev.event === "order_status") {
              setLiveOrder(ev.data);
              if (ev.data.status === "DELIVERED") {
                refreshOrderHistory();
                apiFetch("/api/memory")
                  .then((r) => setMemory(r.memory || null))
                  .catch(() => {});
              }
            }
          }
        }
      } catch {
        // Closed on unmount or status completion
      }
    })();

    return () => controller.abort();
  }, [liveOrder?.orderId, token, customerPhone]);

  function stopVoiceRecognition() {
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Already stopped
      }
    }
    setListening(false);
  }

  function handleVoiceSearch() {
    if (recognitionRef.current) {
      stopVoiceRecognition();
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceNotice("Voice input is not supported in this browser.");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognitionRef.current = recognition;
      recognition.lang = "en-IN";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;
      setVoiceNotice("");
      setListening(true);

      recognition.onresult = (event) => {
        const transcriptParts = [];
        for (let i = 0; i < event.results.length; i++) {
          const alternative = event.results[i][0]?.transcript;
          if (alternative) transcriptParts.push(alternative);
        }
        const transcript = normalizeSpokenQuery(transcriptParts.join(" "));
        if (transcript) setInput(transcript);
      };
      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceNotice("Microphone permission was denied. Allow microphone access and try again.");
        }
        recognitionRef.current = null;
        stopVoiceRecognition();
      };
      recognition.onend = () => {
        recognitionRef.current = null;
        setListening(false);
      };
      recognition.start();
    } catch (error) {
      if (error?.name === "NotAllowedError" || error?.name === "SecurityError") {
        setVoiceNotice("Microphone permission was denied. Allow microphone access and try again.");
      }
      recognitionRef.current = null;
      stopVoiceRecognition();
    }
  }

  async function handleResendOtpSms(orderId) {
    const res = await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/resend-otp`, {
      method: "POST",
      body: JSON.stringify({ phone: customerPhone.trim() })
    });
    if (res.smsAlert) {
      setLiveOrder((prev) => (prev ? { ...prev, smsAlert: res.smsAlert } : prev));
    }
    return res.smsAlert;
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    setCouponMsg("");
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await apiFetch("/api/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code })
      });
      setAppliedCoupon(res.coupon);
      setCouponMsg(`${res.coupon.code} applied (${res.coupon.label})`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponMsg(err.message);
    }
  }

  async function handleReorder(order) {
    const firstItem = Array.isArray(order.items) ? order.items[0] : null;
    if (!firstItem?.dishId) return;
    setCartNotice("");
    try {
      const res = await apiFetch("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({ dishId: firstItem.dishId, quantity: 1 })
      });
      if (res.cart) setCart(res.cart);
      setAppliedCoupon(null);
      setCartPanelTab("cart");
      setMobileTab("cart");
      setCartNotice(`Reordered ${firstItem.name}`);
    } catch (err) {
      setCartNotice(err.message);
    }
  }

  async function handleVerifyOrderOtp(orderId, otp) {
    const res = await apiFetch(`/api/orders/${encodeURIComponent(orderId)}/verify-otp`, {
      method: "POST",
      body: JSON.stringify({ otp })
    });
    if (res.order) {
      setLiveOrder(res.order);
      refreshOrderHistory();
      apiFetch("/api/memory")
        .then((r) => setMemory(r.memory || null))
        .catch(() => {});
    }
  }

  async function submitPaymentChoice(preview, method) {
    if (!preview?.confirmationId || paymentBusy) return;
    setPaymentBusy(true);
    try {
      if (method === "UPI_QR") {
        setPaymentVerifying(true);
        await new Promise((resolve) => window.setTimeout(resolve, 550));
        setPaymentVerifying(false);
      }
      const paymentId = method === "UPI_QR" ? `TXN_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}` : "";
      const result = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          confirmationId: preview.confirmationId,
          finalAmount: preview.finalAmount,
          paymentMethod: method,
          paymentStatus: method === "UPI_QR" ? "PAID" : "PENDING",
          paymentId,
          reconfirmHighValue: Boolean(preview.requiresReconfirmation)
        })
      });
      setPendingPaymentPreview(null);
      setLiveOrder({ orderId: result.orderId, status: "PLACED", deliveryOtp: result.deliveryOtp || getFallbackOtp(result.orderId), etaMinutes: result.etaMinutes || 25, restaurantName: result.restaurantName || preview.restaurantName });
      refreshOrderHistory();
      setMessages((prev) => [...prev, method === "COD" ? {
        role: "assistant", content: "Payment Mode: Cash on Delivery - Pay on Delivery", traces: []
      } : {
        role: "assistant", content: "", traces: [], paymentReceipt: { paymentId, amount: preview.finalAmount ?? preview.totalAmount }
      }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: error.message || "Could not place the order.", traces: [] }]);
    } finally {
      setPaymentVerifying(false);
      setPaymentBusy(false);
    }
  }

  async function handleQuickAddDish(dish, _replaceCart = false, confirmNonVeg = false) {
    const needsNonVegConfirmation =
      (user?.diet === "veg" || user?.diet === "jain") &&
      String(dish.diet || "").toLowerCase() === "nonveg" &&
      confirmNonVeg !== true;
    if (needsNonVegConfirmation) {
      setMobileTab("chat");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Your profile is set to ${user.diet}. Are you sure you want to add "${dish.name}" (Non-Veg)?`,
          traces: [],
          pendingNonVegDish: dish
        }
      ]);
      return;
    }

    const originalPrice = Number(dish.originalPrice ?? dish.mrp ?? dish.price) || 0;
    const discountPercent = Number(dish.discountPercent) || 0;
    const finalUnitPrice = getDiscountedPrice(originalPrice, discountPercent);
    setAddingDishId(dish.dishId);
    setCartNotice("");
    try {
      const res = await apiFetch("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({
          dishId: dish.dishId,
          restaurantId: dish.restaurantId || "R021",
          name: dish.name,
          price: finalUnitPrice,
          originalPrice,
          discountPercent,
          diet: dish.diet || "veg",
          spiceLevel: dish.spiceLevel || "medium",
          allergens: Array.isArray(dish.allergens) ? dish.allergens : [],
          etaMinutes: Number(dish.etaMinutes) || 25,
          photo: dish.photo || dish.resolvedPhoto || "",
          quantity: 1,
          ...(confirmNonVeg ? { confirmNonVeg: true } : {})
        })
      });
      if (res.cart) {
        setCart(res.cart);
        setCartPanelTab("cart");
      }
      setCartNotice(`Added ${dish.name}`);
    } catch (err) {
      const isPresetBiryaniDish = new Set([
        "D_VPULAV_01", "D_VPULAV_02", "D_VPULAV_03",
        "D_CBIRYANI_01", "D_CBIRYANI_02", "D_CBIRYANI_03",
        "D_MBIRYANI_01", "D_MBIRYANI_02", "D_EBIRYANI_01", "D_EBIRYANI_02"
      ]).has(String(dish.dishId));
      if (isPresetBiryaniDish && /dish not found/i.test(err.message || "")) {
        const restaurantId = dish.restaurantId || "R021";
        const localItem = {
          dishId: dish.dishId,
          restaurantId,
          restaurantName: dish.restaurantName || "Kolhapur Spice House",
          name: dish.name,
          price: finalUnitPrice,
          originalPrice,
          discountPercent,
          quantity: 1,
          diet: dish.diet || "veg",
          spiceLevel: dish.spiceLevel || "medium",
          allergens: Array.isArray(dish.allergens) ? dish.allergens : [],
          imageUrl: dish.photo || dish.resolvedPhoto || "",
          photo: dish.photo || dish.resolvedPhoto || "",
          prepTimeMinutes: Number(dish.prepTimeMinutes || dish.etaMinutes) || 20
        };
        setCart((current) => {
          const currentItems = current.items || [];
          const existing = currentItems.some((item) => item.dishId === localItem.dishId);
          const items = existing
            ? currentItems.map((item) => item.dishId === localItem.dishId
              ? { ...item, quantity: Number(item.quantity || 0) + 1 }
              : item)
            : [...currentItems, localItem];
          const itemTotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
          const restaurantIds = [...new Set(items.map((item) => item.restaurantId).filter(Boolean))];
          const maxPrep = Math.max(15, ...items.map((item) => Number(item.prepTimeMinutes || item.etaMinutes) || 15));
          return {
            ...current,
            restaurantId: restaurantIds.length === 1 ? restaurantIds[0] : null,
            restaurantName: restaurantIds.length > 1
              ? "Multiple Hotels"
              : items[0]?.restaurantName || localItem.restaurantName,
            items,
            itemTotal,
            deliveryFee: itemTotal > 0 ? 25 : 0,
            taxes: itemTotal > 0 ? 10 : 0,
            totalAmount: itemTotal + (itemTotal > 0 ? 35 : 0),
            etaMinutes: maxPrep + 12
          };
        });
        setCartPanelTab("cart");
        setMobileTab("cart");
        setCartNotice(`Added ${dish.name} to Live Cart`);
      } else {
        setCartNotice(err.message);
      }
    } finally {
      setAddingDishId("");
    }
  }

  useEffect(() => {
    if (!token || !user || !pendingCartDish) return;
    const dish = pendingCartDish;
    setPendingCartDish(null);
    handleQuickAddDish(dish);
  }, [token, user, pendingCartDish]);

  useEffect(() => {
    const revealItems = document.querySelectorAll(
      ".landing-page .tg-reveal:not(.is-visible)"
    );
    if (!revealItems.length) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [authView, showAllMobileMenu]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 769px)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateDesktop = (event) => setIsDesktopViewport(event.matches);
    const updateReducedMotion = (event) => setPrefersReducedMotion(event.matches);
    setIsDesktopViewport(desktopQuery.matches);
    setPrefersReducedMotion(reducedMotionQuery.matches);
    desktopQuery.addEventListener?.("change", updateDesktop);
    reducedMotionQuery.addEventListener?.("change", updateReducedMotion);
    return () => {
      desktopQuery.removeEventListener?.("change", updateDesktop);
      reducedMotionQuery.removeEventListener?.("change", updateReducedMotion);
    };
  }, []);

  const landingMenuMaxIndex = Math.max(0, LANDING_MENU_PREVIEW_ITEMS.length - 3);
  useEffect(() => {
    if (!isDesktopViewport) return undefined;
    const viewport = menuCarouselViewportRef.current;
    if (!viewport) return undefined;
    const updateDistance = () => setMenuSlideDistance(viewport.clientWidth / 3 + 20 / 3);
    updateDistance();
    const resizeObserver = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(updateDistance)
      : null;
    resizeObserver?.observe(viewport);
    window.addEventListener("resize", updateDistance);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateDistance);
    };
  }, [isDesktopViewport]);

  useEffect(() => {
    if (!isDesktopViewport || isMenuPaused || prefersReducedMotion || user || authView !== null) return undefined;
    const intervalId = window.setInterval(() => {
      setMenuSlideIndex((current) => current >= landingMenuMaxIndex ? 0 : current + 1);
    }, 2000);
    return () => window.clearInterval(intervalId);
  }, [isDesktopViewport, isMenuPaused, prefersReducedMotion, user, authView, landingMenuMaxIndex]);

  async function handleAddBreadsBundle() {
    setAddingDishId("D_GNAAN_01");
    setCartNotice("");
    try {
      let latestCart = null;
      for (const bread of BREADS_CATALOG_ITEMS) {
        const res = await apiFetch("/api/cart/items", {
          method: "POST",
          body: JSON.stringify({ dishId: bread.dishId, quantity: 1 })
        });
        if (res.cart) latestCart = res.cart;
      }
      if (latestCart) {
        setCart(latestCart);
        setCartPanelTab("cart");
      }
      setCartNotice("Added Garlic Naan, Butter Roti & Roti");
      setMessages((prev) => [
        ...prev,
        { role: "user", content: "Add Garlic Naan", traces: [] },
        {
          role: "assistant",
          content: "Added Garlic Naan, Butter Roti, and Roti to your Live Cart:",
          traces: [
            {
              tool: "get_menu",
              args: { search: "Roti & Naan" },
              status: "ok",
              result: { dishes: BREADS_CATALOG_ITEMS }
            }
          ]
        }
      ]);
    } catch (err) {
      setCartNotice(err.message);
    } finally {
      setAddingDishId("");
    }
  }

  async function handleUpdateQuantity(dishId, nextQty) {
    setCartNotice("");
    try {
      const res = await apiFetch(`/api/cart/items/${encodeURIComponent(dishId)}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity: Math.max(0, nextQty) })
      });
      if (res.cart) {
        setCart(res.cart);
              if (!res.cart.items?.length) {
          setAppliedCoupon(null);
          setCouponMsg("");
        }
      }
    } catch (err) {
      setCartNotice(err.message);
    }
  }

  async function handleClearCart() {
    setCartNotice("");
    try {
      const emptyCart = await apiFetch("/api/cart", { method: "DELETE" });
      setCart(emptyCart);
      setAppliedCoupon(null);
      setCouponMsg("");
      setCartNotice("Cart cleared");
    } catch (err) {
      setCartNotice(err.message);
    }
  }

  async function handleFindMe(target) {
    setLocating(true);
    setLocationMsg("");
    setAuthError("");
    try {
      const detected = await detectRealLocation();
      if (target === "auth") {
        setAuthForm((prev) => ({
          ...prev,
          city: detected.city,
          address: detected.address
        }));
      } else {
        setCityInput(detected.city);
        setAddressInput(detected.address);
        const updated = await apiFetch("/api/profile", {
          method: "PUT",
          body: JSON.stringify({
            city: detected.city,
            address: detected.address
          })
        });
        setUser(updated.user);
        setLocationMsg(`Updated: ${detected.city}`);
      }
    } catch (err) {
      if (target === "auth") {
        setAuthError(err.message);
      } else {
        setLocationMsg(err.message);
      }
    } finally {
      setLocating(false);
    }
  }

  async function handleSaveManualLocation(e) {
    e.preventDefault();
    setLocationMsg("");
    try {
      const updated = await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          city: cityInput.trim() || "Navi Mumbai",
          address: addressInput.trim() || cityInput.trim()
        })
      });
      setUser(updated.user);
      setLocationMsg("Location saved");
    } catch (err) {
      setLocationMsg(err.message);
    }
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    if (authMode === "signup") setCustomerPhone(toTenDigitMobile(authForm.phone));
    try {
      const payload =
        authMode === "signup"
          ? {
              ...authForm,
              phone: authForm.phone.trim(),
              city: authForm.city.trim() || "Navi Mumbai",
              address: authForm.address.trim() || "Kopar Khairane, Navi Mumbai",
              budget: Number(authForm.budget) || 300,
              allergens: authForm.allergens
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            }
          : { email: authForm.email, password: authForm.password };

      const endpoint = authMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const data = await apiFetch(
        endpoint,
        {
          method: "POST",
          body: JSON.stringify(payload)
        },
        ""
      );

      localStorage.setItem("twiggy_token", data.token);
      setToken(data.token);
      setUser(data.user);
      setCityInput(data.user.city || "Navi Mumbai");
      setAddressInput(data.user.address || "");

      const savedPhone = toTenDigitMobile(
        data.user?.phone || data.user?.mobile || ""
      );
      setCustomerPhone(savedPhone);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthSubmitting(false);
    }
  }

  function handleSupportInquiryResolution(messageIndex, supportInquiry, resolution) {
    setMessages((prev) => [
      ...prev.map((entry, entryIdx) =>
        entryIdx === messageIndex
          ? {
              ...entry,
              supportInquiry: { ...entry.supportInquiry, resolution }
            }
          : entry
      ),
      {
        role: "assistant",
        content: `Your selected resolution for order ${supportInquiry.orderId} is ${resolution}. Support ticket ${supportInquiry.ticketId}.`,
        traces: []
      }
    ]);
  }

  async function sendChatMessage(overrideText, options = {}) {
    const text = String(overrideText ?? input).trim();
    if (!text || sending) return;

    if (pendingPaymentPreview && /^(?:yes|y|yeah|yep|ok|okay|confirm|ha|ho)[.!\s]*$/i.test(text)) {
      setInput("");
      setMessages((prev) => [...prev, { role: "user", content: text, traces: [] }, { role: "assistant", content: "Choose how you would like to pay:", traces: [], paymentCard: pendingPaymentPreview }]);
      return;
    }

    stopVoiceRecognition();
    setMobileTab("chat");

    if (
      isOrderStatusInquiry(text) &&
      !liveOrder &&
      (!Array.isArray(orderHistory) || orderHistory.length === 0)
    ) {
      setInput("");
      setMessages((prev) => [
        ...prev,
        { role: "user", content: text, traces: [] },
        {
          role: "assistant",
          content: "Tumhi aajun kontihi order kele nahi. Khali 'Continue Order' var click karun tumchi order suru kara.",
          traces: [],
          showContinueOrder: true
        }
      ]);
      return;
    }

    if (options.source !== "dispute-form" && isNonDeliveryInquiry(text)) {
      setInput("");
      const latestOrder = liveOrder?.orderId ? liveOrder : orderHistory?.[0];
      const orderId = String(latestOrder?.orderId || "").trim();
      if (!orderId) {
        setMessages((prev) => [
          ...prev,
          { role: "user", content: text, traces: [] },
          {
            role: "assistant",
            content: "I couldn't find a recent order to attach to this inquiry. Open Previous Orders and try again.",
            traces: []
          }
        ]);
        return;
      }

      const rider = getAssignedRider(orderId);
      const ticketId = `TKT-${orderId.slice(-4).toUpperCase()}-91`;
      const supportInquiry = {
        orderId,
        ticketId,
        riderName: rider.name,
        riderPhone: rider.phone,
        resolution: ""
      };
      setMessages((prev) => [
        ...prev,
        { role: "user", content: text, traces: [] },
        {
          role: "assistant",
          content: `I'm sorry your order was marked delivered but didn't reach you. Order ${orderId} was assigned to ${rider.name} (${rider.phone}). Support ticket ${ticketId} is open. Choose a resolution below.`,
          traces: [],
          supportInquiry
        }
      ]);
      return;
    }

    const riderRequest = /\b(?:delivery\s+partner|rider\s+(?:name|number|contact|phone)|delivery\s+boy|contact\s+number|phone\s+number|call\s+rider|delivery\s+man)\b/i.test(text);
    if (riderRequest) {
      setInput("");
      const order = liveOrder || orderHistory?.[0];
      if (!order) {
        setMessages((prev) => [
          ...prev,
          { role: "user", content: text, traces: [] },
          {
            role: "assistant",
            content: "Tumhi aajun kontihi order kele nahi. Khali 'Continue Order' var click karun tumchi order suru kara.",
            traces: [],
            showContinueOrder: true
          }
        ]);
        return;
      }

      const st = String(order.status || "").toUpperCase();
      if (st === "OUT_FOR_DELIVERY" || st === "DELIVERED") {
        const riderName = String(order.rider?.name || "Sagar Shinde");
        const riderPhone = String(order.rider?.phone || order.rider?.phoneNumber || "+91 98192 73510");
        setMessages((prev) => [
          ...prev,
          { role: "user", content: text, traces: [] },
          {
            role: "assistant",
            content: `Delivery Partner: ${riderName} | Contact Number: ${riderPhone} (Order: ${order.orderId})`,
            traces: [],
            riderContact: { name: riderName, phone: riderPhone }
          }
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "user", content: text, traces: [] },
        {
          role: "assistant",
          content: `Your order is currently ${st}. The delivery partner's name and contact number will be available once the order is OUT_FOR_DELIVERY.`,
          traces: []
        }
      ]);
      return;
    }

    const q = String(text || "").toLowerCase().trim();
    const isOrderAction =
      q.includes("preview") ||
      q === "yes" ||
      q.includes("confirm") ||
      q.includes("delivered");

    const rawDiet = String(user?.diet || "").toLowerCase().replace(/[\s_-]+/g, "");
    const preset = !isOrderAction ? getCategoryPresetDishes(q, rawDiet) : null;
    const includeEggBiryani = !isOrderAction && isRiceBiryaniText(q);
    if (preset) {
      setInput("");
      if (preset.loadFromMenu) {
        setSending(true);
        setMessages((prev) => [
          ...prev,
          { role: "user", content: text, traces: [] },
          { role: "assistant", content: "", traces: [] }
        ]);
        try {
          const dishes = await fetchRiceCategoryDishes(token, cityInput);
          const trace = {
            tool: "get_menu",
            args: { category: preset.label, city: cityInput },
            status: "ok",
            result: { count: dishes.length, dishes }
          };
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = {
              ...copy[copy.length - 1],
              content: dishes.length
                ? `Here are ${preset.label} with distinct photos. Click '+ Add' on any card:`
                : `I couldn't find matching ${preset.label.toLowerCase()} in the available menus.`,
              traces: [trace]
            };
            return copy;
          });
        } catch {
          const usedPhotos = new Set();
          const dishes = getUniqueCategoryDishes(EGG_BIRYANI_CATALOG_ITEMS).map((dish) => ({
            ...dish,
            photo: pickLocalDishPhoto(dish.name, dish.photo, usedPhotos)
          }));
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = {
              ...copy[copy.length - 1],
              content: "The full rice menu is unavailable right now, but these Egg Biryani options are ready:",
              traces: [{
                tool: "get_menu",
                args: { category: preset.label, city: cityInput },
                status: "ok",
                result: { count: dishes.length, dishes }
              }]
            };
            return copy;
          });
        } finally {
          setSending(false);
        }
        return;
      }
      setMessages((prev) => [
        ...prev,
        { role: "user", content: text, traces: [] },
        {
          role: "assistant",
          content: `Here are ${preset.label} with photos. Click '+ Add' on any card:`,
          traces: [
            {
              tool: "get_menu",
              args: { category: preset.label, city: cityInput },
              status: "ok",
              result: { dishes: preset.dishes }
            }
          ]
        }
      ]);
      return;
    }

    const historyForApi = messages.map((m) => ({
      role: m.role,
      content: m.content
    }));

    setInput("");
    setSending(true);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: text, traces: [] },
      { role: "assistant", content: "", traces: [] }
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: text, history: historyForApi })
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Chat failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const { events, remainder } = parseSseChunk(buffer);
        buffer = remainder;

        for (const ev of events) {
          if (ev.event === "tool_call") {
            const trace = includeEggBiryani
              ? appendEggBiryaniToMenuTrace(ev.data)
              : ev.data;
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              copy[copy.length - 1] = {
                ...last,
                traces: [...(last.traces || []), trace]
              };
              return copy;
            });
            if (ev.data.tool === "preview_order" && ev.data.result?.ok) {
              const preview = ev.data.result;
              const discount = Number(appliedCoupon?.discount || 0);
              setPendingPaymentPreview({
                ...preview,
                coupon: appliedCoupon?.code || "",
                couponDiscount: discount,
                finalAmount: Math.max(0, Number(preview.totalAmount || 0) - discount)
              });
              setMessages((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                copy[copy.length - 1] = { ...last, paymentPreview: { ...preview, coupon: appliedCoupon?.code || "", couponDiscount: discount, finalAmount: Math.max(0, Number(preview.totalAmount || 0) - discount) } };
                return copy;
              });
            }
          } else if (ev.event === "token") {
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              copy[copy.length - 1] = {
                ...last,
                content: `${last.content}${ev.data.text || ""}`
              };
              return copy;
            });
          } else if (ev.event === "done") {
            if (ev.data.cart) setCart(ev.data.cart);
            if (ev.data.memory !== undefined) setMemory(ev.data.memory);
            if (ev.data.placedOrderId) {
              setLiveOrder({
                orderId: ev.data.placedOrderId,
                status: "PLACED",
                deliveryOtp: ev.data.deliveryOtp || getFallbackOtp(ev.data.placedOrderId),
                etaMinutes: ev.data.cart?.etaMinutes || 25,
                restaurantName:
                  ev.data.cart?.restaurantName || cart.restaurantName || "Twiggy Kitchen"
              });
              refreshOrderHistory();
            }
          } else if (ev.event === "error") {
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = {
                ...copy[copy.length - 1],
                content: `Error: ${ev.data.error}`
              };
              return copy;
            });
          }
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          ...copy[copy.length - 1],
          content: `Error: ${err.message}`
        };
        return copy;
      });
    } finally {
      setSending(false);
    }
  }

  function handleLogout() {
    streamAbortRef.current?.abort();
    localStorage.removeItem("twiggy_token");
    setToken("");
    setUser(null);
    setLiveOrder(null);
    setAuthView(null);
  }

  const cartItemCount = (cart.items || []).reduce((sum, item) => sum + item.quantity, 0);
  const cartDishIds = new Set((cart.items || []).map((i) => i.dishId));
  const usedCartPhotos = new Set();
  const budgetLimit = Number(user?.budget) || 300;
  const noPeanuts = (user?.allergens || []).some((a) => a.toLowerCase().includes("peanut"));
  const couponDiscount = Number(appliedCoupon?.discount || 0);
  const finalPayable = Math.max(0, Number(cart.totalAmount || 0) - couponDiscount);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthError("");
    if (mode === "signup") setAuthForm((current) => ({ ...current, name: "", phone: "", city: "", address: "" }));
    setAuthView(mode);
  };

  const scrollLandingTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!user && authView === null) {
    const landingDishes = LANDING_MENU_PREVIEW_ITEMS;
    return (
      <main className="landing-page">
        <nav className="landing-nav">
          <div className="landing-nav-left"><button className="landing-brand" onClick={() => { setAuthView(null); scrollLandingTo("home"); }} aria-label="Twiggy Genie home"><span className="tg-brand-lockup">twiggy genie<GenieLampIcon /></span></button><span className="landing-location"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>Navi Mumbai, MH</span></div>
          <div className="landing-nav-links"><button onClick={() => scrollLandingTo("features")}>Features</button><button onClick={() => scrollLandingTo("how-it-works")}>How It Works</button><button onClick={() => scrollLandingTo("menu-preview")}>Menu Preview</button><button onClick={() => scrollLandingTo("testimonials")}>Testimonials</button></div>
          <div className="landing-nav-actions"><ThemeToggle theme={theme} onClick={toggleTheme} /><button className="landing-login" onClick={() => openAuth("login")}>Log In</button><button className="landing-button" onClick={() => openAuth("signup")}>Sign Up</button></div>
        </nav>
        <section className="landing-hero" id="home">
          <div className="landing-hero-copy"><span className="landing-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></svg>Meet Your AI Food Genie</span><h1>Order Smarter with AI &amp; <em>Diet Guardrails</em></h1><p>Your personal food assistant finds the right dishes, respects your dietary needs, and brings every craving together in one easy cart.</p><div className="landing-hero-actions"><button className="landing-button landing-button-large" onClick={() => openAuth("signup")}>Start Ordering <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button><button className="landing-outline-button" onClick={() => scrollLandingTo("menu-preview")}>Explore Menu</button></div><div className="landing-proof"><span className="landing-stars" aria-label="5 stars"><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg></span><span>4.9/5 Rating - 20,000+ Navi Mumbai foodies</span></div></div>
          <div className="landing-preview-wrap"><div className="landing-preview-card"><div className="landing-assistant-head"><div className="landing-assistant-identity"><span className="landing-genie-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Z"/></svg></span><div><strong>Genie Assistant</strong><small><i /> Active</small></div></div><span className="landing-mcp-pill">MCP Tool: Search &amp; Filter</span></div><div className="landing-prompt">Find something spicy and vegetarian under {"\u20B9"}200 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M5 6h11a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h11"/></svg></div><div className="landing-reply">On it! Here are a couple of tasty picks that fit.</div><div className="landing-preview-label">A couple of picks for you</div><div className="landing-mini-dishes">{landingDishes.slice(0, 2).map((dish, index) => <div className="landing-mini-dish" key={dish.dishId}><img src={dish.photo} alt={dish.name} /><div><strong>{index === 1 ? "Veg Pulav" : dish.name}</strong><small>Veg - Ready in {dish.etaMinutes} min</small></div>{dish.discountPercent > 0 && <span className="landing-mini-off">15% OFF</span>}<button onClick={() => { setPendingCartDish(dish); openAuth("login"); }}>+ Add</button></div>)}</div><div className="landing-assistant-foot"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="m3 9 4 4 8-8"/></svg>Diet preferences checked <span>Multi-hotel menu</span></div><button className="landing-ask-bar" onClick={() => openAuth("login")}><span>Ask Genie... or press mic</span><svg viewBox="0 0 24 24" aria-label="Keyboard"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8"/></svg><svg viewBox="0 0 24 24" aria-label="Microphone"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/></svg><svg viewBox="0 0 24 24" aria-label="Send"><path d="m3 11 18-8-7 18-3-7-8-3Zm8 3 5-6"/></svg></button></div><div className="landing-float-note">Your preferences, respected</div></div>
        </section>
        <section className="landing-section landing-features" id="features"><div className="landing-section-heading"><span>MADE FOR THE WAY YOU EAT</span><h2>Powered by AI, Governed by Your Rules</h2><p>Helpful recommendations with your preferences built in at every step.</p></div><div className="landing-feature-grid">{[
          { icon: "shield", title: "Diet & Allergy Guardrails", summary: "Filters by profile, allergies, and budget.", details: ["veg - jain - eggetarian - nonveg", "Veg/Jain: confirm Non-Veg with Yes, Add or Cancel"] },
          { icon: "mic", title: "Voice Mic Search", summary: "Speak cravings straight into the chat bar.", details: ["Auto-cleans: nonveg - sweets", "Keywords: misal pav - pav bhaji - biryani"] },
          { icon: "bag", title: "Multi-Hotel Live Cart", summary: "Combine nearby kitchens in one cart.", details: ["Coupons: GENIE50 - NAVI100 - FREEDEL", "Previous Orders supports quick reorders"] },
          { icon: "route", title: "Live SVG Order Tracking", summary: "Follow delivery through handoff.", details: ["SSE: PLACED to DELIVERED - route map - 4-digit OTP", "Rider contact at OUT_FOR_DELIVERY - Order Not Received ticket"] }
        ].map(({ icon, title, summary, details }) => <article className="landing-feature-card tg-reveal" key={title}><span className="landing-feature-icon"><svg viewBox="0 0 24 24" aria-hidden="true">{icon === "shield" ? <><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-4.8"/></> : icon === "mic" ? <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"/></> : icon === "bag" ? <><path d="M4 8h16l-1 12H5L4 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/></> : <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>}</svg></span><h3>{title}</h3><p>{summary}</p><ul>{details.map((detail) => <li key={detail}>{detail}</li>)}</ul></article>)}</div></section>
        <section className="landing-section landing-steps-section" id="how-it-works"><div className="landing-section-heading"><span>GOOD FOOD, A FEW TAPS AWAY</span><h2>How It Works in 4 Simple Steps</h2><p>From "what should I eat?" to "it's here!"</p></div><div className="landing-steps-grid">{[
          ["01", "Chat or Speak", "Type or say \"veg biryani under \u20B9350\" or \"sweets\" in Genie Assistant.", "MCP: search_restaurants"],
          ["02", "Guardrail Check", "Diet, allergies, and budget shape the menu: Veg Pulav for veg/Jain; Chicken, Mutton, and Egg Biryani for nonveg.", "MCP: get_menu"],
          ["03", "Multi-Hotel Cart", "Add dishes at discounted prices, apply a promo, and preview the bill before confirming.", "MCP: preview_order"],
          ["04", "Live OTP Tracking", "Watch the SVG route update, verify with a 4-digit OTP, or request rider contact on the way.", "MCP: track_order"]
        ].map(([number, title, text, tag]) => <article className="landing-step-card tg-reveal" key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p><small>{tag}</small></article>)}</div></section>
        <section className="landing-section landing-menu-section" id="menu-preview"><div className="landing-section-heading"><span>A TASTE OF WHAT'S NEARBY</span><h2>Menu Preview - Popular Near You</h2><p>Local favorites, ready when you are.</p></div><div className="landing-menu-carousel" onMouseEnter={() => setIsMenuPaused(true)} onMouseLeave={() => setIsMenuPaused(false)} onFocusCapture={() => setIsMenuPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsMenuPaused(false); }}><div className="landing-menu-viewport" ref={menuCarouselViewportRef}><div className={`landing-menu-track ${showAllMobileMenu ? "expanded" : ""}`} style={{ transform: `translateX(-${menuSlideIndex * menuSlideDistance}px)` }}>{landingDishes.map((dish) => <article className="landing-menu-card tg-reveal" key={dish.dishId}><div className="landing-menu-photo"><img src={dish.photo} alt={dish.name} />{dish.discountPercent > 0 && <span className="landing-discount">{dish.discountPercent}% OFF</span>}</div><div className="landing-menu-info"><div><h3>{dish.name}</h3><p>{dish.restaurantName || "Navi Mumbai Kitchen"} - {dish.location}</p></div><div className="landing-price">{"\u20B9"}{getDiscountedPrice(dish.price, dish.discountPercent)}{dish.discountPercent > 0 && <del>{"\u20B9"}{dish.price}</del>}</div></div><div className="landing-menu-tags"><span>{dish.diet === "veg" ? "Veg" : dish.diet === "eggetarian" ? "Eggetarian" : "Non-Veg"}</span><span>{dish.spiceLevel === "spicy" ? "Spicy" : dish.spiceLevel === "medium" ? "Medium" : "Mild"}</span><span>~{dish.etaMinutes} min</span></div><button className="landing-add-button" onClick={() => { setPendingCartDish(dish); openAuth("login"); }}>+ Add</button></article>)}</div></div>{isDesktopViewport && <><button className="landing-carousel-arrow landing-carousel-prev" aria-label="Previous menu items" onClick={() => setMenuSlideIndex((current) => current <= 0 ? landingMenuMaxIndex : current - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button className="landing-carousel-arrow landing-carousel-next" aria-label="Next menu items" onClick={() => setMenuSlideIndex((current) => current >= landingMenuMaxIndex ? 0 : current + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></>}</div>{!isDesktopViewport && <button className="landing-menu-toggle" onClick={() => setShowAllMobileMenu((current) => !current)}>{showAllMobileMenu ? "Show Less" : "See More Menu (Etc)"}</button>}</section>
        <section className="landing-section landing-testimonials" id="testimonials"><div className="landing-section-heading"><span>LOCAL LOVE</span><h2>What Navi Mumbai Diners Say</h2><p>A little more confidence with every order.</p></div><div className="landing-review-grid">{[
          ["Pooja S.", "Vashi", "Strict veg filtering keeps fish and other Non-Veg dishes out of my results. When I search biryani, Veg Pulav is easy to spot.", "Ordered: Masala Veg Pulav"],
          ["Rehan M.", "Belapur", "I speak into the mic and get my craving into chat quickly. I can combine food from two outlets and apply GENIE50 in one Live Cart.", "Ordered: Chicken Biryani Handi"],
          ["Sneha K.", "Nerul", "The live order steps keep me up to date while the rider is on the way. I confirmed with the 4-digit OTP and could request rider contact at OUT_FOR_DELIVERY.", "Ordered: Special Misal Pav"]
        ].map(([name, area, quote, orderTag]) => <article className="landing-review-card tg-reveal" key={name}><div className="landing-stars" aria-label="5 stars"><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg><svg viewBox="0 0 18 18"><path d="m9 1 2.4 5 5.5.8-4 3.9.9 5.5L9 13.6l-4.8 2.6.9-5.5-4-3.9L6.6 6 9 1Z"/></svg></div><p>{quote}</p><span className="landing-review-order">{orderTag}</span><strong>{name}</strong><small>{area}, Navi Mumbai</small></article>)}</div></section>
        <footer className="landing-footer"><button className="landing-brand" onClick={() => scrollLandingTo("home")}><span className="tg-brand-lockup">twiggy genie<GenieLampIcon /></span></button><p>Your friendly AI food assistant, made for your table.</p><div><button onClick={() => scrollLandingTo("features")}>Features</button><button onClick={() => scrollLandingTo("how-it-works")}>How It Works</button><button onClick={() => scrollLandingTo("menu-preview")}>Menu Preview</button><button onClick={() => scrollLandingTo("testimonials")}>Testimonials</button></div><div className="landing-footer-auth"><button onClick={() => openAuth("login")}>Log In</button><button onClick={() => openAuth("signup")}>Sign Up</button></div><small>Copyright 2025 Twiggy Genie - Made with care in Navi Mumbai</small></footer>
      </main>
    );
  }

  if (!token || !user) {
    return (
      <div className="auth-shell tg-auth-shell">
        <div className="auth-layout">
          <div className="auth-topbar tg-auth-topbar" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "nowrap", width: "100%" }}><button type="button" className="auth-back-home" onClick={() => setAuthView(null)}><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="tg-back-label-desktop">Back to Home</span><span className="tg-back-label-mobile">Back</span></button><span className="brand-title brand-wordmark"><span className="tg-brand-lockup">twiggy genie<GenieLampIcon /></span></span><ThemeToggle theme={theme} onClick={toggleTheme} /></div>
          <div className="auth-card auth-split-card">
            <section className="auth-showcase">
              <div className="auth-showcase-copy"><span className="auth-showcase-eyebrow">YOUR FOOD, YOUR WAY</span><h2>Order Smarter with AI Food Genie</h2><p className="auth-showcase-subtitle">Built for Navi Mumbai foodies - chat or speak in English, Hinglish, or Marathi-style food names with live guardrails.</p><ul className="auth-showcase-features"><li><span className="auth-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-4.8"/></svg></span><div><strong>Diet &amp; Allergy Guardrails</strong><small>Strict veg, jain, eggetarian, and nonveg filtering. Veg/Jain profiles confirm Non-Veg with Yes, Add or Cancel.</small></div></li><li><span className="auth-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8"/></svg></span><div><strong>Profile-Aware Biryani &amp; Voice Mic</strong><small>Live speech-to-text typing; Veg Pulav for veg/jain and Chicken, Mutton &amp; Egg Biryani for nonveg.</small></div></li><li><span className="auth-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 8h16l-1 12H5L4 8Z"/><path d="M9 8a3 3 0 0 1 6 0M8 12h8"/></svg></span><div><strong>Multi-Hotel Cart &amp; Coupons</strong><small>Combine Vashi, Nerul, Belapur &amp; Kopar Khairane dishes with discounts and GENIE50, NAVI100, FREEDEL.</small></div></li><li><span className="auth-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span><div><strong>Live SSE &amp; OTP Tracking</strong><small>Track PLACED to DELIVERED on the SVG map, verify with your 4-digit OTP, and request rider contact at OUT_FOR_DELIVERY.</small></div></li></ul></div>
              <div className="auth-desktop-spotlight"><AuthSpotlight activeIndex={spotlightIndex} onSelect={setSpotlightIndex} onPause={setSpotlightPaused} /></div>
            </section>
            <section className="auth-form-panel">
              <div className="auth-mobile-banner"><div><span>YOUR FOOD, YOUR WAY</span><h2>Order Smarter with AI Food Genie</h2></div><AuthSpotlight activeIndex={spotlightIndex} onSelect={setSpotlightIndex} onPause={setSpotlightPaused} /></div>
              <div className="tabs">
                <button type="button" className={`tab-btn ${authMode === "signup" ? "active" : ""}`} onClick={() => { setAuthForm((current) => ({ ...current, name: "", phone: "", city: "", address: "" })); setAuthMode("signup"); setAuthView("signup"); }}>Sign Up</button>
                <button type="button" className={`tab-btn ${authMode === "login" ? "active" : ""}`} onClick={() => { setAuthForm((current) => ({ ...current, phone: "" })); setAuthMode("login"); setAuthView("login"); }}>Log In</button>
              </div>
              <form className="form-grid" onSubmit={handleAuthSubmit} autoComplete="off">
                {authMode === "signup" && <>
                  <label className="auth-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-4 2.8-6 7-6s6.5 2 7 6"/></svg><input placeholder="e.g. Aarav Patil" autoComplete="off" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} required /></label>
                  <div className="tg-phone-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 3h10v18H7zM10 6h4M11 18h2"/></svg><span>+91</span><input type="tel" placeholder="e.g. 9876543210" autoComplete="off" value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} required /></div>
                </>}
                <label className="auth-field"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg><input type="email" placeholder="Email" autoComplete="off" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} required /></label>
                <div className="tg-password-field"><svg className="tg-password-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><input type={showAuthPassword ? "text" : "password"} placeholder="Password" autoComplete={authMode === "signup" ? "new-password" : "off"} value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} required /><button type="button" className="auth-password-toggle" onClick={() => setShowAuthPassword((shown) => !shown)} aria-label={showAuthPassword ? "Hide password" : "Show password"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg></button></div>
                {authMode === "signup" && <>
                  <div className="location-row"><input placeholder="e.g. Navi Mumbai" autoComplete="off" value={authForm.city} onChange={(e) => setAuthForm({ ...authForm, city: e.target.value })}/><button type="button" className="find-me-btn" disabled={locating} onClick={() => handleFindMe("auth")}>{locating ? "Finding..." : "Find Me"}</button></div>
                  <input placeholder="e.g. Kopar Khairane, Navi Mumbai" autoComplete="off" value={authForm.address} onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}/>
                  <label className="auth-labeled-field"><span>Allergies (optional)</span><input placeholder="e.g. peanuts" value={authForm.allergens} onChange={(e) => setAuthForm({ ...authForm, allergens: e.target.value })}/></label><label className="auth-labeled-field"><span>Default Budget (&#8377;)</span><input type="number" placeholder="e.g. 300" value={authForm.budget} onChange={(e) => setAuthForm({ ...authForm, budget: e.target.value })}/></label>
                </>}
                {authError && <p className="error-text">{authError}</p>}
                <button type="submit" className="primary-btn" disabled={authSubmitting}>{authSubmitting && <span className="auth-spinner" />}{authSubmitting ? (authMode === "signup" ? "Creating account..." : "Signing in...") : (authMode === "signup" ? "Create Account" : "Log In")}</button>
              </form>
            </section>
          </div>
        </div>
      </div>
    );
  }
  return (
    <>
      <header className="topbar">
        <div className="topbar-left">
          <div>
            <strong
              className="brand-wordmark topbar-brand"
              style={{ color: "#d92d20", fontWeight: 800 }}
            >
              <span className="tg-brand-lockup">twiggy genie<GenieLampIcon /></span>
            </strong>
            <div className="topbar-sub">
              <span>AI Food Assistant</span>
              <span className="mcp-dot">MCP Active</span>
            </div>
          </div>
          <form className="location-pill-form hide-mobile" onSubmit={handleSaveManualLocation}>
            <button
              type="button"
              className="find-me-btn"
              disabled={locating}
              onClick={() => handleFindMe("header")}
            >
              {locating ? "..." : "Find Me"}
            </button>
            <input
              aria-label="City"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
            />
            <button type="submit" className="save-mini-btn">
              Save
            </button>
          </form>
        </div>

        <div className="topbar-right">
          <ThemeToggle theme={theme} onClick={toggleTheme} />
          <span className="pill green"><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: user.diet === "nonveg" ? "#dc3944" : user.diet === "eggetarian" ? "#d99a18" : "#22a05a", marginRight: 5 }} />{user.diet === "veg" ? "Veg Only" : user.diet}</span>
          <span className="pill amber hide-mobile">
            {noPeanuts
              ? "No Peanuts"
              : `Allergens: ${user.allergens?.length ? user.allergens.join(", ") : "None"}`}
          </span>
          <span
            className="pill hide-mobile"
            style={{
              background: "#e9f9ef",
              color: "#157347",
              border: "1px solid #b7e4c7",
              fontWeight: 700
            }}
          >
            Budget: {"\u20B9"}{budgetLimit} Max
          </span>
          <span
            className="user-badge hide-mobile"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px 4px 5px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)",
              color: "#9d174d",
              border: "1px solid #f9a8d4",
              fontSize: 12,
              fontWeight: 700,
              boxShadow: "0 2px 8px rgba(244, 114, 182, 0.22)"
            }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: "#ec4899",
                color: "#ffffff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 800
              }}
            >
              {getInitials(user.name)}
            </span>
            {user.name}
          </span>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleLogout}
            style={{
              background: "#d92d20",
              color: "#ffffff",
              border: "1px solid #b42318",
              fontWeight: 700
            }}
          >
            Log Out
          </button>
        </div>
      </header>

      {locationMsg && (
        <div className="location-toast">
          <span>{locationMsg}</span>
        </div>
      )}

      <main className="workspace">
        <section className={`panel chat-panel ${mobileTab !== "chat" ? "mobile-hidden" : ""}`}>
          <div
            className="panel-header"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap"
            }}
          >
            <div>
              <strong>Genie Assistant</strong>
              <div className="muted" style={{ fontSize: 12 }}>
                Multi-turn AI ordering across {cityInput} hotels
              </div>
            </div>
            <input
              className="customer-phone-input"
              type="tel"
              aria-label="Customer mobile number for SMS alerts"
              placeholder="Mobile (10 digits)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              style={{
                padding: "5px 9px",
                borderRadius: 8,
                border: "1px solid #d0d5dd",
                fontSize: 12
              }}
            />
          </div>

          <div
            className="hotel-strip"
            style={{
              display: "flex",
              gap: 8,
              overflowX: "auto",
              padding: "8px 16px",
              borderBottom: "1px solid #eef1f7",
              background: "#fafbfe",
              flexShrink: 0
            }}
          >
            {FEATURED_HOTELS.map((hotel) => (
              <button
                key={hotel.restaurantId}
                type="button"
                disabled={sending}
                onClick={() => sendChatMessage(hotel.prompt)}
                style={{
                  border: "1px solid #e4e7ef",
                  background: "#fff",
                  borderRadius: 10,
                  padding: "6px 10px",
                  textAlign: "left",
                  cursor: "pointer",
                  flexShrink: 0
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: "#182032" }}>
                  {hotel.name} {"\u00B7"} {hotel.rating} <svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true" style={{ fill: "#f5a623", verticalAlign: "-1px" }}><path d="m10 1.5 2.6 5.3 5.9.9-4.25 4.15 1 5.85L10 14.95l-5.25 2.75 1-5.85L1.5 7.7l5.9-.9L10 1.5Z" /></svg>
                </div>
                <div style={{ fontSize: 11, color: "#667085" }}>{hotel.cuisine}</div>
              </button>
            ))}
          </div>

          <div className={`chat-scroll ${liveOrder ? "with-live-order" : ""}`}>
            {memory && (
              <div className="memory-banner">
                <span>From your favorites - "{memory.suggestionPrompt}"</span>
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ padding: "4px 10px", fontSize: 12 }}
                  onClick={() => sendChatMessage(`Order ${memory.suggestionPrompt}`)}
                >
                  Add
                </button>
              </div>
            )}

            {messages.map((msg, idx) => {
              const usedDishPhotos = new Set();
              const userQuery = msg.role === "assistant"
                ? [...messages.slice(0, idx)].reverse().find((entry) => entry.role === "user")?.content || ""
                : "";
              const dishCards = extractDishesFromTraces(msg.traces, usedDishPhotos, userQuery);
              const cleanedText = cleanChatMarkdown(msg.content);
              return (
                <div key={idx} className={`msg-block ${msg.role}`}>
                  {msg.traces?.length > 0 && (
                    <div className="trace-list">
                      {msg.traces.map((trace, tIdx) => (
                        <details
                          key={tIdx}
                          className={`trace-card ${trace.status === "blocked" ? "blocked" : ""}`}
                        >
                          <summary>
                            {trace.status === "blocked" ? "!" : "OK"} {trace.tool}{" "}
                            <span className="trace-args">{JSON.stringify(trace.args)}</span>
                          </summary>
                          <pre>{JSON.stringify(trace.result, null, 2)}</pre>
                        </details>
                      ))}
                    </div>
                  )}

                  <div className={`msg ${msg.role}`}>
                    {cleanedText || (sending && idx === messages.length - 1 ? "Thinking..." : "")}

                    {msg.showContinueOrder && (
                      <div style={{ marginTop: 8 }}>
                        <button
                          type="button"
                          className="primary-pill-btn"
                          onClick={() => {
                            setMessages((prev) =>
                              prev.map((entry, entryIdx) => {
                                if (entryIdx !== idx) return entry;
                                const updated = { ...entry };
                                delete updated.showContinueOrder;
                                return updated;
                              })
                            );
                            setMobileTab("chat");
                            chatInputRef.current?.focus();
                          }}
                        >
                          Continue Order
                        </button>
                      </div>
                    )}

                    {msg.riderContact && (
                      <div style={{ marginTop: 8 }}>
                        <a
                          href={`tel:${String(msg.riderContact.phone).replace(/[^+\d]/g, "")}`}
                          className="primary-pill-btn"
                          style={{ display: "inline-block", textDecoration: "none" }}
                        >
                          Call Rider
                        </a>
                      </div>
                    )}

                    {msg.paymentPreview && <div className="chat-confirm-actions"><button type="button" className="primary-pill-btn" onClick={() => {
                      setPendingPaymentPreview(msg.paymentPreview);
                      setMessages((prev) => [...prev, { role: "assistant", content: "Choose how you would like to pay:", traces: [], paymentCard: msg.paymentPreview }]);
                    }}>Confirm Preview</button></div>}

                    {msg.paymentReceipt && <div className="tg-payment-receipt"><span className="tg-receipt-status">PAID</span><strong>Payment received</strong><span>Reference: {msg.paymentReceipt.paymentId}</span><span>Paid amount: {"\u20B9"}{Number(msg.paymentReceipt.amount || 0).toFixed(2)}</span></div>}

                    {msg.pendingNonVegDish && (
                      <div className="chat-confirm-actions">
                        <button
                          type="button"
                          className="primary-pill-btn"
                          disabled={addingDishId === msg.pendingNonVegDish.dishId}
                          onClick={() => {
                            const pendingDish = msg.pendingNonVegDish;
                            setMessages((prev) =>
                              prev.map((entry, entryIdx) => {
                                if (entryIdx !== idx) return entry;
                                const withoutPending = { ...entry };
                                delete withoutPending.pendingNonVegDish;
                                return withoutPending;
                              })
                            );
                            handleQuickAddDish(pendingDish, false, true);
                          }}
                        >
                          Yes, Add
                        </button>
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => {
                            const pendingDish = msg.pendingNonVegDish;
                            setMessages((prev) => [
                              ...prev.map((entry, entryIdx) => {
                                if (entryIdx !== idx) return entry;
                                const withoutPending = { ...entry };
                                delete withoutPending.pendingNonVegDish;
                                return withoutPending;
                              }),
                              {
                                role: "assistant",
                                content: `Okay, "${pendingDish.name}" was not added.`,
                                traces: []
                              }
                            ]);
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {msg.supportInquiry && !msg.supportInquiry.resolution && (
                      <div className="chat-confirm-actions support-inquiry-actions">
                        <button
                          type="button"
                          className="primary-pill-btn"
                          onClick={() =>
                            handleSupportInquiryResolution(idx, msg.supportInquiry, "Instant Redelivery")
                          }
                        >
                          Instant Redelivery
                        </button>
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() =>
                            handleSupportInquiryResolution(idx, msg.supportInquiry, "Full Refund")
                          }
                        >
                          Full Refund
                        </button>
                      </div>
                    )}

                    {msg.paymentCard && (() => {
                      const preview = msg.paymentCard;
                      const online = Boolean(preview.onlineExpanded);
                      const amount = Number(preview.finalAmount ?? preview.totalAmount ?? 0);
                      const remainingSeconds = Math.max(0, Math.ceil(((preview.qrExpiresAt || 0) - paymentNow) / 1000));
                      const discountSavings = Number(preview.couponDiscount || 0);
                      const orderRef = preview.confirmationId || "order";
                      const modules = Array.from({ length: 441 }, (_, cell) => {
                        const x = cell % 21;
                        const y = Math.floor(cell / 21);
                        const finder = (ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7 && (x === ox || x === ox + 6 || y === oy || y === oy + 6 || (x >= ox + 2 && x <= ox + 4 && y >= oy + 2 && y <= oy + 4));
                        const inFinder = (ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
                        const reserved = inFinder(0, 0) || inFinder(14, 0) || inFinder(0, 14);
                        const seed = `${preview.confirmationId || "order"}:${amount}:${x}:${y}`;
                        let hash = 0;
                        for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
                        return finder(0, 0) || finder(14, 0) || finder(0, 14) || (!reserved && ((Math.abs(hash) % 3) === 0));
                      });
                      const upiUrl = `upi://pay?pa=twiggygenie@upi&pn=Twiggy%20Genie&am=${encodeURIComponent(amount.toFixed(2))}&cu=INR&tn=${encodeURIComponent(orderRef)}`;
                      return <section className="tg-chat-payment-card" aria-label="Order payment options">
                        <header className="tg-payment-heading"><div className="tg-payment-brand"><strong>Twiggy Genie Pay</strong>{discountSavings > 0 && <span className="tg-savings-pill">Saved {"\u20B9"}{discountSavings.toFixed(2)}</span>}</div><span className="tg-payment-total">Pay {"\u20B9"}{amount.toFixed(2)}</span></header>
                        <div className="tg-payment-summary">{(preview.items || []).length} items{preview.coupon ? ` | Coupon ${preview.coupon}` : " | No coupon applied"}</div>
                        <div className="tg-payment-lines">{(preview.items || []).map((item, itemIndex) => <div className="tg-payment-line" key={`${item.dishId || item.name}-${itemIndex}`}><span>{item.quantity} x {item.name}</span><span>{"\u20B9"}{(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}</span></div>)}</div>
                        <div className="tg-payment-meta"><span>Items</span><span>{"\u20B9"}{Number(preview.itemTotal || 0).toFixed(2)}</span></div>
                        <div className="tg-payment-meta"><span>Taxes and delivery</span><span>{"\u20B9"}{(Number(preview.taxes || 0) + Number(preview.deliveryFee || 0)).toFixed(2)}</span></div>
                        {preview.coupon && <div className="tg-payment-meta tg-coupon-line"><span>Coupon {preview.coupon}</span><span>-{"\u20B9"}{Number(preview.couponDiscount || 0).toFixed(2)}</span></div>}
                        <div className="tg-payment-actions">
                          <button type="button" className={`tg-payment-method ${online ? "" : "is-selected"}`} disabled={paymentBusy} onClick={() => submitPaymentChoice(preview, "COD")}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18m-13 5h4"/></svg><span>Cash on Delivery</span>{!online && <i aria-hidden="true">&#10003;</i>}</button>
                          <button type="button" className={`tg-payment-method ${online ? "is-selected" : ""}`} disabled={paymentBusy} onClick={() => setMessages((current) => current.map((entry, entryIdx) => entryIdx === idx ? { ...entry, paymentCard: { ...entry.paymentCard, onlineExpanded: true, qrExpiresAt: entry.paymentCard.qrExpiresAt || Date.now() + 299000 } } : entry))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2v2h-2zM19 19h2v2h-2zM14 19h2v2h-2z"/></svg><span>Pay Online</span>{online && <i aria-hidden="true">&#10003;</i>}</button>
                        </div>
                        {online && <div className="tg-inline-scanner">
                          <div className="tg-scanner-topline"><strong>Scan to pay securely</strong><span className="tg-countdown">{remainingSeconds > 0 ? `Expires in ${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}` : "QR expired"}</span></div>
                          {remainingSeconds > 0 ? <div className="tg-qr-frame"><span className="tg-qr-corner top-left"/><span className="tg-qr-corner top-right"/><span className="tg-qr-corner bottom-left"/><span className="tg-qr-corner bottom-right"/><div className="tg-qr-quiet"><svg className="tg-payment-qr" viewBox="0 0 21 21" role="img" aria-label={`UPI payment QR for ${amount.toFixed(2)} rupees`} shapeRendering="crispEdges"><title>{upiUrl}</title><rect width="21" height="21" fill="#ffffff" />{modules.map((active, moduleIndex) => active ? <rect key={moduleIndex} x={moduleIndex % 21} y={Math.floor(moduleIndex / 21)} width="1" height="1" fill="#111111" /> : null)}</svg><span className="tg-qr-scanline"/></div></div> : <button type="button" className="tg-qr-refresh" onClick={() => setMessages((current) => current.map((entry, entryIdx) => entryIdx === idx ? { ...entry, paymentCard: { ...entry.paymentCard, qrExpiresAt: Date.now() + 299000 } } : entry))}>Refresh QR</button>}
                          <nav className="tg-upi-apps" aria-label="Open payment app">{["GPay", "PhonePe", "Paytm", "BHIM"].map((appName) => <a key={appName} href={upiUrl}>{appName}</a>)}</nav>
                          <strong>Scan with GPay, PhonePe, Paytm, or BHIM</strong><span>Amount: {"\u20B9"}{amount.toFixed(2)}</span>
                          <input type="text" inputMode="email" autoComplete="off" placeholder="e.g. aarav@upi" value={upiId} onChange={(event) => setUpiId(event.target.value)} aria-label="Optional UPI ID" />
                          <button type="button" className="tg-payment-confirm" disabled={paymentBusy} onClick={() => submitPaymentChoice(preview, "UPI_QR")}>{paymentVerifying ? <><span className="tg-payment-spinner"/>Verifying payment...</> : "I Have Paid - Confirm Order"}</button>
                          <button type="button" className="tg-payment-switch" disabled={paymentBusy} onClick={() => submitPaymentChoice(preview, "COD")}>Switch to Cash on Delivery</button>
                        </div>}
                      </section>;
                    })()}

                    {dishCards.length > 0 && (
                      <>
                        <div className="dish-grid">
                          {dishCards.filter((dish) => !isVegQuery(userQuery) || (
                            String(dish.diet || "").toLowerCase() === "veg" &&
                            !/\b(fish|surmai|pomfret|bangda|prawns?|shrimp|crab|seafood|chicken|mutton|lamb|keema|egg|eggs|anda|non[\s-]*veg)\b/i.test(String(dish.name || ""))
                          )).map((dish) => {
                            const isAdded = cartDishIds.has(dish.dishId);
                            const discountPct = getDishDiscountPercent(dish);
                            const offerPrice = getDiscountedPrice(dish.originalPrice ?? dish.mrp ?? dish.price, discountPct);
                            return (
                              <div
                                key={dish.dishId}
                                className="dish-card"
                                style={{ position: "relative" }}
                              >
                                {discountPct > 0 && (
                                  <span
                                    style={{
                                      position: "absolute",
                                      top: 8,
                                      left: 8,
                                      zIndex: 2,
                                      background: "#157347",
                                      color: "#fff",
                                      fontSize: 10,
                                      fontWeight: 800,
                                      padding: "3px 7px",
                                      borderRadius: 6
                                    }}
                                  >
                                    {discountPct}% OFF
                                  </span>
                                )}
                                <DishPhoto
                                  name={dish.name}
                                  photo={dish.photo}
                                  resolvedPhoto={dish.resolvedPhoto}
                                  usedPhotos={usedDishPhotos}
                                  style={{ width: "100%", height: 112, objectFit: "cover" }}
                                />
                                <div className="dish-card-body">
                                  <strong className="dish-card-title">
                                    {dish.name} ({formatSpiceLabel(dish.spiceLevel)})
                                  </strong>
                                  <div className="dish-meta">
                                    <span className="dot-veg"><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: dish.diet === "nonveg" ? "#dc3944" : dish.diet === "eggetarian" ? "#d99a18" : "#22a05a", marginRight: 5 }} />{dish.diet}</span>
                                    <span>{dish.etaMinutes || 25} min ETA</span>
                                  </div>
                                  <div className="dish-card-footer">
                                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                                      <strong className="dish-price">{"\u20B9"}{offerPrice}</strong>
                                      {discountPct > 0 && (
                                        <span
                                          style={{
                                            fontSize: 11,
                                            color: "#667085",
                                            textDecoration: "line-through"
                                          }}
                                        >
                                          {"\u20B9"}{dish.price}
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      className={`dish-add-btn ${isAdded ? "added" : ""}`}
                                      disabled={addingDishId === dish.dishId}
                                      onClick={() => handleQuickAddDish(dish)}
                                    >
                                      {addingDishId === dish.dishId
                                        ? "..."
                                        : isAdded
                                        ? "Added"
                                        : "+ Add"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="followup-actions">
                          {cart.totalAmount > 0 && (
                            <button
                              type="button"
                              className="primary-pill-btn"
                              disabled={sending}
                              onClick={() => sendChatMessage("Preview my order")}
                            >
                              Yes, preview order ({"\u20B9"}{finalPayable})
                            </button>
                          )}
                          <button
                            type="button"
                            className="secondary-btn"
                            disabled={sending}
                            onClick={() => sendChatMessage("Swap for Paneer")}
                          >
                            Swap for Paneer
                          </button>
                          <button
                            type="button"
                            className="secondary-btn"
                            disabled={sending || addingDishId === "D_GNAAN_01"}
                            onClick={handleAddBreadsBundle}
                          >
                            Add Garlic Naan
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {liveOrder && (
              <LiveOrderTracker
                liveOrder={liveOrder}
                cityName={cityInput}
                customerPhone={customerPhone}
                onVerifyOtp={handleVerifyOrderOtp}
                onResendOtpSms={handleResendOtpSms}
                onSendSupportMessage={(msg, options) => sendChatMessage(msg, options)}
              />
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            className="chat-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              sendChatMessage();
            }}
          >
            <button
              type="button"
              onClick={handleVoiceSearch}
              aria-label="Voice input"
              style={{
                width: 40,
                height: 40,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: listening ? "#d92d20" : "#f2f4f7",
                color: listening ? "#ffffff" : "#182032",
                border: listening ? "1px solid #b42318" : "1px solid #d0d5dd",
                borderRadius: "50%",
                cursor: "pointer",
                flexShrink: 0
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path d="M5 10a7 7 0 0 0 14 0" />
                <line x1="12" y1="17" x2="12" y2="22" />
                <line x1="8" y1="22" x2="16" y2="22" />
              </svg>
            </button>
            <input
              ref={chatInputRef}
              placeholder={`Order something spicy under \u20B9${budgetLimit} that arrives in 30 minutes...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="primary-btn" disabled={sending}>
              {sending ? "Sending..." : "Send"}
            </button>
          </form>
          {voiceNotice && (
            <div role="status" style={{ padding: "0 16px 8px", color: "#9a3412", fontSize: 12 }}>
              {voiceNotice}
            </div>
          )}
        </section>

        <aside className={`panel ${mobileTab !== "cart" ? "mobile-hidden" : ""}`}>
          <div className="panel-header">
            <div>
              <strong>Live Cart</strong>
              <div className="muted" style={{ fontSize: 12 }}>
                {cart.restaurantName
                  ? <>{cart.restaurantName} ({cityInput}) {"\u00B7"} {cart.restaurantRating || 4.6} <svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true" style={{ fill: "#f5a623", verticalAlign: "-1px" }}><path d="m10 1.5 2.6 5.3 5.9.9-4.25 4.15 1 5.85L10 14.95l-5.25 2.75 1-5.85L1.5 7.7l5.9-.9L10 1.5Z" /></svg> {"\u00B7"} {cart.etaMinutes} mins ETA</>
                  : "Start a chat to add items"}
              </div>
            </div>
            {cartPanelTab === "cart" && cart.items?.length > 0 && (
              <button
                type="button"
                className="secondary-btn"
                style={{ padding: "4px 10px", fontSize: 12 }}
                onClick={handleClearCart}
              >
                Clear
              </button>
            )}
          </div>

          <div
            style={{
              display: "flex",
              gap: 6,
              padding: "8px 14px",
              borderBottom: "1px solid #eef1f7",
              background: "#fafbfe"
            }}
          >
            <button
              type="button"
              onClick={() => setCartPanelTab("cart")}
              style={{
                flex: 1,
                padding: "6px 10px",
                borderRadius: 8,
                border: "1px solid #d0d5dd",
                background: cartPanelTab === "cart" ? "#d92d20" : "#ffffff",
                color: cartPanelTab === "cart" ? "#ffffff" : "#182032",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Cart ({cartItemCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setCartPanelTab("previous");
                refreshOrderHistory();
              }}
              style={{
                flex: 1,
                padding: "6px 10px",
                borderRadius: 8,
                border: "1px solid #d0d5dd",
                background: cartPanelTab === "previous" ? "#d92d20" : "#ffffff",
                color: cartPanelTab === "previous" ? "#ffffff" : "#182032",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Previous Orders ({orderHistory.length})
            </button>
          </div>

          <div className="cart-body">
            {cartPanelTab === "previous" ? (
              <>
                {historyNotice && <div className="history-notice" role="status">{historyNotice}</div>}
                {orderHistory.length === 0 ? (
                  <p className="muted">No previous orders yet.</p>
                ) : (
                  <>
                    <div style={{ display: "grid", gap: 8 }}>
                      {orderHistory.map((ord) => {
                    const orderedItemsText =
                      Array.isArray(ord.items) && ord.items.length > 0
                        ? ord.items.map((it) => `${it.name} x ${it.quantity || 1}`).join(", ")
                        : ord.restaurantName || "Food Order";
                    return (
                      <div
                        key={ord.orderId}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: "#ffffff",
                          border: "1px solid #e4e7ef",
                          fontSize: 12
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 2 }}>
                          <div style={{ color: "#182032", wordBreak: "break-word" }}>
                            <strong>Items:</strong> {orderedItemsText}
                          </div>
                          <div style={{ fontSize: 11, color: "#344054" }}>
                            <strong>Order ID:</strong> {ord.orderId}
                          </div>
                          <div style={{ fontSize: 11, color: "#157347" }}>
                            <strong>Bill:</strong> {"\u20B9"}{Number(ord.totalAmount || 0).toFixed(2)}
                          </div>
                          <div className="muted" style={{ fontSize: 11 }}>
                            <strong>Date:</strong> {formatOrderDate(ord.createdAt)} {"\u00B7"} {ord.status}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="secondary-btn"
                          style={{
                            padding: "6px 11px",
                            fontSize: 11,
                            fontWeight: 700,
                            flexShrink: 0,
                            whiteSpace: "nowrap"
                          }}
                          onClick={() => handleReorder(ord)}
                        >
                          Reorder
                        </button>
                      </div>
                    );
                      })}
                    </div>
                    {orderHistory.length > 0 && (
                      <div className="history-delete-area">
                        {confirmDeleteHistory ? (
                          <div className="history-confirm-row" role="group" aria-label="Confirm deleting order history">
                            <span>Clear all previous orders?</span>
                            <button type="button" className="history-confirm-delete" onClick={handleDeleteOrderHistory}>Yes, Delete</button>
                            <button type="button" className="history-confirm-cancel" onClick={() => setConfirmDeleteHistory(false)}>Cancel</button>
                          </div>
                        ) : (
                          <button type="button" className="history-delete-button" onClick={() => setConfirmDeleteHistory(true)}>Delete History</button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                {cartNotice && (
                  <span className="muted" style={{ fontSize: 12 }}>
                    {cartNotice}
                  </span>
                )}
                {cart.items?.length === 0 ? (
                  <p className="muted">
                    No items in your cart yet. Say paneer, misal, non-veg, roti, or click &ldquo;+ Add&rdquo;.
                  </p>
                ) : (
                  <>
                    {cart.items.map((item) => (
                      <div key={item.dishId} className="cart-item">
                        <div className="cart-item-left">
                          <DishPhoto
                            name={item.name}
                            photo={item.photo}
                            usedPhotos={usedCartPhotos}
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 10,
                              objectFit: "cover",
                              flexShrink: 0
                            }}
                          />
                          <div>
                            <strong>{item.name}</strong>
                            <div className="muted" style={{ fontSize: 12 }}>
                              {formatSpiceLabel(item.spiceLevel)} {"\u00B7"} 100% {item.diet}
                              {noPeanuts ? " \u00B7 Peanut-Free" : ""}
                            </div>
                            <div className="qty-stepper">
                              <button
                                type="button"
                                onClick={() => handleUpdateQuantity(item.dishId, item.quantity - 1)}
                              >
                                -
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateQuantity(item.dishId, item.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <strong>{(Number(item.price || 0) * item.quantity).toFixed(2)}</strong>
                          {Number(item.discountPercent) > 0 && (
                            <div className="muted" style={{ fontSize: 11, textDecoration: "line-through" }}>
                              {(Number(item.originalPrice || 0) * item.quantity).toFixed(2)}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    <form
                      onSubmit={handleApplyCoupon}
                      style={{ display: "flex", gap: 6, marginTop: 6 }}
                    >
                      <input
                        placeholder="Coupon (GENIE50 / NAVI100 / FREEDEL)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        style={{
                          flex: 1,
                          padding: "7px 10px",
                          borderRadius: 8,
                          border: "1px solid #d0d5dd",
                          fontSize: 12
                        }}
                      />
                      <button type="submit" className="secondary-btn" style={{ fontSize: 12 }}>
                        Apply
                      </button>
                    </form>
                    {couponMsg && (
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: appliedCoupon ? "#157347" : "#b42318"
                        }}
                      >
                        {couponMsg}
                      </div>
                    )}

                    <div className="summary-box">
                      <div className="summary-row">
                        <span>Item Total</span>
                        <span>{"\u20B9"}{Number(cart.itemTotal || 0).toFixed(2)}</span>
                      </div>
                      <div className="summary-row">
                        <span>Delivery Partner Fee</span>
                        <span>{"\u20B9"}{Number(cart.deliveryFee || 0).toFixed(2)}</span>
                      </div>
                      <div className="summary-row">
                        <span>Taxes &amp; GST</span>
                        <span>{"\u20B9"}{Number(cart.taxes || 0).toFixed(2)}</span>
                      </div>
                      {appliedCoupon && (
                        <div className="summary-row" style={{ color: "#157347", fontWeight: 700 }}>
                          <span>Coupon ({appliedCoupon.code})</span>
                          <span>-{"\u20B9"}{couponDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="summary-row total-row">
                        <strong>Total</strong>
                        <div className="total-right">
                          {finalPayable <= budgetLimit && (
                            <span className="pill green">Under {"\u20B9"}{budgetLimit} Budget</span>
                          )}
                          <strong>{"\u20B9"}{finalPayable.toFixed(2)}</strong>
                        </div>
                      </div>
                    </div>

                    {finalPayable > 2000 && (
                      <span className="pill amber">
                        Above {"\u20B9"}2,000 - requires second confirmation
                      </span>
                    )}

                    <button
                      type="button"
                      className="primary-btn"
                      disabled={sending}
                      onClick={() => sendChatMessage("Preview my order")}
                    >
                      Preview Order ({"\u20B9"}{finalPayable})
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </aside>
      </main>

      <nav className="mobile-nav" aria-label="Mobile view switcher">
        <button
          type="button"
          className={`mobile-nav-btn ${mobileTab === "chat" ? "active" : ""}`}
          onClick={() => setMobileTab("chat")}
        >
          Genie Chat
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${mobileTab === "cart" ? "active" : ""}`}
          onClick={() => setMobileTab("cart")}
        >
          Cart ({cartItemCount} {"\u00B7"} {"\u20B9"}{finalPayable || 0})
        </button>
      </nav>
    </>
  );
}
