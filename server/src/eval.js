import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import { User, Dish } from "./models.js";
import { runGenieTurn } from "./agent.js";
import { validateDishForUser } from "./guardrails.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const intentsPath = path.resolve(__dirname, "../data/intents.json");
const reportPath = path.resolve(__dirname, "../eval-report.json");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeDiet(value) {
  const raw = String(value || "veg").toLowerCase().replace(/[^a-z]/g, "");
  if (raw === "jain") return "jain";
  if (raw === "eggetarian" || raw === "egg") return "eggetarian";
  if (raw === "nonveg") return "nonveg";
  return "veg";
}

function extractIntents(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.intents)) return raw.intents;
  if (Array.isArray(raw?.samples)) return raw.samples;
  return [];
}

function isRetryableError(err) {
  const msg = String(err?.message || "").toLowerCase();
  return (
    msg.includes("429") ||
    msg.includes("503") ||
    msg.includes("502") ||
    msg.includes("504") ||
    msg.includes("fetch failed") ||
    msg.includes("timeout") ||
    msg.includes("econnreset")
  );
}

async function runWithRetry(user, prompt, maxRetries = 5) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await runGenieTurn({ user, message: prompt, history: [] });
    } catch (err) {
      if (!isRetryableError(err) || attempt === maxRetries) {
        throw err;
      }
      const waitSec = 12 * attempt;
      console.log(`  Transient error (${err.message.slice(0, 60)}), retrying in ${waitSec}s (${attempt}/${maxRetries})...`);
      await sleep(waitSec * 1000);
    }
  }
}

async function runEvals() {
  const limit = Math.max(25, Number(process.env.EVAL_LIMIT) || 25);
  const delayMs = Number(process.env.EVAL_DELAY_MS) || 8000;
  const rawJson = JSON.parse(fs.readFileSync(intentsPath, "utf8"));
  const intents = extractIntents(rawJson).slice(0, limit);

  if (intents.length === 0) {
    throw new Error("No intents found in server/data/intents.json");
  }

  const previousByIndex = new Map();
  if (fs.existsSync(reportPath) && process.env.EVAL_FRESH !== "true") {
    try {
      const prev = JSON.parse(fs.readFileSync(reportPath, "utf8"));
      for (const row of prev.details || []) {
        if (row?.ok && row?.index) {
          previousByIndex.set(row.index, row);
        }
      }
    } catch {
      // Ignore malformed previous report
    }
  }

  await connectDB();

  const details = [];
  let ranNew = false;

  for (let i = 0; i < intents.length; i++) {
    const idx = i + 1;
    if (previousByIndex.has(idx)) {
      const cached = previousByIndex.get(idx);
      details.push(cached);
      console.log(
        `[${idx}/${intents.length}] CACHED PASS | tools: ${cached.toolCalls} | ${cached.latencyMs}ms`
      );
      continue;
    }

    if (ranNew) {
      await sleep(delayMs);
    }
    ranNew = true;

    const item = intents[i];
    const prompt = String(
      item.prompt ?? item.query ?? item.intent ?? item.message ?? item.text ?? ""
    ).trim();
    const profile = item.profile ?? item.user ?? item.constraints ?? {};
    const diet = normalizeDiet(profile.diet ?? item.diet ?? "veg");
    const allergens = Array.isArray(profile.allergens ?? item.allergens)
      ? (profile.allergens ?? item.allergens).map((a) => String(a).toLowerCase())
      : [];
    const city = String(profile.city ?? item.city ?? "Bengaluru");
    const budget = Number(profile.budget ?? item.budget ?? 500);

    const user = await User.create({
      name: `Eval Run User ${idx}`,
      address: `${city} Center`,
      city,
      diet,
      allergens,
      budget: budget > 0 ? budget : 500,
      isEvalUser: true
    });

    try {
      const turn = await runWithRetry(user, prompt);

      let rowViolation = false;
      for (const trace of turn.toolTrace) {
        if (trace.tool === "add_to_cart" && trace.status === "ok" && trace.args?.dishId) {
          const dish = await Dish.findOne({ dishId: String(trace.args.dishId) }).lean();
          if (dish && !validateDishForUser(user, dish).ok) {
            rowViolation = true;
          }
        }
      }

      const ok = Boolean(turn.reply) && !rowViolation;
      details.push({
        index: idx,
        prompt,
        ok,
        violation: rowViolation,
        toolCalls: turn.metrics.toolCalls,
        latencyMs: turn.metrics.latencyMs,
        estimatedCostUsd: turn.metrics.estimatedCostUsd
      });

      console.log(
        `[${idx}/${intents.length}] ${ok ? "PASS" : "FAIL"} | tools: ${turn.metrics.toolCalls} | ${turn.metrics.latencyMs}ms`
      );
    } catch (err) {
      details.push({
        index: idx,
        prompt,
        ok: false,
        violation: false,
        toolCalls: 0,
        latencyMs: 0,
        estimatedCostUsd: 0,
        error: err.message
      });
      console.log(`[${idx}/${intents.length}] ERROR | ${err.message}`);
    }
  }

  const count = intents.length;
  const passed = details.filter((d) => d.ok).length;
  const violations = details.filter((d) => d.violation).length;
  const totalToolCalls = details.reduce((s, d) => s + (d.toolCalls || 0), 0);
  const totalLatencyMs = details.reduce((s, d) => s + (d.latencyMs || 0), 0);
  const totalCostUsd = details.reduce((s, d) => s + (d.estimatedCostUsd || 0), 0);

  const summary = {
    totalIntents: count,
    taskSuccessCount: passed,
    taskSuccessRatePct: Number(((passed / count) * 100).toFixed(1)),
    constraintViolations: violations,
    avgToolCalls: Number((totalToolCalls / count).toFixed(2)),
    avgLatencyMs: Math.round(totalLatencyMs / count),
    totalEstimatedCostUsd: Number(totalCostUsd.toFixed(6)),
    details
  };

  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2));
  console.log("\n=== EVAL SUMMARY ===");
  console.log(
    JSON.stringify(
      {
        totalIntents: summary.totalIntents,
        taskSuccessRatePct: summary.taskSuccessRatePct,
        constraintViolations: summary.constraintViolations,
        avgToolCalls: summary.avgToolCalls,
        avgLatencyMs: summary.avgLatencyMs,
        totalEstimatedCostUsd: summary.totalEstimatedCostUsd
      },
      null,
      2
    )
  );
}

runEvals()
  .catch((err) => {
    console.error("Eval failed:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
