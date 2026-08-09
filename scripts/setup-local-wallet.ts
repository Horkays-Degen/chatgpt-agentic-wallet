/**
 * Generates a local EOA testnet wallet for the agent and writes WALLET_PRIVATE_KEY
 * into .env, then prints the public address to fund. Run:
 *   npx tsx scripts/setup-local-wallet.ts
 *
 * TESTNET ONLY. A raw private key in .env is fine for a testnet demo wallet,
 * but never put real funds behind a key stored this way.
 */
import "dotenv/config";
import { readFileSync, writeFileSync } from "node:fs";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

function upsertEnv(key: string, value: string): void {
  let env = readFileSync(".env", "utf8");
  const re = new RegExp(`^${key}=.*`, "m");
  const line = `${key}=${value}`;
  env = re.test(env) ? env.replace(re, () => line) : `${env.trimEnd()}\n${line}\n`;
  writeFileSync(".env", env, "utf8");
}

const existing = process.env.WALLET_PRIVATE_KEY?.trim();
const pk = (existing && existing.startsWith("0x")
  ? existing
  : generatePrivateKey()) as `0x${string}`;
const account = privateKeyToAccount(pk);

if (!existing) {
  upsertEnv("WALLET_PRIVATE_KEY", pk);
  console.log("✅ Generated a new local testnet wallet; WALLET_PRIVATE_KEY written to .env");
} else {
  console.log("ℹ️  Using existing WALLET_PRIVATE_KEY from .env");
}

console.log("   address:", account.address);
console.log("\nFund THIS address at https://faucet.circle.com (select Arc Testnet). TESTNET ONLY.");
