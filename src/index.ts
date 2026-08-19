import express, {
  NextFunction,
  Request,
  Response,
  type RequestHandler,
} from "express";
import { createGatewayMiddleware } from "@circle-fin/x402-batching/server";
import { config } from "./config";
import { landingHtml } from "./landing";
import { getEthData } from "./services/pricefeed";
import healthRouter from "./routes/health";
import balanceRouter from "./routes/balance";
import payRouter from "./routes/pay";
import sendRouter from "./routes/send";
import bridgeRouter from "./routes/bridge";

const app = express();
app.use(express.json());

// Public routes (no x-api-key): the health check and the sample paid x402
// endpoint (which is gated by payment, not by our shared secret).
const PUBLIC_PATHS = new Set(["/", "/health", "/premium-data"]);
app.use((req: Request, res: Response, next: NextFunction) => {
  if (PUBLIC_PATHS.has(req.path)) return next();
  if (!config.apiSecret) return next(); // no secret set — dev mode only
  if (req.header("x-api-key") === config.apiSecret) return next();
  return res
    .status(401)
    .json({ success: false, message: "Unauthorized: bad or missing x-api-key" });
});

// --- Sample x402-priced service ($0.01) the agent pays on testnet. ---
// Public marketplace services settle on mainnet, so we host one on Arc testnet
// for the demo. Payment goes to config.merchantAddress, not the agent itself.
const seller = createGatewayMiddleware({
  sellerAddress: config.merchantAddress,
  networks: "eip155:5042002", // Arc Testnet (CAIP-2)
  facilitatorUrl: "https://gateway-api-testnet.circle.com",
  description: "Demo premium data — live ETH price + sentiment",
});
app.get(
  "/premium-data",
  seller.require("$0.01") as unknown as RequestHandler,
  async (_req: Request, res: Response) => {
    try {
      const data = await getEthData();
      res.json({ asset: "ETH", currency: "USD", ...data, ts: new Date().toISOString() });
    } catch (err) {
      res.status(502).json({
        error: "price feed temporarily unavailable",
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  }
);

// --- Landing page ---
app.get("/", (_req: Request, res: Response) => {
  res.type("html").send(landingHtml);
});

// --- Agent API ---
app.use(healthRouter);
app.use(balanceRouter);
app.use(payRouter);
app.use(sendRouter);
app.use(bridgeRouter);

// Central error handler — always return JSON, never leak a stack trace.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[error]", err.message);
  res.status(500).json({ success: false, message: err.message });
});

app.listen(config.port, () => {
  console.log(`agentic-wallet backend listening on :${config.port}`);
  console.log(`health check: http://localhost:${config.port}/health`);
});
