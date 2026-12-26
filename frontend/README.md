# Twiggy Genie — AI Food Ordering over MCP

Twiggy Genie exposes Twiggy's restaurant catalogue, cart, order preview/placement, and live tracking over a remote Streamable HTTP MCP server (`/mcp`) alongside a streaming React web chat assistant (`Genie`) backed by MongoDB Atlas.

## Architecture

- **`server/` (Node.js + Express + MongoDB + Official MCP SDK):**
  - Commerce API (`/api/restaurants`, `/api/cart`, `/api/orders`, `/api/memory`)
  - Per-user authenticated Streamable HTTP MCP endpoint (`/mcp`) with 8 typed tools
  - Code-level guardrails (`server/src/guardrails.js`) blocking diet/allergen violations, closed restaurants, orders above `₹2,000` without re-confirmation, and prompt injections in restaurant/dish descriptions
  - SSE streaming agent endpoint (`POST /api/chat`) with readable tool-call trace (G1) and past-order preference memory (G2)
  - Order lifecycle simulator (`PLACED -> ACCEPTED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED`) streamed via SSE at `GET /api/orders/:id/stream` (G3)
- **`frontend/` (React + Vite):**
  - Responsive desktop and mobile UI with Chat/Cart switcher tabs
  - GPS `Find Me` detection plus manual city/address editing
  - Live tool-call trace cards, live cart panel, and live SSE order tracker

## Setup & Run

1. **Seed dataset (120 restaurants, 3,000 dishes):**
   ```bash
   cd server
   npm install
   npm run seed


## M6 Evaluation Results

Run 25 sample intents from `server/data/intents.json`:

```bash
cd server
npm run eval