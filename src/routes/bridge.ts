import { Router } from "express";
import { requireWallet } from "../config";
import { bridgeUsdc } from "../services/bridge";
import type { BridgeRequest } from "../types";

const router = Router();

router.post("/bridge", async (req, res, next) => {
  try {
    requireWallet();
    const body = req.body as BridgeRequest;
    if (!body.amount || !body.fromChain || !body.toChain) {
      return res.status(400).json({
        success: false,
        message: "amount, fromChain and toChain are required",
      });
    }
    res.json(await bridgeUsdc(body));
  } catch (err) {
    next(err);
  }
});

export default router;
