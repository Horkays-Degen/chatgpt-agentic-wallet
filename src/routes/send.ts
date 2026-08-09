import { Router } from "express";
import { requireWallet } from "../config";
import { sendUsdc } from "../services/send";
import type { SendRequest } from "../types";

const router = Router();

router.post("/send", async (req, res, next) => {
  try {
    requireWallet();
    const body = req.body as SendRequest;
    if (!body.to || !body.amount) {
      return res
        .status(400)
        .json({ success: false, message: "to and amount are required" });
    }
    res.json(await sendUsdc(body));
  } catch (err) {
    next(err);
  }
});

export default router;
