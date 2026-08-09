import type { BridgeRequest, MoneyResult } from "../types";

/**
 * Bridge USDC across chains (routes involving Arc testnet).
 *
 * TODO (wire once ready):
 *   Use Circle Bridge Kit (wraps CCTP: burn -> attestation -> mint).
 *   Package: @circle-fin/bridge-kit
 *   Docs:    https://developers.circle.com/bridge-kit
 *
 * IMPORTANT: never invent a txHash — return only the real one from the SDK.
 */
export async function bridgeUsdc(body: BridgeRequest): Promise<MoneyResult> {
  void body;
  throw new Error(
    "bridgeUsdc() not implemented yet — wire to Circle Bridge Kit after setup."
  );
}
