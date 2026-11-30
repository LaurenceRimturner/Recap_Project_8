import { Router } from "express";
import { requireAuth } from "../middleware/auth";

export const cardsRouter = Router();

cardsRouter.use(requireAuth);
