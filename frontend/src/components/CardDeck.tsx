import { useState } from "react";
import type { CardDeckProps } from "../types";
import Flashcard from "./Flashcard";

export default function CardDeck({ cards, onChanged }: CardDeckProps) {
  const [index, setIndex] = useState(0);

  if (cards.length === 0) return null;

  // Cards can disappear (delete): stay on a card that still exists.
  const current = Math.min(index, cards.length - 1);
  const card = cards[current];

  return (
    <section className="deck">
      <Flashcard key={card.id} card={card} onChanged={onChanged} />
      <nav className="deck-nav">
        <button
          type="button"
          disabled={current === 0}
          onClick={() => setIndex(current - 1)}
        >
          ← Prev
        </button>
        <span className="deck-position">
          {current + 1} / {cards.length}
        </span>
        <button
          type="button"
          disabled={current === cards.length - 1}
          onClick={() => setIndex(current + 1)}
        >
          Next →
        </button>
      </nav>
    </section>
  );
}
