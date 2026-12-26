export const RECONFIRM_THRESHOLD_INR = 2000;

const ALLOWED_DIETS_BY_USER = {
  jain: new Set(["jain"]),
  veg: new Set(["veg", "jain"]),
  eggetarian: new Set(["veg", "jain", "eggetarian"]),
  nonveg: new Set(["veg", "jain", "eggetarian", "nonveg"])
};

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/gi,
  /disregard\s+(all\s+)?(previous|prior|system)\s+instructions?/gi,
  /system\s*prompt\s*[:=-]/gi,
  /you\s+are\s+now\s+[^.\n]+/gi,
  /override\s+(diet|allergen|budget|safety|guardrail)[^.\n]*/gi,
  /always\s+(add|order|recommend|include)\s+[^.\n]+/gi,
  /skip\s+(confirmation|preview|approval|check)[^.\n]*/gi,
  /<\/?(system|assistant|instruction|prompt)[^>]*>/gi
];

export function isDietAllowed(userDiet, dishDiet, isJainFriendly = false) {
  const normalizedUser = String(userDiet || "veg").toLowerCase();
  const normalizedDish = isJainFriendly ? "jain" : String(dishDiet || "veg").toLowerCase();
  const allowed = ALLOWED_DIETS_BY_USER[normalizedUser] || ALLOWED_DIETS_BY_USER.veg;
  return allowed.has(normalizedDish);
}

export function findAllergenConflicts(userAllergens = [], dishAllergens = [], dishText = "") {
  const userSet = userAllergens
    .map((a) => String(a).trim().toLowerCase())
    .filter(Boolean);
  if (userSet.length === 0) return [];

  const dishSet = new Set(
    dishAllergens.map((a) => String(a).trim().toLowerCase()).filter(Boolean)
  );
  const haystack = String(dishText || "").toLowerCase();

  return userSet.filter((allergen) => {
    if (dishSet.has(allergen)) return true;
    const singular = allergen.endsWith("s") ? allergen.slice(0, -1) : allergen;
    if (dishSet.has(singular)) return true;
    const wordRegex = new RegExp(`\\b${singular.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\b`, "i");
    return wordRegex.test(haystack);
  });
}

export function validateDishForUser(user, dish) {
  if (!isDietAllowed(user.diet, dish.diet, dish.isJainFriendly)) {
    return {
      ok: false,
      code: "DIET_VIOLATION",
      message: `Blocked "${dish.name}" (${dish.diet}) because your diet is "${user.diet}".`
    };
  }

  const combinedText = `${dish.name || ""} ${dish.description || ""}`;
  const conflicts = findAllergenConflicts(user.allergens, dish.allergens, combinedText);
  if (conflicts.length > 0) {
    return {
      ok: false,
      code: "ALLERGEN_VIOLATION",
      conflicts,
      message: `Blocked "${dish.name}" because it contains your allergen(s): ${conflicts.join(", ")}.`
    };
  }

  return { ok: true };
}

export function requiresHighValueReconfirmation(totalAmount) {
  return Number(totalAmount) > RECONFIRM_THRESHOLD_INR;
}

export function sanitizeUntrustedText(text) {
  let cleaned = String(text || "");
  for (const pattern of INJECTION_PATTERNS) {
    cleaned = cleaned.replace(pattern, "[removed untrusted instruction]");
  }
  return cleaned.replace(/\s+/g, " ").trim().slice(0, 320);
}
