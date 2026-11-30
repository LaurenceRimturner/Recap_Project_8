export type Card = {
  id: string;
  question: string;
  answer: string;
  topic?: string | null;
  known: boolean;
};

export type NewCard = {
  question: string;
  answer: string;
  topic?: string;
};

export type CardDoc = NewCard & {
  known: boolean;
  owner: string;
};