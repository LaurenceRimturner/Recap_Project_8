import type { Card } from "./types";

export const fetchCards = async (
  known?: boolean,
  topic?: string,
): Promise<Card[]> => {
  const params = new URLSearchParams();
  if (known !== undefined) {
    params.set("known", String(known));
  }
  if (topic) {
    params.set("topic", topic);
  }
  const query = params.size > 0 ? `?${params}` : "";
  const response = await fetch(`/api/cards${query}`);
  if (!response.ok) {
    throw new Error("Cards could not be loaded");
  }
  return response.json();
};

export const createCard = async (
  question: string,
  answer: string,
  topic: string,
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

export const editCard = async (
  id: string,
  question: string,
  answer: string,
  topic: string,
  known: boolean,
): Promise<Card> => {
  const response = await fetch(`/api/cards/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, answer, topic, known }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error);
  }
  return data;
};

export const deleteCard = async (id: string): Promise<void> => {
  const response = await fetch(`/api/cards/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error);
  }
};
