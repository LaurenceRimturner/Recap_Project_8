import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { cardModel, toCard } from "../models/Card";

export const cardsRouter = Router();

cardsRouter.use(requireAuth);

cardsRouter.get("/", async (_request, response) => {
  const owner = response.locals.userId as string;
  const cards = await cardModel.find({ owner });
  response.json(cards.map(toCard));
});

cardsRouter.post("/", async (request, response) => {
  const { question, answer, topic = "" } = request.body ?? {};

  const isText = (value: unknown, max: number, required: boolean) =>
    typeof value === "string" &&
    value.trim().length <= max &&
    (!required || value.trim() !== "");

  if (!isText(question, 200, true)) {
    response
      .status(400)
      .json({ error: "question is required, at most 200 characters" });
    return;
  }
  if (!isText(answer, 500, true)) {
    response
      .status(400)
      .json({ error: "answer is required, at most 500 characters" });
    return;
  }
  if (!isText(topic, 40, false)) {
    response.status(400).json({ error: "topic must be at most 40 characters" });
    return;
  }

  const owner = response.locals.userId as string;
  const card = await cardModel.create({ question, answer, topic, owner });
  response.status(201).json(toCard(card));
});
