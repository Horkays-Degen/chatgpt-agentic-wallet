// Request/response shapes for the backend API (see the Master Spec, section 5).

export interface BalanceResponse {
  walletAddress: string;
  usdcBalance: string;
  gatewayBalance?: string;
  chain: string;
}

export interface PayRequest {
  query?: string; // natural-language service request, e.g. "current ETH price"
  serviceUrl?: string; // OR a direct x402 service URL
  maxAmount: string; // max USDC to spend, e.g. "0.05"
}

export interface PayResponse {
  success: boolean;
  amountSpent: string;
  result: unknown;
  message: string;
}

export interface SendRequest {
  to: string;
  amount: string;
  token: string; // "USDC"
}

export interface BridgeRequest {
  amount: string;
  fromChain: string;
  toChain: string;
  recipient?: string;
}

// Shared result shape for money-moving endpoints (send / bridge).
export interface MoneyResult {
  success: boolean;
  amount: string;
  txHash?: string;
  message: string;
}
