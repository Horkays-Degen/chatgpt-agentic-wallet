import type { PayRequest, PayResponse } from "../types";
import { config } from "../config";
import { getGateway } from "./gateway";

const USDC_DECIMALS = 6;

function toAtomic(usdc: string): bigint {
  const [whole, frac = ""] = usdc.trim().split(".");
  const fracPadded = (frac + "0".repeat(USDC_DECIMALS)).slice(0, USDC_DECIMALS);
  return BigInt(whole || "0") * 10n ** BigInt(USDC_DECIMALS) + BigInt(fracPadded || "0");
}

function resolveUrl(body: PayRequest): string {
  if (body.serviceUrl) return body.serviceUrl;
  // Public x402 marketplace services settle on mainnet, so on testnet a
  // natural-language query is served by our own demo x402 endpoint.
  return config.demoServiceUrl;
}

/**
 * Pay a small USDC amount for live data via Circle Gateway nanopayments (x402).
 * Tops up the Gateway balance once if needed, then pays. Never fabricates the
 * result or the amount — returns exactly what the client reports.
 */
export async function payForService(body: PayRequest): Promise<PayResponse> {
  const gw = getGateway();
  const url = resolveUrl(body);
  const maxAtomic = toAtomic(body.maxAmount);

  // Ensure there's spendable Gateway balance; top up from the wallet if short.
  const balances = await gw.getBalances();
  if (balances.gateway.available < maxAtomic) {
    await gw.deposit("1"); // 1 USDC into Gateway (~100 calls at $0.01)
  }

  const result = await gw.pay(url);
  const spentAtomic = toAtomic(result.formattedAmount);

  if (spentAtomic > maxAtomic) {
    return {
      success: false,
      amountSpent: result.formattedAmount,
      result: null,
      message: `Payment of ${result.formattedAmount} USDC exceeded your max of ${body.maxAmount} USDC.`,
    };
  }

  return {
    success: result.status >= 200 && result.status < 300,
    amountSpent: result.formattedAmount,
    result: result.data,
    message: `Paid ${result.formattedAmount} USDC for live data`,
  };
}
