import { model, Schema } from "mongoose";
import type { HydratedDocument } from "mongoose";
import type { Card, CardDoc } from "../types";

export const cardSchema = new Schema<CardDoc>({
  question: { type: String, required: true, trim: true, maxlength: 200 },
  answer: { type: String, required: true, trim: true, maxlength: 500 },
  topic: { type: String, trim: true, maxlength: 40, default: "" },
  known: { type: Boolean, default: false, required: true },
  owner: { type: String, required: true, index: true },
});

export const cardModel = model("Card", cardSchema);

export const toCard = (card: HydratedDocument<CardDoc>): Card => {
  return {
    id: card._id.toString(),
    question: card.question,
    answer: card.answer,
    topic: card.topic ?? "",
    known: card.known,
  };
};
