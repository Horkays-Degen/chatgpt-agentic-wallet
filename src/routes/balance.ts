import { Router } from "express";
import { requireWallet } from "../config";
import { getBalance } from "../services/wallet";

const router = Router();

router.get("/balance", async (_req, res, next) => {
  try {
    requireWallet();
    res.json(await getBalance());
  } catch (err) {
    next(err);
  }
});

export default router;
