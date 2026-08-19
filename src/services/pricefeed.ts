// Fetches a REAL ETH price (plus a sentiment derived from the 24h change) so the
// sample x402 endpoint returns genuine market data — a paid nanopayment gets real value.

export interface EthData {
  price_usd: string;
  change_24h_pct?: string;
  sentiment: string;
  source: string;
}

export async function getEthData(): Promise<EthData> {
  // Primary: CoinGecko — gives price + 24h change, so sentiment is real.
  try {
    const r = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true",
      { signal: AbortSignal.timeout(6000) }
    );
    if (r.ok) {
      const j = (await r.json()) as {
        ethereum?: { usd?: number; usd_24h_change?: number };
      };
      const price = j.ethereum?.usd;
      const chg = j.ethereum?.usd_24h_change;
      if (typeof price === "number") {
        const sentiment =
          typeof chg !== "number"
            ? "neutral"
            : chg > 1
              ? "bullish"
              : chg < -1
                ? "bearish"
                : "neutral";
        return {
          price_usd: price.toFixed(2),
          change_24h_pct: typeof chg === "number" ? chg.toFixed(2) : undefined,
          sentiment,
          source: "CoinGecko",
        };
      }
    }
  } catch {
    // fall through to the backup feed
  }

  // Fallback: Coinbase spot (price only).
  const r = await fetch("https://api.coinbase.com/v2/prices/ETH-USD/spot", {
    signal: AbortSignal.timeout(6000),
  });
  const j = (await r.json()) as { data?: { amount?: string } };
  const price = j.data?.amount;
  if (!price) throw new Error("no price available from feeds");
  return { price_usd: price, sentiment: "n/a", source: "Coinbase spot" };
}
