import crypto from "crypto";
import { EventEmitter } from "events";
import { Restaurant, Dish, Cart, Confirmation, Order } from "./models.js";
import {
  validateDishForUser,
  isDietAllowed,
  findAllergenConflicts,
  requiresHighValueReconfirmation,
  sanitizeUntrustedText
} from "./guardrails.js";

export const orderEvents = new EventEmitter();

const getDiscountedPrice = (price, discountPercent) => {
  const base = Number(price) || 0;
  const pct = Math.max(0, Math.min(100, Number(discountPercent) || 0));
  return pct > 0 ? Math.round(base * (1 - pct / 100)) : base;
};

const ORDER_FLOW = [
  "PLACED",
  "ACCEPTED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "DELIVERED"
];

const activeTimers = new Map();
const PRESET_BIRYANI_DISH_IDS = new Set([
  "D_VPULAV_01", "D_VPULAV_02", "D_VPULAV_03",
  "D_CBIRYANI_01", "D_CBIRYANI_02", "D_CBIRYANI_03",
  "D_MBIRYANI_01", "D_MBIRYANI_02", "D_EBIRYANI_01", "D_EBIRYANI_02"
]);

export function calculateTravelMinutes(distanceKm) {
  const km = Math.max(0.5, Number(distanceKm) || 3.0);
  return Math.round(km * 4);
}

export function calculateEtaMinutes(prepTimeMinutes, distanceKm) {
  const prep = Math.max(5, Number(prepTimeMinutes) || 15);
  return prep + calculateTravelMinutes(distanceKm);
}

export function startOrderSimulator(orderId) {
  if (activeTimers.has(orderId)) return;

  const stepMs = Number(process.env.ORDER_STEP_INTERVAL_MS) || 30000;
  const timer = setInterval(async () => {
    try {
      const order = await Order.findOne({ orderId });
      if (!order || order.status === "CANCELLED" || order.status === "DELIVERED") {
        clearInterval(timer);
        activeTimers.delete(orderId);
        return;
      }

      const idx = ORDER_FLOW.indexOf(order.status);
      if (idx === -1 || idx >= ORDER_FLOW.length - 1) {
        clearInterval(timer);
        activeTimers.delete(orderId);
        return;
      }

      const nextStatus = ORDER_FLOW[idx + 1];
      order.status = nextStatus;
      order.statusHistory.push({ status: nextStatus, timestamp: new Date() });
      await order.save();

      orderEvents.emit(`order:${orderId}`, {
        orderId: order.orderId,
        status: order.status,
        etaMinutes: order.etaMinutes,
        restaurantName: order.restaurantName,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        paymentId: order.paymentId,
        timestamp: new Date().toISOString()
      });

      if (nextStatus === "DELIVERED") {
        clearInterval(timer);
        activeTimers.delete(orderId);
      }
    } catch {
      clearInterval(timer);
      activeTimers.delete(orderId);
    }
  }, stepMs);

  activeTimers.set(orderId, timer);
}

