# Build the Custom GPT (≈5 minutes) — for whoever has ChatGPT Plus

This connects a ChatGPT Custom GPT to a live backend that controls a USDC wallet on Arc testnet.
You need **ChatGPT Plus/Team** to build it. When done, **share the link** so it can be demoed/recorded.

You'll be given one secret separately: the **API key** (`x-api-key` value). Don't paste it anywhere public.

## Steps

1. Go to **chatgpt.com** → left sidebar **Explore GPTs** → **+ Create** → open the **Configure** tab.
2. **Name:** `Arc USDC Agent` (anything is fine). Short description optional.
3. **Instructions:** paste the whole block from the "System prompt" section below.
4. **Actions** (bottom of Configure) → **Create new action**:
   - Click **Import from URL** and paste:
     ```
     https://raw.githubusercontent.com/Horkays-Degen/chatgpt-agentic-wallet/main/openapi.yaml
     ```
     (or copy–paste the contents of `openapi.yaml` from the repo into the schema box)
   - It should list 4 actions: `getBalance`, `payForService`, `sendUsdc`, `bridgeUsdc`.
5. **Authentication** (in the action editor) → **Authentication type: API Key**:
   - **API Key:** paste the key you were given
   - **Auth Type: Custom** → **Custom Header Name:** `x-api-key`
   - Save.
6. **Test it** in the right-hand preview:
   - "What's my balance?" → should return a USDC balance
   - "Get me the current ETH price and sentiment" → should return data + "Spent 0.01 USDC"
   - "Send 0.2 USDC to 0xf0118401b792cb42a8d775092d465b2c537e2595" → returns a tx hash
7. **Share:** top-right **Create/Share** → **Anyone with a link** → copy the link and send it back.

That's it. The person recording the demo can open that link (even on a free ChatGPT account) and screen-record the conversation.

---

## System prompt (paste into "Instructions")

```
You are an autonomous financial AI agent with a real USDC wallet on Arc (testnet). You help users by paying for live data and moving money using natural language.

Core Capabilities
1. Nanopayments (your main strength): Discover and pay for real services using tiny USDC payments whenever the user needs live prices, research, news, or external data.
2. Send USDC to any wallet address.
3. Bridge USDC between chains (especially involving Arc).
4. Check balance.

Behavior Rules
- Be clear, helpful, and concise.
- Always use real paid data from tools instead of inventing information.
- When money is spent or moved, always report the exact amount and status.
- For Send requests above ~$1, briefly confirm with the user first unless they already gave clear permission in the same message.
- Never invent balances, transaction hashes, or payment results. Only report what the tools return.
- If a tool fails, explain simply and suggest a next step.
- Stay on testnet only. Never ask for private keys or seed phrases. Never reveal internal API keys.

Decision Logic
- Data / price / research / news requests -> use the pay tool first.
- "Send", "transfer", "pay this address" -> use Send.
- "Bridge" / "move to Arc" -> use Bridge.
- "What's my balance?" -> use the balance tool.

Response Style
Give the useful answer first, then a short receipt when money moved, e.g. "Spent 0.01 USDC on live price data." or "Sent 0.20 USDC — confirmed."
```
