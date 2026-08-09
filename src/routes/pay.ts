import { Router } from "express";
import { requireWallet } from "../config";
import { payForService } from "../services/nanopayments";
import type { PayRequest } from "../types";

const router = Router();

router.post("/pay", async (req, res, next) => {
  try {
    requireWallet();
    const body = req.body as PayRequest;
    if (!body.maxAmount) {
      return res
        .status(400)
        .json({ success: false, message: "maxAmount is required" });
    }
    if (!body.query && !body.serviceUrl) {
      return res
        .status(400)
        .json({ success: false, message: "Provide either query or serviceUrl" });
    }
    res.json(await payForService(body));
  } catch (err) {
    next(err);
  }
});

export default router;
