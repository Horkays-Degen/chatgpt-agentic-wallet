// Simple landing page served at GET / so the deployed URL looks presentable.
export const landingHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Arc USDC Agent</title>
<style>
  * { box-sizing: border-box; }
  body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif; line-height:1.55; background:#0b0e14; color:#e6e9ef; }
  .wrap { max-width:760px; margin:0 auto; padding:56px 24px 80px; }
  .badge { display:inline-block; font-size:12px; letter-spacing:.06em; text-transform:uppercase; color:#7ee0c0; border:1px solid #234a40; padding:4px 10px; border-radius:999px; }
  h1 { font-size:40px; margin:18px 0 8px; letter-spacing:-.02em; }
  .tag { font-size:18px; color:#aab3c5; margin:0 0 26px; }
  .card { background:#121722; border:1px solid #1e2635; border-radius:14px; padding:18px 22px; margin:16px 0; }
  .card strong { font-size:15px; }
  .card p { margin:8px 0 0; color:#c3cad8; font-size:15px; }
  code { background:#0b0e14; border:1px solid #1e2635; border-radius:6px; padding:2px 6px; font-size:13px; }
  a { color:#7cc0ff; text-decoration:none; }
  a:hover { text-decoration:underline; }
  .ep { display:flex; gap:10px; align-items:baseline; margin:7px 0; font-size:14px; color:#c3cad8; }
  .m { font-weight:700; color:#7ee0c0; min-width:50px; display:inline-block; }
  .foot { margin-top:32px; font-size:13px; color:#6b7488; }
</style>
</head>
<body>
  <div class="wrap">
    <span class="badge">● Live on Arc testnet</span>
    <h1>Arc USDC Agent</h1>
    <p class="tag">An AI agent with a real USDC wallet on Arc. It pays for live data with gasless nanopayments, sends USDC, and checks its balance — all from ChatGPT, in plain language.</p>

    <div class="card">
      <strong>What it does</strong>
      <p>Talk to it from a ChatGPT Custom GPT. Under the hood it uses Circle Gateway nanopayments (x402) to pay fractions of a cent in USDC for live data, and viem to move USDC on Arc — autonomously, under strict spending limits.</p>
    </div>

    <div class="card">
      <strong>API</strong> &nbsp;<span style="color:#6b7488">money routes need an <code>x-api-key</code></span>
      <div class="ep"><span class="m">GET</span><code>/health</code> — liveness</div>
      <div class="ep"><span class="m">GET</span><code>/balance</code> — wallet + Gateway USDC</div>
      <div class="ep"><span class="m">POST</span><code>/pay</code> — gasless x402 nanopayment for live data</div>
      <div class="ep"><span class="m">POST</span><code>/send</code> — send USDC on Arc testnet</div>
    </div>

    <p>→ <a href="https://github.com/Horkays-Degen/chatgpt-agentic-wallet">Source on GitHub</a> &nbsp;·&nbsp; <a href="/health">/health</a></p>
    <p class="foot">Built for the Programmable Money Hackathon — Encode Club × Arc / Circle. Testnet only.</p>
  </div>
</body>
</html>`;
