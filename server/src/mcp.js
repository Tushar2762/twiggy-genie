import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import {
  searchRestaurants,
  getMenu,
  addToCart,
  viewCart,
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder
} from "./commerce.js";

function toToolResponse(data, isError = false) {
  return {
    isError,
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data
  };
}

export function createUserMcpServer(user) {
  const server = new McpServer({
    name: "twiggy-genie-mcp",
    version: "1.0.0"
  });

  server.registerTool(
    "search_restaurants",
    {
      description: "Search Twiggy restaurants by city, cuisine, rating, open status, or max delivery ETA in minutes.",
      inputSchema: {
        city: z.string().optional(),
        cuisine: z.string().optional(),
        query: z.string().optional(),
        minRating: z.number().min(0).max(5).optional(),
        maxEtaMinutes: z.number().positive().optional(),
        openOnly: z.boolean().optional()
      }
    },
    async (args) => {
      const result = await searchRestaurants(user, args);
      return toToolResponse(result);
    }
  );

  server.registerTool(
    "get_menu",
    {
      description: "Get a restaurant's menu automatically filtered by the authenticated user's diet and allergens.",
      inputSchema: {
        restaurantId: z.string().min(1),
        maxPrice: z.number().positive().optional(),
        spiceLevel: z.string().optional(),
        search: z.string().optional(),
        vegOnly: z.boolean().optional()
      }
    },
    async (args) => {
      const result = await getMenu(user, args);
      return toToolResponse(result, Boolean(result.error));
    }
  );

  server.registerTool(
    "add_to_cart",
    {
      description: "Add a dish to the user's cart after enforcing open-restaurant, diet, and allergen guardrails.",
      inputSchema: {
        dishId: z.string().min(1),
        quantity: z.number().int().min(1).max(20).optional(),
        replaceCart: z.boolean().optional()
      }
    },
    async (args) => {
      const result = await addToCart(user, args);
      return toToolResponse(result, !result.ok);
    }
  );

  server.registerTool(
    "view_cart",
    {
      description: "View the authenticated user's active cart, totals, and estimated delivery ETA.",
      inputSchema: {}
    },
    async () => {
      const result = await viewCart(user);
      return toToolResponse(result);
    }
  );

  server.registerTool(
    "preview_order",
    {
      description: "Generate an order preview and a 5-minute confirmationId required before calling place_order.",
      inputSchema: {
        reconfirmHighValue: z.boolean().optional()
      }
    },
    async (args) => {
      const result = await previewOrder(user, args);
      return toToolResponse(result, !result.ok);
    }
  );

  server.registerTool(
    "place_order",
    {
      description: "Place an order using a valid, unexpired confirmationId returned by preview_order.",
      inputSchema: {
        confirmationId: z.string().min(1),
        reconfirmHighValue: z.boolean().optional()
      }
    },
    async (args) => {
      const result = await placeOrder(user, args);
      return toToolResponse(result, !result.ok);
    }
  );

  server.registerTool(
    "track_order",
    {
      description: "Track the live status and history of an order belonging to the authenticated user.",
      inputSchema: {
        orderId: z.string().min(1)
      }
    },
    async (args) => {
      const result = await trackOrder(user, args);
      return toToolResponse(result, !result.ok);
    }
  );

  server.registerTool(
    "cancel_order",
    {
      description: "Cancel an active (non-delivered) order belonging to the authenticated user.",
      inputSchema: {
        orderId: z.string().min(1)
      }
    },
    async (args) => {
      const result = await cancelOrder(user, args);
      return toToolResponse(result, !result.ok);
    }
  );

  return server;
}

export async function handleMcpRequest(req, res) {
  const server = createUserMcpServer(req.user);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  res.on("close", () => {
    transport.close().catch(() => {});
    server.close().catch(() => {});
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
}
