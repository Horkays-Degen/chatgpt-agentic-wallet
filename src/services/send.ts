import type { SendRequest, MoneyResult } from "../types";
import { getGateway } from "./gateway";
import { erc20Abi, isAddress, parseUnits } from "viem";

// USDC on Arc testnet (the native gas token, exposed via an ERC-20 interface). 6 decimals.
const USDC_ARC_TESTNET = "0x3600000000000000000000000000000000000000" as const;

/**
 * Send USDC on Arc testnet from the agent wallet to any address.
 * Uses the viem wallet client the Gateway client already configured for Arc.
 * Never fabricates a txHash — returns only the real one from the chain.
 */
export async function sendUsdc(body: SendRequest): Promise<MoneyResult> {
  if (!isAddress(body.to)) {
    throw new Error(`Invalid recipient address: ${body.to}`);
  }

  const gw = getGateway();
  const amount = parseUnits(body.amount, 6);

  const hash = await gw.walletClient.writeContract({
    address: USDC_ARC_TESTNET,
    abi: erc20Abi,
    functionName: "transfer",
    args: [body.to, amount],
    account: gw.walletClient.account,
    chain: gw.walletClient.chain,
  });

  await gw.publicClient.waitForTransactionReceipt({ hash });

  return {
    success: true,
    amount: body.amount,
    txHash: hash,
    message: `Sent ${body.amount} USDC — confirmed.`,
  };
}
