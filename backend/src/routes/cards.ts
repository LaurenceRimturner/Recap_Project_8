import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { cardModel, toCard } from "../models/Card";
import { isValidObjectId } from "mongoose";

export const cardsRouter = Router();

cardsRouter.use(requireAuth);

cardsRouter.get("/", async (request, response) => {
  const owner = response.locals.userId as string;
  const filter: { owner: string; known?: boolean; topic?: string } = { owner };
  const { known, topic } = request.query;
  if (known !== undefined) {
    if (known !== "true" && known !== "false") {
      response.status(400).json({ error: "known must be true or false" });
      return;
    }
    filter.known = known === "true";
  }
  if (topic !== undefined) {
    if (typeof topic !== "string") {
      response.status(400).json({ error: "topic must be a single text" });
      return;
    }
    if (topic.trim() !== "") {
      filter.topic = topic.trim();
    }
  }
  const cards = await cardModel.find(filter);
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

cardsRouter.put("/:id", async (request, response) => {
  const owner = response.locals.userId as string;
  const { answer, question, topic = "", known } = request.body ?? {};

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
  if (typeof known !== "boolean") {
    response.status(400).json({ error: "known must be true or false" });
    return;
  }

  if (!isValidObjectId(request.params.id)) {
    response.status(404).json({ error: "Flashcard not found" });
    return;
  }
  const card = await cardModel.findOneAndUpdate(
    { _id: request.params.id, owner },
    { answer, question, topic, known },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!card) {
    response.status(404).json({ error: "Flashcard not found" });
    return;
  }
  response.status(200).json(toCard(card));
});

cardsRouter.delete("/:id", async (request, response) => {
  const owner = response.locals.userId as string;

  if (!isValidObjectId(request.params.id)) {
    response.status(404).json({ error: "Flashcard not found" });
    return;
  }
  const card = await cardModel.findOneAndDelete({
    _id: request.params.id,
    owner,
  });

  if (!card) {
    response.status(404).json({ error: "Flashcard not found" });
    return;
  }
  response.status(204).send();
});
