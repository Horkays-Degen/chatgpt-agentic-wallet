import { GatewayClient } from "@circle-fin/x402-batching/client";
import { config } from "../config";

let _gateway: GatewayClient | null = null;

/**
 * Shared Circle Gateway / x402 client, backed by the local agent wallet on
 * Arc testnet. Used for nanopayments (pay) and balance reads.
 */
export function getGateway(): GatewayClient {
  if (!config.walletPrivateKey) {
    throw new Error(
      "WALLET_PRIVATE_KEY is not set — run: npx tsx scripts/setup-local-wallet.ts"
    );
  }
  if (!_gateway) {
    _gateway = new GatewayClient({
      chain: "arcTestnet",
      privateKey: config.walletPrivateKey as `0x${string}`,
    });
  }
  return _gateway;
}
