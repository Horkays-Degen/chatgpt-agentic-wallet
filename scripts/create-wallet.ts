/**
 * ONE-TIME SETUP — run this yourself:  npx tsx scripts/create-wallet.ts
 *
 * Creates a fresh Circle wallet on Arc testnet, then writes its address and
 * wallet ID into your .env (AGENT_WALLET_ADDRESS, CIRCLE_WALLET_ID).
 * Requires CIRCLE_API_KEY + CIRCLE_ENTITY_SECRET (run register-entity-secret.ts first).
 */
import "dotenv/config";
import { writeFileSync, readFileSync } from "node:fs";
import { initiateDeveloperControlledWalletsClient } from "@circle-fin/developer-controlled-wallets";

const BLOCKCHAIN = "ARC-TESTNET";

function upsertEnv(updates: Record<string, string>): void {
  let env = readFileSync(".env", "utf8");
  for (const [key, value] of Object.entries(updates)) {
    const line = `${key}=${value}`;
    const re = new RegExp(`^${key}=.*`, "m");
    env = re.test(env) ? env.replace(re, () => line) : `${env.trimEnd()}\n${line}\n`;
  }
  writeFileSync(".env", env, "utf8");
}

async function main(): Promise<void> {
  const apiKey = process.env.CIRCLE_API_KEY?.trim();
  const entitySecret = process.env.CIRCLE_ENTITY_SECRET?.trim();
  if (!apiKey || !entitySecret) {
    console.error(
      "❌ CIRCLE_API_KEY and CIRCLE_ENTITY_SECRET must both be set in .env.\n" +
        "   Run scripts/register-entity-secret.ts first."
    );
    process.exit(1);
  }

  const client = initiateDeveloperControlledWalletsClient({ apiKey, entitySecret });

  console.log("Creating a wallet set…");
  const setRes = await client.createWalletSet({ name: `agentic-wallet-${Date.now()}` });
  const walletSetId = setRes.data?.walletSet?.id;
  if (!walletSetId) {
    console.error("❌ Could not create a wallet set.");
    process.exit(1);
  }

  // Try EOA first (simple), fall back to SCA if the chain requires it.
  let wallet: { id?: string; address?: string; accountType?: string } | undefined;
  for (const accountType of ["EOA", "SCA"] as const) {
    try {
      console.log(`Creating an ${accountType} wallet on ${BLOCKCHAIN}…`);
      const wRes = await client.createWallets({
        walletSetId,
        blockchains: [BLOCKCHAIN],
        count: 1,
        accountType,
      });
      wallet = wRes.data?.wallets?.[0];
      if (wallet?.id) break;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.log(`   ${accountType} not accepted (${msg}). Trying next type…`);
    }
  }

  if (!wallet?.id) {
    console.error("❌ Wallet creation failed for both EOA and SCA account types.");
    process.exit(1);
  }

  upsertEnv({
    AGENT_WALLET_ADDRESS: wallet.address ?? "",
    CIRCLE_WALLET_ID: wallet.id,
  });

  console.log("\n✅ Wallet created on Arc testnet.");
  console.log(`   address:   ${wallet.address ?? "(pending)"}`);
  console.log(`   wallet id: ${wallet.id}`);
  console.log(`   type:      ${wallet.accountType ?? "?"}`);
  console.log("✅ .env updated: AGENT_WALLET_ADDRESS, CIRCLE_WALLET_ID");
  console.log("\nNext: fund it with Arc testnet USDC, then we check /balance.");
}

main().catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("❌ Failed:", msg);
  process.exit(1);
});
