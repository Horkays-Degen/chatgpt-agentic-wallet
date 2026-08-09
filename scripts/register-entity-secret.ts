/**
 * ONE-TIME SETUP — run this yourself:  npx tsx scripts/register-entity-secret.ts
 *
 * What it does:
 *   1. Reads your CIRCLE_API_KEY from .env (your key never leaves your machine —
 *      it goes only to Circle, never to anyone else).
 *   2. Generates a 32-byte Entity Secret (unless you already have one in .env).
 *   3. Registers it with Circle and saves the RECOVERY FILE.
 *   4. Writes CIRCLE_ENTITY_SECRET into your .env.
 *
 * The recovery file is the ONLY way to reset a lost entity secret — keep it safe.
 * You can only have one active entity secret per Circle account.
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";
import { registerEntitySecretCiphertext } from "@circle-fin/developer-controlled-wallets";

async function main(): Promise<void> {
  const apiKey = process.env.CIRCLE_API_KEY?.trim();
  if (!apiKey) {
    console.error(
      "❌ CIRCLE_API_KEY is empty in .env.\n   Paste your Circle testnet API key into .env first, then re-run."
    );
    process.exit(1);
  }

  // Reuse an existing entity secret if you already set one; otherwise make a fresh one.
  let entitySecret = process.env.CIRCLE_ENTITY_SECRET?.trim();
  const generated = !entitySecret;
  if (!entitySecret) {
    entitySecret = randomBytes(32).toString("hex"); // 32 bytes = a Circle entity secret
  }

  console.log("Registering your entity secret with Circle…");
  const res = await registerEntitySecretCiphertext({ apiKey, entitySecret });
  const recoveryFile = res.data?.recoveryFile;
  if (!recoveryFile) {
    console.error("❌ No recovery file returned — registration did not complete.");
    process.exit(1);
  }

  // Save the recovery file (gitignored). This is your only reset path if the secret is lost.
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const recoveryPath = `recovery_file_${stamp}.dat`;
  writeFileSync(recoveryPath, recoveryFile, "utf8");

  // Persist the entity secret to .env if we generated it here.
  if (generated) {
    const env = readFileSync(".env", "utf8");
    const line = `CIRCLE_ENTITY_SECRET=${entitySecret}`;
    const updated = /CIRCLE_ENTITY_SECRET=.*/.test(env)
      ? env.replace(/CIRCLE_ENTITY_SECRET=.*/, () => line)
      : `${env.trimEnd()}\n${line}\n`;
    writeFileSync(".env", updated, "utf8");
  }

  console.log("\n✅ Entity secret registered with Circle.");
  console.log(`✅ Recovery file saved: ${recoveryPath}  ← keep this somewhere safe!`);
  if (generated) console.log("✅ CIRCLE_ENTITY_SECRET written to .env.");
  console.log("\n⚠️  Never commit .env or the recovery file. Both are gitignored.");
}

main().catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("❌ Registration failed:", msg);
  console.error(
    "\nIf it says an entity secret is ALREADY registered, you set one up before —\n" +
      "tell me and we'll either find that secret or reset it with your recovery file."
  );
  process.exit(1);
});
