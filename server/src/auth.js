import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "./models.js";

const router = express.Router();

function toTenDigitMobile(value) {
  return String(value || "").replace(/\D/g, "").slice(-10);
}

function getJwtSecret() {
  return process.env.JWT_SECRET || "twiggy_genie_dev_secret_key";
}

function serializeUser(user) {
  const mobile = toTenDigitMobile(user.mobile || user.phone || user.phoneNumber || "");
  return {
    _id: user._id,
    id: user._id,
    name: user.name,
    phone: mobile,
    mobile,
    email: user.email,
    city: user.city || "Navi Mumbai",
    address: user.address || "Kopar Khairane, Navi Mumbai",
    diet: user.diet || "veg",
    allergens: Array.isArray(user.allergens) ? user.allergens : [],
    budget: Number(user.budget) || 300
  };
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = String(req.headers.authorization || "");
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return res.status(401).json({ error: "Authorization token required" });
    }
    const decoded = jwt.verify(token, getJwtSecret());
    const userId = decoded.userId || decoded.id || decoded._id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

router.post("/auth/signup", async (req, res) => {
  try {
    const {
      name,
      phone = "",
      mobile = "",
      phoneNumber = "",
      email,
      password,
      city = "Navi Mumbai",
      address = "Kopar Khairane, Navi Mumbai",
      diet = "veg",
      allergens = [],
      budget = 300
    } = req.body || {};

    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();
    if (!name || !cleanEmail || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const cleanMobile = toTenDigitMobile(phone || mobile || phoneNumber);
    const cleanAllergens = Array.isArray(allergens)
      ? allergens.map((a) => String(a).trim().toLowerCase()).filter(Boolean)
      : String(allergens || "")
          .split(",")
          .map((a) => a.trim().toLowerCase())
          .filter(Boolean);

    const user = await User.create({
      name: String(name).trim(),
      phone: cleanMobile,
      mobile: cleanMobile,
      email: cleanEmail,
      passwordHash,
      password: passwordHash,
      city: String(city).trim() || "Navi Mumbai",
      address: String(address).trim() || "Kopar Khairane, Navi Mumbai",
      diet: String(diet).trim() || "veg",
      allergens: cleanAllergens,
      budget: Number(budget) || 300
    });

    const token = jwt.sign({ userId: String(user._id) }, getJwtSecret(), {
      expiresIn: "30d"
    });

    return res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Signup failed" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const cleanEmail = String(req.body?.email || "")
      .trim()
      .toLowerCase();
    const rawPassword = String(req.body?.password || "");

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const storedHash = user.passwordHash || user.password || "";
    const ok = storedHash.startsWith("$2")
      ? await bcrypt.compare(rawPassword, storedHash)
      : rawPassword === storedHash;

    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const cleanMobile = toTenDigitMobile(user.mobile || user.phone || user.phoneNumber || "");
    if (user.phone !== cleanMobile || user.mobile !== cleanMobile) {
      user.phone = cleanMobile;
      user.mobile = cleanMobile;
      await user.save();
    }

    const token = jwt.sign({ userId: String(user._id) }, getJwtSecret(), {
      expiresIn: "30d"
    });

    return res.json({ token, user: serializeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Login failed" });
  }
});

router.get("/profile", requireAuth, async (req, res) => {
  return res.json({ user: serializeUser(req.user) });
});

router.put("/profile", requireAuth, async (req, res) => {
  try {
    const allowed = ["name", "city", "address", "diet", "budget"];
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        req.user[key] = key === "budget" ? Number(req.body[key]) || 300 : String(req.body[key]).trim();
      }
    }
    if (req.body?.phone !== undefined || req.body?.mobile !== undefined || req.body?.phoneNumber !== undefined) {
      const cleanMobile = toTenDigitMobile(req.body.phone || req.body.mobile || req.body.phoneNumber);
      req.user.phone = cleanMobile;
      req.user.mobile = cleanMobile;
    }
    if (Array.isArray(req.body?.allergens)) {
      req.user.allergens = req.body.allergens
        .map((a) => String(a).trim().toLowerCase())
        .filter(Boolean);
    }
    await req.user.save();
    return res.json({ user: serializeUser(req.user) });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Profile update failed" });
  }
});

export default router;
