import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { connectDB } from "./db.js";
import { Restaurant, Dish, Cart } from "./models.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../data");

const DISH_IMAGE_POOLS = {
  biryani: [
    "https://unsplash.com",
    "https://unsplash.com",
    "https://unsplash.com"
  ],
  paneer: [
    "https://unsplash.com",
    "https://unsplash.com",
    "https://unsplash.com"
  ],
  curry: [
    "https://unsplash.com",
    "https://unsplash.com",
    "https://unsplash.com"
  ],
  bread: [
    "https://unsplash.com",
    "https://unsplash.com"
  ],
  southIndian: [
    "https://unsplash.com",
    "https://unsplash.com"
  ],
  asian: [
    "https://unsplash.com",
    "https://unsplash.com"
  ],
  dessert: [
    "https://unsplash.com",
    "https://unsplash.com"
  ]
};

function pickDishImage(dish, idx) {
  const existing = String(dish.image_url ?? dish.imageUrl ?? dish.image ?? "").trim();
  if (existing.startsWith("http") || existing.startsWith("/")) {
    return existing;
  }

  const label = `${dish.name ?? ""} ${dish.category ?? ""}`.toLowerCase();
  let pool = DISH_IMAGE_POOLS.curry;

  if (label.includes("biryani") || label.includes("pulao") || label.includes("rice")) {
    pool = DISH_IMAGE_POOLS.biryani;
  } else if (label.includes("paneer") || label.includes("tikka")) {
    pool = DISH_IMAGE_POOLS.paneer;
  } else if (label.includes("dosa") || label.includes("idli") || label.includes("vada") || label.includes("uttapam")) {
    pool = DISH_IMAGE_POOLS.southIndian;
  } else if (label.includes("naan") || label.includes("roti") || label.includes("paratha") || label.includes("bhature") || label.includes("kulcha")) {
    pool = DISH_IMAGE_POOLS.bread;
  } else if (label.includes("noodle") || label.includes("manchurian") || label.includes("momos") || label.includes("fried")) {
    pool = DISH_IMAGE_POOLS.asian;
  } else if (label.includes("gulab") || label.includes("dessert") || label.includes("sweet") || label.includes("halwa") || label.includes("cake") || label.includes("ice")) {
    pool = DISH_IMAGE_POOLS.dessert;
  }

  return pool[idx % pool.length];
}

function normalizeDiet(item) {
  if (item.jain_friendly || item.isJainFriendly || item.is_jain) {
    return "jain";
  }
  const raw = String(item.diet ?? item.veg_type ?? item.type ?? "").toLowerCase();
  if (raw.includes("jain")) return "jain";
  if (raw.includes("egg")) return "eggetarian";
  if (raw.includes("non")) return "nonveg";
  if (item.is_veg === false || item.veg === false) return "nonveg";
  return "veg";
}

function toArray(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

async function seed() {
  await connectDB();

  const restaurantsRaw = JSON.parse(
    fs.readFileSync(path.join(dataDir, "restaurants.json"), "utf8")
  );
  const dishesRaw = JSON.parse(
    fs.readFileSync(path.join(dataDir, "dishes.json"), "utf8")
  );

  const restaurantList = Array.isArray(restaurantsRaw)
    ? restaurantsRaw
    : restaurantsRaw.restaurants || [];
  const dishList = Array.isArray(dishesRaw) ? dishesRaw : dishesRaw.dishes || [];

  const restaurantOps = restaurantList.map((r, idx) => {
    const restaurantId = String(r.id ?? r.restaurant_id ?? r.restaurantId ?? `rest_${idx + 1}`);
    return {
      updateOne: {
        filter: { restaurantId },
        update: {
          $set: {
            restaurantId,
            name: String(r.name ?? `Restaurant ${idx + 1}`),
            city: String(r.city ?? r.location?.city ?? "Bengaluru"),
            cuisines: toArray(r.cuisines ?? r.cuisine),
            rating: Number(r.rating ?? 4.0),
            isOpen: r.is_open ?? r.isOpen ?? true,
            distanceKm: Number(r.distance_km ?? r.distanceKm ?? 3.0),
            basePrepMinutes: Number(r.prep_time_min ?? r.prepTimeMinutes ?? r.basePrepMinutes ?? 18),
            description: String(r.description ?? ""),
            raw: r
          }
        },
        upsert: true
      }
    };
  });

  const dishOps = dishList.map((d, idx) => {
    const dishId = String(d.id ?? d.dish_id ?? d.dishId ?? `dish_${idx + 1}`);
    const restaurantId = String(d.restaurant_id ?? d.restaurantId ?? "");
    const diet = normalizeDiet(d);
    const imageUrl = pickDishImage(d, idx);
    return {
      updateOne: {
        filter: { dishId },
        update: {
          $set: {
            dishId,
            restaurantId,
            name: String(d.name ?? `Dish ${idx + 1}`),
            category: String(d.category ?? "Main Course"),
            price: Number(d.price ?? d.price_inr ?? 200),
            diet,
            isJainFriendly: Boolean(d.jain_friendly ?? d.isJainFriendly ?? diet === "jain"),
            spiceLevel: String(d.spice_level ?? d.spiceLevel ?? "medium").toLowerCase(),
            allergens: toArray(d.allergens).map((a) => a.toLowerCase()),
            prepTimeMinutes: Number(d.prep_time_min ?? d.prepTimeMinutes ?? d.prep_time ?? 15),
            rating: Number(d.rating ?? 4.0),
            imageUrl,
            description: String(d.description ?? ""),
            raw: d
          }
        },
        upsert: true
      }
    };
  });

  if (restaurantOps.length) await Restaurant.bulkWrite(restaurantOps);
  if (dishOps.length) await Dish.bulkWrite(dishOps);
  await Cart.deleteMany({});

  const restCount = await Restaurant.countDocuments();
  const dishCount = await Dish.countDocuments();
  console.log(`Seed complete -> restaurants: ${restCount}, dishes: ${dishCount}`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
