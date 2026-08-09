# ChatGPT Agentic Wallet — Nanopayments + Send on Arc

An AI agent you talk to in plain language. It controls a real USDC wallet on **Arc testnet** and can
**pay for live data** via **Circle Gateway nanopayments (x402)**, **send USDC**, and **check its balance** —
callable from a **ChatGPT Custom GPT**.

> Built for the **Programmable Money Hackathon** (Encode Club × Arc / Circle) — **Agentic Economy** track:
> an autonomous agent with its own wallet that discovers and pays for services with sub-cent USDC.

## What works (all tested live on Arc testnet)

| Endpoint | Does | Status |
| --- | --- | --- |
| `GET /health` | Liveness check | ✅ |
| `GET /balance` | Wallet USDC + Gateway balance | ✅ live |
| `POST /pay` | Pays an x402 service via **gasless USDC nanopayment**, returns data + amount spent | ✅ live |
| `POST /send` | Sends USDC to any address on Arc testnet | ✅ live |
| `GET /premium-data` | Built-in **sample x402 service** ($0.01) the agent pays (public marketplace services settle on mainnet, so we host one on testnet) | ✅ live |
| `POST /bridge` | Cross-chain USDC via Circle Bridge Kit | 🔌 optional/bonus |

**Proof it's real:** a `/pay` call moved the Gateway balance `1.00 → 0.99` USDC and returned live data;
a `/send` produced on-chain tx `0x847589e5…` and dropped the wallet balance accordingly.

## Architecture

```
ChatGPT Custom GPT
    │  Actions (OpenAPI)
    ▼
Backend (Node + TypeScript + Express)         ← this repo, one deployable service
    ├── /balance /pay /send  (agent API, x-api-key protected)
    └── /premium-data        (sample x402 seller, payment-gated)
    │
    ├── @circle-fin/x402-batching  → Gateway nanopayments (buyer + seller) on Arc testnet
    └── viem                       → USDC transfers on Arc testnet
```

The agent wallet is a **local EOA** (viem) — required because the x402 nanopayment client signs with a
private key. It's funded with testnet USDC from the Circle faucet.

## Tech stack

Node 20+ · TypeScript · Express · `@circle-fin/x402-batching` · `@circle-fin/bridge-kit` · `viem` · run with `tsx`.

## Run it locally

```bash
npm install
```
```bash
npx tsx scripts/setup-local-wallet.ts   # creates the agent wallet, writes WALLET_PRIVATE_KEY to .env
```
Then fund the printed address at <https://faucet.circle.com> (**Arc Testnet**), set `API_SECRET` in `.env`
(`openssl rand -hex 24`), and start it:
```bash
npm run dev
```
```bash
curl http://localhost:3000/health   # {"status":"ok"}
```

## Deploy (public backend for the Custom GPT)

Any Node host works (Railway / Render / Fly). Start command is `npm start`. Set two env vars on the host:
`WALLET_PRIVATE_KEY` and `API_SECRET` (the host provides `PORT`). That's it — the sample x402 endpoint is
built in, so there's only one service.

## Create the Custom GPT

1. ChatGPT (Plus/Team) → **Explore GPTs → Create → Configure**
2. Paste `prompts/custom-gpt-system-prompt.txt` into **Instructions**
3. **Actions → Import** `openapi.yaml`; set the server URL to your deployed backend
4. Add API key auth: header `x-api-key` = your `API_SECRET`

## Demo flow (example prompts)

- "What's my balance?" → `/balance`
- "Get me the current ETH price and sentiment" → `/pay` → returns data + "Spent 0.01 USDC"
- "Send 0.5 USDC to 0x…" → `/send` → confirms with tx hash

## Important links

- Arc: <https://www.arc.io> · Docs: <https://docs.arc.io>
- Circle Agent Stack: <https://developers.circle.com/agent-stack>
- Nanopayments (x402): <https://developers.circle.com/agent-stack/agent-nanopayments>
- Faucet: <https://faucet.circle.com>

## Notes

- **Testnet only.** No mainnet. USDC is the gas token on Arc, so testnet USDC covers transfers and gas.
- The backend holds all secrets (env vars only); the Custom GPT only ever talks to the backend.
- The agent never fabricates balances, amounts, or tx hashes — it reports only what the chain/SDK returns.