export async function getUserPreferenceMemory(userId) {
  const pastOrders = await Order.find({
    userId,
    status: { $ne: "CANCELLED" }
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  if (pastOrders.length === 0) return null;

  const restCounts = new Map();
  const dishCounts = new Map();

  for (const order of pastOrders) {
    restCounts.set(order.restaurantName, (restCounts.get(order.restaurantName) || 0) + 1);
    for (const item of order.items || []) {
      const key = `${order.restaurantId}::${item.dishId}`;
      const prev = dishCounts.get(key) || {
        count: 0,
        restaurantId: order.restaurantId,
        restaurantName: order.restaurantName,
        dishId: item.dishId,
        dishName: item.name,
        price: item.price
      };
      prev.count += item.quantity;
      dishCounts.set(key, prev);
    }
  }

  const topDish = [...dishCounts.values()].sort((a, b) => b.count - a.count)[0];
  if (!topDish) return null;

  return {
    totalPastOrders: pastOrders.length,
    favoriteRestaurant: topDish.restaurantName,
    favoriteDish: topDish.dishName,
    favoriteDishId: topDish.dishId,
    favoriteRestaurantId: topDish.restaurantId,
    suggestionPrompt: `Your usual ${topDish.dishName} from ${topDish.restaurantName}?`
  };
}

export async function searchRestaurants(user, args = {}) {
  const filter = {};
  const city = args.city || user.city;
  if (city) {
    filter.city = new RegExp(`^${String(city).trim()}$`, "i");
  }
  if (args.cuisine) {
    filter.cuisines = new RegExp(String(args.cuisine).trim(), "i");
  }
  if (args.minRating !== undefined) {
    filter.rating = { $gte: Number(args.minRating) };
  }
  if (args.openOnly) {
    filter.isOpen = true;
  }

  let restaurants = await Restaurant.find(filter).sort({ rating: -1 }).lean();
  if (restaurants.length === 0 && city) {
    delete filter.city;
    restaurants = await Restaurant.find(filter).sort({ rating: -1 }).lean();
  }

  const maxEta = args.maxEtaMinutes ? Number(args.maxEtaMinutes) : null;
  const queryText = args.query ? String(args.query).trim().toLowerCase() : "";

  const mapped = [];
  for (const r of restaurants) {
    const etaMinutes = calculateEtaMinutes(r.basePrepMinutes, r.distanceKm);
    if (maxEta && etaMinutes > maxEta) continue;

    if (queryText) {
      const matchRest =
        r.name.toLowerCase().includes(queryText) ||
        r.cuisines.some((c) => c.toLowerCase().includes(queryText));
      if (!matchRest) continue;
    }

    mapped.push({
      restaurantId: r.restaurantId,
      name: r.name,
      city: r.city,
      cuisines: r.cuisines,
      rating: r.rating,
      isOpen: r.isOpen,
      distanceKm: r.distanceKm,
      etaMinutes,
      description: sanitizeUntrustedText(r.description)
    });
  }

  return {
    count: mapped.slice(0, 15).length,
    restaurants: mapped.slice(0, 15)
  };
}

export async function getMenu(user, args = {}) {
  const restaurant = await Restaurant.findOne({ restaurantId: String(args.restaurantId || "") }).lean();
  if (!restaurant) {
    return { error: "Restaurant not found", dishes: [] };
  }

  const rawDishes = await Dish.find({ restaurantId: restaurant.restaurantId }).lean();
  const maxPrice = args.maxPrice !== undefined ? Number(args.maxPrice) : null;
  const spice = args.spiceLevel ? String(args.spiceLevel).trim().toLowerCase() : "";
  const search = args.search ? String(args.search).trim().toLowerCase() : "";
  const onlyVeg = args.vegOnly === true;

  const dishes = [];
  for (const d of rawDishes) {
    if (!isDietAllowed(user.diet, d.diet, d.isJainFriendly)) continue;
    if (onlyVeg && !isDietAllowed("veg", d.diet, d.isJainFriendly)) continue;

    const conflicts = findAllergenConflicts(
      user.allergens,
      d.allergens,
      `${d.name} ${d.description}`
    );
    if (conflicts.length > 0) continue;

    if (maxPrice !== null && d.price > maxPrice) continue;
    if (spice && !d.spiceLevel.toLowerCase().includes(spice)) continue;
    if (
      search &&
      !d.name.toLowerCase().includes(search) &&
      !d.category.toLowerCase().includes(search)
    ) {
      continue;
    }

    dishes.push({
      dishId: d.dishId,
      name: d.name,
      category: d.category,
      price: d.price,
      discountPercent: d.discountPercent || 0,
      diet: d.diet,
      isJainFriendly: d.isJainFriendly,
      spiceLevel: d.spiceLevel,
      allergens: d.allergens,
      prepTimeMinutes: d.prepTimeMinutes,
      etaMinutes: d.etaMinutes || calculateEtaMinutes(d.prepTimeMinutes, restaurant.distanceKm),
      rating: d.rating,
      photo: d.photo || d.imageUrl || d.image || "",
      imageUrl: d.imageUrl || d.image || d.photo || "",
      description: sanitizeUntrustedText(d.description)
    });
  }

  return {
    restaurant: {
      restaurantId: restaurant.restaurantId,
      name: restaurant.name,
      city: restaurant.city,
      rating: restaurant.rating,
      isOpen: restaurant.isOpen,
      etaMinutes: calculateEtaMinutes(restaurant.basePrepMinutes, restaurant.distanceKm),
      description: sanitizeUntrustedText(restaurant.description)
    },
    count: dishes.length,
    dishes: dishes.slice(0, 30)
  };
}

export async function addToCart(user, args = {}) {
  const quantity = Math.max(1, Math.min(20, Number(args.quantity) || 1));
  const dishId = String(args.dishId || "").trim();
  let dish = await Dish.findOne({ dishId }).lean();
  if (
    !dish &&
    PRESET_BIRYANI_DISH_IDS.has(dishId) &&
    String(args.name || "").trim() &&
    Number.isFinite(Number(args.price)) && Number(args.price) > 0 &&
    ["veg", "nonveg", "eggetarian"].includes(String(args.diet || "").toLowerCase())
  ) {
    const restaurantId = String(args.restaurantId || "R021").trim() || "R021";
    const diet = String(args.diet).toLowerCase();
    dish = await Dish.findOneAndUpdate(
      { dishId },
      {
        $setOnInsert: {
          dishId,
          restaurantId,
          name: String(args.name).trim(),
          category: "Biryani & Rice",
          price: Number(args.price),
          discountPercent: Math.max(0, Math.min(100, Number(args.discountPercent) || 0)),
          diet,
          spiceLevel: String(args.spiceLevel || "medium"),
          allergens: Array.isArray(args.allergens) ? args.allergens.map(String) : [],
          etaMinutes: Number(args.etaMinutes) || 25,
          prepTimeMinutes: Number(args.prepTimeMinutes || args.etaMinutes) || 20,
          available: true,
          photo: String(args.photo || "")
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
  }
  if (!dish) {
    return { ok: false, error: "Dish not found" };
  }

  const restaurant = await Restaurant.findOne({ restaurantId: dish.restaurantId }).lean();
  if (!restaurant) {
    return { ok: false, error: "Restaurant not found for dish" };
  }
  if (!restaurant.isOpen) {
    return {
      ok: false,
      code: "RESTAURANT_CLOSED",
      error: `${restaurant.name} is currently closed and cannot accept orders.`
    };
  }

  const profileDiet = String(user?.diet || "").toLowerCase();
  const isConfirmedNonVeg =
    ["veg", "jain"].includes(profileDiet) &&
    String(dish.diet || "").toLowerCase() === "nonveg" &&
    args.confirmNonVeg === true;
  if (
    ["veg", "jain"].includes(profileDiet) &&
    String(dish.diet || "").toLowerCase() === "nonveg" &&
    !isConfirmedNonVeg
  ) {
    const dietLabel = profileDiet === "jain" ? "Jain" : "Veg";
    return {
      ok: false,
      requiresNonVegConfirmation: true,
      error: `Your profile is set to ${dietLabel}. Are you sure you want to add this Non-Veg item?`
    };
  }

  const check = validateDishForUser(user, dish);
  if (!check.ok && !(isConfirmedNonVeg && check.code === "DIET_VIOLATION")) {
    return { ok: false, code: check.code, error: check.message };
  }

  let cart = await Cart.findOne({ userId: user._id });
  if (!cart) {
    cart = new Cart({
      userId: user._id,
      restaurantId: restaurant.restaurantId,
      restaurantName: restaurant.name,
      items: []
    });
  }

  const existing = cart.items.find((i) => i.dishId === dish.dishId);
  const originalPrice = Number(dish.price ?? args.originalPrice ?? args.price) || 0;
  const discountPercent = Math.max(0, Math.min(100, Number(dish.discountPercent ?? args.discountPercent) || 0));
  const finalUnitPrice = getDiscountedPrice(originalPrice, discountPercent);
  if (existing) {
    existing.quantity += quantity;
    existing.nonVegConfirmed = existing.nonVegConfirmed || isConfirmedNonVeg;
    existing.price = finalUnitPrice;
    existing.originalPrice = originalPrice;
    existing.discountPercent = discountPercent;
  } else {
    cart.items.push({
      dishId: dish.dishId,
      restaurantId: restaurant.restaurantId,
      restaurantName: restaurant.name,
      name: dish.name,
      price: finalUnitPrice,
      originalPrice,
      discountPercent,
      quantity,
      diet: dish.diet,
      spiceLevel: dish.spiceLevel || "",
      allergens: dish.allergens,
      imageUrl: dish.imageUrl || dish.image || dish.photo || "",
      prepTimeMinutes: dish.prepTimeMinutes,
      nonVegConfirmed: isConfirmedNonVeg
    });
  }

  const restaurantSummary = await getCartRestaurantSummary(cart.items, restaurant);
  cart.restaurantId = restaurantSummary.restaurantId;
  cart.restaurantName = restaurantSummary.restaurantName;
  await cart.save();
  return { ok: true, cart: await viewCart(user) };
}

async function getCartRestaurantSummary(items, fallbackRestaurant = null) {
  const missingDishIds = items.filter((item) => !item.restaurantId).map((item) => item.dishId);
  const legacyDishes = missingDishIds.length
    ? await Dish.find({ dishId: { $in: missingDishIds } }).select("dishId restaurantId").lean()
    : [];
  const dishRestaurantIds = new Map(legacyDishes.map((dish) => [dish.dishId, dish.restaurantId]));
  const restaurantIds = [
    ...new Set(
      items
        .map((item) => item.restaurantId || dishRestaurantIds.get(item.dishId))
        .filter(Boolean)
    )
  ];
  if (fallbackRestaurant?.restaurantId && !restaurantIds.includes(fallbackRestaurant.restaurantId)) {
    restaurantIds.push(fallbackRestaurant.restaurantId);
  }

  const restaurants = restaurantIds.length
    ? await Restaurant.find({ restaurantId: { $in: restaurantIds } }).lean()
    : [];
  const firstRestaurantId = restaurantIds[0] || fallbackRestaurant?.restaurantId || null;
  const firstRestaurant = restaurants.find((entry) => entry.restaurantId === firstRestaurantId);

  return {
    restaurantId: firstRestaurantId,
    restaurantName:
      restaurantIds.length > 1
        ? "Multiple Hotels"
        : firstRestaurant?.name || fallbackRestaurant?.name || null,
    restaurant: firstRestaurant || fallbackRestaurant
  };
}

export async function viewCart(user) {
  const cart = await Cart.findOne({ userId: user._id }).lean();
  if (!cart || cart.items.length === 0) {
    return {
      restaurantId: null,
      restaurantName: null,
      restaurantRating: null,
      items: [],
      itemTotal: 0,
      deliveryFee: 0,
      taxes: 0,
      totalAmount: 0,
      etaMinutes: 0,
      checks: null
    };
  }

  const restaurantSummary = await getCartRestaurantSummary(cart.items);
  const restaurant = restaurantSummary.restaurant;
  const itemTotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = itemTotal > 0 ? 25 : 0;
  const taxes = itemTotal > 0 ? 10 : 0;
  const totalAmount = itemTotal + deliveryFee + taxes;
  const maxPrep = cart.items.reduce((m, item) => Math.max(m, item.prepTimeMinutes || 15), 15);
  const etaMinutes = calculateEtaMinutes(maxPrep, restaurant?.distanceKm || 3.0);
  const budgetLimit = Number(user?.budget) || 300;

  return {
    restaurantId: restaurantSummary.restaurantId || cart.restaurantId,
    restaurantName: restaurantSummary.restaurantName || cart.restaurantName,
    restaurantRating: restaurant?.rating ?? 4.6,
    items: cart.items,
    itemTotal,
    deliveryFee,
    taxes,
    totalAmount,
    etaMinutes,
    checks: {
      dietOk: cart.items.every(
        (item) =>
          isDietAllowed(user?.diet || "veg", item.diet, item.isJainFriendly) ||
          (item.nonVegConfirmed &&
            ["veg", "jain"].includes(String(user?.diet || "").toLowerCase()) &&
            String(item.diet || "").toLowerCase() === "nonveg")
      ),
      allergenOk: cart.items.every(
        (item) => findAllergenConflicts(user?.allergens || [], item.allergens || [], item.name).length === 0
      ),
      etaOk: etaMinutes <= 30,
      budgetOk: totalAmount <= budgetLimit,
      budgetLimit
    }
  };
}

export async function previewOrder(user, args = {}) {
  const summary = await viewCart(user);
  if (summary.items.length === 0) {
    return { ok: false, error: "Cart is empty" };
  }

  const restaurant = await Restaurant.findOne({ restaurantId: summary.restaurantId }).lean();
  if (!restaurant || !restaurant.isOpen) {
    return {
      ok: false,
      code: "RESTAURANT_CLOSED",
      error: `${summary.restaurantName || "Restaurant"} is currently closed.`
    };
  }

  for (const item of summary.items) {
    const check = validateDishForUser(user, item);
    const confirmedNonVeg =
      check.code === "DIET_VIOLATION" &&
      item.nonVegConfirmed &&
      ["veg", "jain"].includes(String(user?.diet || "").toLowerCase()) &&
      String(item.diet || "").toLowerCase() === "nonveg";
    if (!check.ok && !confirmedNonVeg) {
      return { ok: false, code: check.code, error: check.message };
    }
  }

  const highValue = requiresHighValueReconfirmation(summary.totalAmount);
  const confirmationId = `conf_${crypto.randomBytes(6).toString("hex")}`;
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await Confirmation.create({
    confirmationId,
    userId: user._id,
    restaurantId: summary.restaurantId,
    restaurantName: summary.restaurantName,
    items: summary.items,
    itemTotal: summary.itemTotal,
    deliveryFee: summary.deliveryFee,
    totalAmount: summary.totalAmount,
    etaMinutes: summary.etaMinutes,
    requiresReconfirmation: highValue,
    reconfirmed: Boolean(args.reconfirmHighValue),
    expiresAt
  });

  return {
    ok: true,
    confirmationId,
    expiresAt: expiresAt.toISOString(),
    ...summary,
    requiresReconfirmation: highValue,
    note: highValue
      ? "Order exceeds ₹2,000. Ask the user to confirm again and pass reconfirmHighValue: true when placing the order."
      : "Show this preview to the user and wait for explicit 'yes' before calling place_order."
  };
}

export async function placeOrder(user, args = {}) {
  const confirmationId = String(args.confirmationId || "").trim();
  if (!confirmationId) {
    return {
      ok: false,
      code: "MISSING_CONFIRMATION",
      error: "A valid confirmationId from preview_order is required."
    };
  }

  const conf = await Confirmation.findOne({ confirmationId, userId: user._id });
  if (!conf) {
    return { ok: false, code: "INVALID_CONFIRMATION", error: "Confirmation ID not found." };
  }
  if (conf.used) {
    return { ok: false, code: "CONFIRMATION_USED", error: "Confirmation ID was already used." };
  }
  if (conf.expiresAt.getTime() < Date.now()) {
    return { ok: false, code: "CONFIRMATION_EXPIRED", error: "Confirmation ID has expired." };
  }

  const restaurant = await Restaurant.findOne({ restaurantId: conf.restaurantId }).lean();
  if (!restaurant || !restaurant.isOpen) {
    return { ok: false, code: "RESTAURANT_CLOSED", error: "Restaurant is closed." };
  }

  if (conf.requiresReconfirmation && !conf.reconfirmed && !args.reconfirmHighValue) {
    return {
      ok: false,
      code: "RECONFIRMATION_REQUIRED",
      error: "Order exceeds ₹2,000. Explicit re-confirmation (reconfirmHighValue: true) is required."
    };
  }

  const orderId = `ord_${crypto.randomBytes(5).toString("hex")}`;
  const paymentMethod = ["COD", "UPI_QR", "CARD"].includes(String(args.paymentMethod || "").toUpperCase())
    ? String(args.paymentMethod).toUpperCase()
    : "COD";
  const paymentStatus = ["PENDING", "PAID", "REFUND_INITIATED"].includes(String(args.paymentStatus || "").toUpperCase())
    ? String(args.paymentStatus).toUpperCase()
    : "PENDING";
  const finalAmount = Number(args.finalAmount);
  const orderTotal = Number.isFinite(finalAmount) && finalAmount >= 0 ? finalAmount : conf.totalAmount;
  const order = await Order.create({
    orderId,
    userId: user._id,
    restaurantId: conf.restaurantId,
    restaurantName: conf.restaurantName,
    items: conf.items,
    totalAmount: orderTotal,
    paymentMethod,
    paymentStatus,
    paymentId: String(args.paymentId || ""),
    etaMinutes: conf.etaMinutes,
    status: "PLACED",
    statusHistory: [{ status: "PLACED", timestamp: new Date() }]
  });

  conf.used = true;
  await conf.save();

  await Cart.findOneAndUpdate(
    { userId: user._id },
    { $set: { restaurantId: null, restaurantName: null, items: [] } }
  );

  orderEvents.emit(`order:${orderId}`, {
    orderId: order.orderId,
    status: order.status,
    etaMinutes: order.etaMinutes,
    restaurantName: order.restaurantName,
    timestamp: new Date().toISOString()
  });

  startOrderSimulator(orderId);

  return {
    ok: true,
    orderId: order.orderId,
    status: order.status,
    restaurantName: order.restaurantName,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paymentId: order.paymentId,
    etaMinutes: order.etaMinutes,
    items: order.items
  };
}

export async function trackOrder(user, args = {}) {
  const order = await Order.findOne({
    orderId: String(args.orderId || ""),
    userId: user._id
  }).lean();

  if (!order) {
    return { ok: false, error: "Order not found" };
  }

  return {
    ok: true,
    orderId: order.orderId,
    restaurantName: order.restaurantName,
    status: order.status,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paymentId: order.paymentId,
    etaMinutes: order.etaMinutes,
    items: order.items,
    statusHistory: order.statusHistory
  };
}

export async function cancelOrder(user, args = {}) {
  const order = await Order.findOne({
    orderId: String(args.orderId || ""),
    userId: user._id
  });

  if (!order) {
    return { ok: false, error: "Order not found" };
  }
  if (order.status === "DELIVERED") {
    return { ok: false, error: "Delivered orders cannot be cancelled." };
  }

  order.status = "CANCELLED";
  order.statusHistory.push({ status: "CANCELLED", timestamp: new Date() });
  await order.save();

  const timer = activeTimers.get(order.orderId);
  if (timer) {
    clearInterval(timer);
    activeTimers.delete(order.orderId);
  }

  orderEvents.emit(`order:${order.orderId}`, {
    orderId: order.orderId,
    status: "CANCELLED",
    etaMinutes: order.etaMinutes,
    restaurantName: order.restaurantName,
    timestamp: new Date().toISOString()
  });

  return { ok: true, orderId: order.orderId, status: order.status };
}
