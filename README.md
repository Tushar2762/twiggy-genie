# Twiggy Genie — AI Food Assistant with MCP

Twiggy Genie is a full-stack multi-turn AI food ordering assistant built with React, Vite, Node.js, Express, MongoDB, and the Model Context Protocol (MCP).

## Live Links

- **Frontend (Vercel):** https://vercel.app
- **Backend API & MCP (Render):** https://onrender.com
- **Health Check:** https://onrender.com

## Tech Stack

- **Frontend:** React, Vite, CSS (responsive desktop and mobile layout), Web Speech API voice input
- **Backend:** Node.js, Express, JWT Authentication, Server-Sent Events (SSE), Model Context Protocol (`/mcp`)
- **Database:** MongoDB (Mongoose models and seed scripts)
- **AI Layer:** Gemini API with automatic retry and MongoDB menu fallback

## Key Features

- **MCP Tool Integration (`/mcp`):** Supports `search_restaurants`, `get_menu`, `add_to_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, and `cancel_order` with live JSON tool traces in chat.
- **Diet & Guardrail Rules:** User profiles (`veg`, `jain`, `eggetarian`, `nonveg`), allergy and budget checks, strict `veg` filtering, profile-aware `biryani` results (Veg Pulav options for `veg`/`jain`; Veg Pulav + Chicken + Mutton + Egg Biryani for `nonveg`), and in-chat confirmation (`Yes, Add` / `Cancel`) before adding Non-Veg items on `veg`/`jain` profiles.
- **Category Cards, Offers & Coupons:** Distinct local dish photos under `frontend/public/imag` across Sweets, Street Food, Momos, Pav Bhaji, Pizza, Burger, Paneer, Roti, Misal, Kolhapuri, South Indian, Biryani, Egg Biryani, and Non-Veg categories, with discount badges (`15% OFF`, `20% OFF`) and promo codes (`GENIE50`, `NAVI100`, `FREEDEL`).
- **Multi-Hotel Live Cart & Previous Orders:** Combine items from multiple restaurants in one cart, clear stale cart items on refresh, and reorder from `Previous Orders`.
- **Live Order Tracking & Support:** Real-time SSE progress (`PLACED` -> `ACCEPTED` -> `PREPARING` -> `OUT_FOR_DELIVERY` -> `DELIVERED`), SVG route map, 4-digit delivery OTP verification, on-demand delivery partner name and contact lookup once `OUT_FOR_DELIVERY`, and `Order Not Received` ticket inquiry (`Instant Redelivery` / `Full Refund`).
- **Voice Mic Input & Profile Sync:** Live speech-to-text typing into the chat input box with spoken food keyword normalization and automatic 10-digit mobile number sync from the user profile.

## Project Structure

```text
twiggy-genie/
├── frontend/
│   ├── public/imag/       # Local dish images served at /imag/*
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── vercel.json        # Proxy rewrites for /api/* and /mcp to Render
│   └── package.json
└── server/
    ├── data/
    ├── src/
    │   ├── add-dishes.js
    │   ├── agent.js
    │   ├── auth.js
    │   ├── commerce.js
    │   ├── db.js
    │   ├── guardrails.js
    │   ├── index.js
    │   ├── mcp.js
    │   ├── models.js
    │   └── seed.js
    └── package.json
```

## Run Locally

### 1. Configure Environment Variables

Create `server/.env` with your own values (never commit `.env` files):

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
ORDER_STEP_INTERVAL_MS=30000
```

### 2. Start Backend

```bash
cd server
npm install
node src/add-dishes.js
npm start
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
