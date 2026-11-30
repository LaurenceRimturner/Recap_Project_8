import type { Card } from "./types";

export const createCard = async (
  question: string,
  answer: string,
  topic: string
): Promise<Card> => {
  const response = await fetch("/api/cards", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, answer, topic }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error);
  }
  return data;
};
