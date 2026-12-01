export type Card = {
  id: string;
  question: string;
  answer: string;
  topic: string;
  known: boolean;
};

export type FormProps = {
  question: string;
  answer: string;
  topic: string;
  setQuestion: (value: string) => void;
  setAnswer: (value: string) => void;
  setTopic: (value: string) => void;
  setErrorMessage: (message: string) => void;
  onAdded: (card: Card) => void;
};

export type CardEditProps = {
  card: Card;
  onChanged: () => void;
};

export type CardKnownProps = {
  card: Card;
  onChanged: () => void;
};

export type CardDeckProps = {
  cards: Card[];
  onChanged: () => void;
};

export type FlashcardProps = {
  card: Card;
  onChanged: () => void;
};

export type CardDeleteProps = {
  card: Card;
  onChanged: () => void;
};
