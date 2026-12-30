import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import authRouter, { requireAuth } from "./auth.js";
import { handleMcpRequest } from "./mcp.js";
import { runGenieTurn } from "./agent.js";
import {
  orderEvents,
  searchRestaurants,
  getMenu,
  addToCart,
  viewCart,
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder,
  getUserPreferenceMemory
} from "./commerce.js";
import { Cart, Order } from "./models.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const COUPONS = {
  GENIE50: { discount: 50, minTotal: 150, label: "Flat ₹50 OFF" },
  NAVI100: { discount: 100, minTotal: 350, label: "Flat ₹100 OFF" },
  FREEDEL: { discount: 35, minTotal: 99, label: "Free Delivery (₹35 OFF)" }
};

const sentReadySmsOrders = new Set();

function getOrderOtp(orderId = "") {
  let hash = 0;
  const text = String(orderId || "ord");
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return String(1000 + (hash % 9000));
}

function normalizeIndianPhone(rawPhone = "") {
  const cleaned = String(rawPhone || "").replace(/[^\d+]/g, "");
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  if (cleaned.startsWith("+") && digits.length >= 10) {
    return `+${digits}`;
  }
  return cleaned;
}

async function sendCustomerReadySms(phone, orderId, otp) {
  const formattedPhone = normalizeIndianPhone(phone);
  const deliveryOtp = otp || getOrderOtp(orderId);
  const smsBody = `Your order is ready and out for delivery (Order ${orderId}). Delivery OTP: ${deliveryOtp}`;
  const sid = String(process.env.TWILIO_ACCOUNT_SID || "").trim();
  const authToken = String(process.env.TWILIO_AUTH_TOKEN || "").trim();
  const from = String(process.env.TWILIO_FROM_NUMBER || "").trim();

  if (!formattedPhone) {
    return {
      to: "Missing phone",
      message: smsBody,
      otp: deliveryOtp,
      mode: "error",
      reason: "Enter a 10-digit mobile number"
    };
  }

  if (sid && authToken && from) {
    try {
      const creds = Buffer.from(`${sid}:${authToken}`).toString("base64");
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
      const body = new URLSearchParams({
        To: formattedPhone,
        From: from,
        Body: smsBody
      });
      const resp = await fetch(twilioUrl, {
        method: "POST",
        headers: {
          Authorization: `Basic ${creds}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body
      });
      const respData = await resp.json().catch(() => ({}));
      if (resp.ok) {
        console.log(`[TWILIO SMS SENT -> ${formattedPhone}] ${smsBody}`);
        return {
          to: formattedPhone,
          message: smsBody,
          otp: deliveryOtp,
          mode: "sent"
        };
      }
      const errReason = respData.message || `Twilio HTTP ${resp.status}`;
      console.error(`[TWILIO SMS FAILED -> ${formattedPhone}]`, errReason);
      return {
        to: formattedPhone,
        message: smsBody,
        otp: deliveryOtp,
        mode: "error",
        reason: errReason
      };
    } catch (err) {
      const causeDetail = [err?.cause?.code, err?.cause?.message].filter(Boolean).join(": ");
      const fullReason = causeDetail ? `${err.message} (${causeDetail})` : err.message;
      console.error(`[TWILIO NETWORK ERROR -> ${formattedPhone}]`, fullReason);
      return {
        to: formattedPhone,
        message: smsBody,
        otp: deliveryOtp,
        mode: "error",
        reason: fullReason
      };
    }
  }

  console.log(`[SMS NOT CONFIGURED -> ${formattedPhone}] ${smsBody}`);
  return {
    to: formattedPhone,
    message: smsBody,
    otp: deliveryOtp,
    mode: "missing_keys",
    reason: "Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER in server/.env"
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "twiggy-genie-server" });
});

app.use("/api", authRouter);

app.post("/mcp", requireAuth, handleMcpRequest);
app.get("/mcp", requireAuth, handleMcpRequest);
app.delete("/mcp", requireAuth, handleMcpRequest);

app.get("/api/restaurants", requireAuth, async (req, res) => {
  const result = await searchRestaurants(req.user, req.query);
  res.json(result);
});

app.get("/api/restaurants/:id/menu", requireAuth, async (req, res) => {
  const result = await getMenu(req.user, {
    ...req.query,
    restaurantId: req.params.id,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    vegOnly: req.query.vegOnly === "true"
  });
  res.status(result.error ? 404 : 200).json(result);
});

app.get("/api/cart", requireAuth, async (req, res) => {
  res.json(await viewCart(req.user));
});

app.post("/api/cart/items", requireAuth, async (req, res) => {
  const result = await addToCart(req.user, req.body);
  res.status(result.ok ? 200 : 400).json(result);
});

app.patch("/api/cart/items/:dishId", requireAuth, async (req, res) => {
  const dishId = String(req.params.dishId || "").trim();
  const nextQty = Math.floor(Number(req.body?.quantity));

  if (!Number.isFinite(nextQty)) {
    return res.status(400).json({ ok: false, error: "Valid quantity is required" });
  }

  const cartDoc = await Cart.findOne({ userId: req.user._id });
  if (!cartDoc) {
    return res.json({ ok: true, cart: await viewCart(req.user) });
  }

  const idx = (cartDoc.items || []).findIndex((item) => String(item.dishId) === dishId);
  if (idx === -1) {
    return res.status(404).json({ ok: false, error: "Item not found in cart" });
  }

  if (nextQty <= 0) {
    cartDoc.items.splice(idx, 1);
  } else {
    cartDoc.items[idx].quantity = Math.min(25, nextQty);
  }

  if (cartDoc.items.length === 0) {
    cartDoc.restaurantId = null;
    cartDoc.restaurantName = null;
  }

  await cartDoc.save();
  return res.json({ ok: true, cart: await viewCart(req.user) });
});

app.post("/api/cart/coupon", requireAuth, async (req, res) => {
  const code = String(req.body?.code || "")
    .trim()
    .toUpperCase();
  const rule = COUPONS[code];
  if (!rule) {
    return res.status(400).json({
      ok: false,
      error: "Invalid coupon. Try GENIE50, NAVI100, or FREEDEL."
    });
  }
  const cart = await viewCart(req.user);
  const currentTotal = Number(cart.totalAmount || 0);
  if (currentTotal < rule.minTotal) {
    return res.status(400).json({
      ok: false,
      error: `Minimum order ₹${rule.minTotal} required for ${code}.`
    });
  }
  return res.json({
    ok: true,
    coupon: { code, discount: rule.discount, label: rule.label }
  });
});

app.delete("/api/cart", requireAuth, async (req, res) => {
  await Cart.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { restaurantId: null, restaurantName: null, items: [] } }
  );
  res.json(await viewCart(req.user));
});

app.post("/api/orders/preview", requireAuth, async (req, res) => {
  const result = await previewOrder(req.user, req.body);
  res.status(result.ok ? 200 : 400).json(result);
});

app.post("/api/orders", requireAuth, async (req, res) => {
  const result = await placeOrder(req.user, req.body);
  if (result.ok && result.orderId) {
    result.deliveryOtp = getOrderOtp(result.orderId);
  }
  res.status(result.ok ? 201 : 400).json(result);
});

app.get("/api/orders", requireAuth, async (req, res) => {
  const orders = await Order.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  res.json({
    orders: orders.map((o) => ({
      ...o,
      deliveryOtp: getOrderOtp(o.orderId)
    }))
  });
});

app.delete("/api/orders/history", requireAuth, async (req, res) => {
  const result = await Order.deleteMany({
    userId: req.user._id,
    status: { $in: ["DELIVERED", "CANCELLED"] }
  });
  res.json({ ok: true, deletedCount: result.deletedCount || 0 });
});

app.get("/api/orders/:id", requireAuth, async (req, res) => {
  const result = await trackOrder(req.user, { orderId: req.params.id });
  if (result.ok) {
    result.deliveryOtp = getOrderOtp(req.params.id);
  }
  res.status(result.ok ? 200 : 404).json(result);
});

app.post("/api/orders/:id/resend-otp", requireAuth, async (req, res) => {
  const order = await Order.findOne({
    orderId: req.params.id,
    userId: req.user._id
  }).lean();
  if (!order) {
    return res.status(404).json({ ok: false, error: "Order not found" });
  }
  const deliveryOtp = getOrderOtp(order.orderId);
  const targetPhone = req.body?.phone || req.user.phone || "";
  const smsAlert = await sendCustomerReadySms(targetPhone, order.orderId, deliveryOtp);
  return res.json({ ok: smsAlert.mode === "sent", smsAlert });
});

app.post("/api/orders/:id/verify-otp", requireAuth, async (req, res) => {
  const order = await Order.findOne({
    orderId: req.params.id,
    userId: req.user._id
  });

  if (!order) {
    return res.status(404).json({ ok: false, error: "Order not found" });
  }

  const enteredOtp = String(req.body?.otp || "").trim();
  const expectedOtp = getOrderOtp(order.orderId);

  if (enteredOtp !== expectedOtp) {
    return res.status(400).json({
      ok: false,
      error: "Invalid OTP. Please enter the 4-digit delivery PIN sent to your phone."
    });
  }

  order.status = "DELIVERED";
  await order.save();

  const payload = {
    orderId: order.orderId,
    status: "DELIVERED",
    etaMinutes: 0,
    restaurantName: order.restaurantName,
    deliveryOtp: expectedOtp,
    otpVerified: true,
    timestamp: new Date().toISOString()
  };

  orderEvents.emit("order:" + order.orderId, payload);
  return res.json({ ok: true, order: payload });
});

app.post("/api/orders/:id/cancel", requireAuth, async (req, res) => {
  const result = await cancelOrder(req.user, { orderId: req.params.id });
  res.status(result.ok ? 200 : 400).json(result);
});

app.get("/api/memory", requireAuth, async (req, res) => {
  const memory = await getUserPreferenceMemory(req.user._id);
  res.json({ memory });
});

app.get("/api/orders/:id/stream", requireAuth, async (req, res) => {
  const order = await Order.findOne({
    orderId: req.params.id,
    userId: req.user._id
  }).lean();

  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }

  const deliveryOtp = getOrderOtp(order.orderId);
  const customerPhone = String(req.query.phone || req.user.phone || "").trim();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const sendUpdate = async (payload) => {
    const safeStatus =
      payload.status === "DELIVERED" && !payload.otpVerified
        ? "OUT_FOR_DELIVERY"
        : payload.status;

    let smsAlert = payload.smsAlert || null;
    if (safeStatus === "OUT_FOR_DELIVERY" && !sentReadySmsOrders.has(order.orderId)) {
      sentReadySmsOrders.add(order.orderId);
      smsAlert = await sendCustomerReadySms(customerPhone, order.orderId, deliveryOtp);
    }

    res.write("event: order_status\n");
    res.write(
      "data: " +
        JSON.stringify({
          ...payload,
          status: safeStatus,
          deliveryOtp,
          ...(smsAlert ? { smsAlert } : {})
        }) +
        "\n\n"
    );
  };

  sendUpdate({
    orderId: order.orderId,
    status: order.status,
    etaMinutes: order.etaMinutes,
    restaurantName: order.restaurantName,
    timestamp: new Date().toISOString()
  });

  const channel = "order:" + order.orderId;
  orderEvents.on(channel, sendUpdate);

  req.on("close", () => {
    orderEvents.off(channel, sendUpdate);
  });
});

app.post("/api/chat", requireAuth, async (req, res) => {
  const { message, history = [] } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const emit = (event, data) => {
    res.write("event: " + event + "\n");
    res.write("data: " + JSON.stringify(data) + "\n\n");
  };

  try {
    const turn = await runGenieTurn({
      user: req.user,
      message: String(message),
      history,
      onEvent: emit
    });

    const cart = await viewCart(req.user);
    emit("done", {
      reply: turn.reply,
      toolTrace: turn.toolTrace,
      placedOrderId: turn.placedOrderId,
      deliveryOtp: turn.placedOrderId ? getOrderOtp(turn.placedOrderId) : null,
      memory: turn.memory,
      metrics: turn.metrics,
      cart
    });
  } catch (err) {
    emit("error", { error: err.message });
  } finally {
    res.end();
  }
});

const port = Number(process.env.PORT) || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log("Twiggy Genie server running at http://localhost:" + port);
      console.log("MCP endpoint ready at http://localhost:" + port + "/mcp");
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
