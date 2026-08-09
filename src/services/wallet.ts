import { config } from "../config";
import type { BalanceResponse } from "../types";
import { getGateway } from "./gateway";

/**
 * Read the agent wallet's balances on Arc testnet:
 *   - usdcBalance:    on-chain USDC in the wallet
 *   - gatewayBalance: USDC available in Circle Gateway (spendable via nanopayments)
 * Never fabricates a balance — returns only what the client reports.
 */
export async function getBalance(): Promise<BalanceResponse> {
  const gw = getGateway();
  const balances = await gw.getBalances();
  return {
    walletAddress: gw.address,
    usdcBalance: balances.wallet.formatted,
    gatewayBalance: balances.gateway.formattedAvailable,
    chain: config.chain,
  };
}
