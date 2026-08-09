import dotenv from "dotenv";
dotenv.config();

const port = Number(process.env.PORT ?? 3000);

export const config = {
  port,
  apiSecret: process.env.API_SECRET ?? "",
  // Local EOA wallet (the agent's wallet) — used for balance, pay, send, bridge.
  walletPrivateKey: process.env.WALLET_PRIVATE_KEY ?? "",
  chain: "Arc_Testnet",
  // Address that receives payment for the sample x402 endpoint (defaults to the
  // old spare wallet, so payments land somewhere real and distinct from the agent).
  merchantAddress:
    process.env.MERCHANT_ADDRESS ?? "0xf0118401b792cb42a8d775092d465b2c537e2595",
  // What a natural-language /pay query routes to on testnet: our own sample x402
  // endpoint (public marketplace services settle on mainnet). Same host by default;
  // set DEMO_SERVICE_URL to the deployed URL in production.
  demoServiceUrl:
    process.env.DEMO_SERVICE_URL ?? `http://localhost:${port}/premium-data`,
  // Legacy Circle Developer-Controlled Wallet fields — used only by /scripts.
  circleApiKey: process.env.CIRCLE_API_KEY ?? "",
  circleEntitySecret: process.env.CIRCLE_ENTITY_SECRET ?? "",
};

/**
 * Guard for endpoints that need the agent wallet.
 * Keeps /health working even before the wallet is set up.
 */
export function requireWallet(): void {
  if (!config.walletPrivateKey) {
    throw new Error(
      "WALLET_PRIVATE_KEY is not set — run: npx tsx scripts/setup-local-wallet.ts"
    );
  }
}
