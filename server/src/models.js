import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, default: "Twiggy User" },
    phone: { type: String, default: "" },
    mobile: {
      type: String,
      default: function defaultMobile() {
        return this.phone || "";
      }
    },
    email: { type: String, sparse: true, unique: true },
    passwordHash: { type: String },
    address: { type: String, default: "Indiranagar, Bengaluru" },
    city: { type: String, default: "Bengaluru" },
    diet: {
      type: String,
      enum: ["veg", "jain", "eggetarian", "nonveg"],
      default: "veg"
    },
    allergens: { type: [String], default: [] },
    budget: { type: Number, default: 500 },
    isEvalUser: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const restaurantSchema = new mongoose.Schema(
  {
    restaurantId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    city: { type: String, required: true, index: true },
    cuisines: { type: [String], default: [] },
    rating: { type: Number, default: 4.0 },
    isOpen: { type: Boolean, default: true },
    distanceKm: { type: Number, default: 3.0 },
    basePrepMinutes: { type: Number, default: 18 },
    description: { type: String, default: "" },
    raw: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

const dishSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true, unique: true, index: true },
    restaurantId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    category: { type: String, default: "Main Course" },
    price: { type: Number, required: true },
    discountPercent: { type: Number, default: 0 },
    diet: {
      type: String,
      enum: ["veg", "jain", "eggetarian", "nonveg"],
      default: "veg"
    },
    isJainFriendly: { type: Boolean, default: false },
    spiceLevel: { type: String, default: "medium" },
    allergens: { type: [String], default: [] },
    etaMinutes: { type: Number, default: 25 },
    available: { type: Boolean, default: true },
    photo: { type: String, default: "" },
    prepTimeMinutes: { type: Number, default: 15 },
    rating: { type: Number, default: 4.0 },
    imageUrl: { type: String, default: "" },
    description: { type: String, default: "" },
    raw: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

const cartItemSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true },
    restaurantId: { type: String, default: null },
    restaurantName: { type: String, default: "" },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    diet: { type: String, required: true },
    spiceLevel: { type: String, default: "" },
    allergens: { type: [String], default: [] },
    imageUrl: { type: String, default: "" },
    prepTimeMinutes: { type: Number, default: 15 },
    nonVegConfirmed: { type: Boolean, default: false }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    restaurantId: { type: String, default: null },
    restaurantName: { type: String, default: null },
    items: { type: [cartItemSchema], default: [] }
  },
  { timestamps: true }
);

const confirmationSchema = new mongoose.Schema(
  {
    confirmationId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    restaurantId: { type: String, required: true },
    restaurantName: { type: String, required: true },
    items: { type: [cartItemSchema], required: true },
    itemTotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    etaMinutes: { type: Number, required: true },
    requiresReconfirmation: { type: Boolean, default: false },
    reconfirmed: { type: Boolean, default: false },
    used: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    restaurantId: { type: String, required: true },
    restaurantName: { type: String, required: true },
    items: { type: [cartItemSchema], required: true },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["COD", "UPI_QR", "CARD"], default: "COD" },
    paymentStatus: { type: String, enum: ["PENDING", "PAID", "REFUND_INITIATED"], default: "PENDING" },
    paymentId: { type: String, default: "" },
    etaMinutes: { type: Number, required: true },
    status: {
      type: String,
      enum: ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
      default: "PLACED"
    },
    statusHistory: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const Restaurant = mongoose.model("Restaurant", restaurantSchema);
export const Dish = mongoose.model("Dish", dishSchema);
export const Cart = mongoose.model("Cart", cartSchema);
export const Confirmation = mongoose.model("Confirmation", confirmationSchema);
export const Order = mongoose.model("Order", orderSchema);
