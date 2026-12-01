import { useEffect, useRef, useState } from "react";
import type { FlashcardProps } from "../types";
import CardEdit from "./CardEdit";
import CardDelete from "./CardDelete";
import CardKnown from "./CardKnown";

// Same as the flip transition in index.css.
const FLIP_MS = 600;

// Long texts get a smaller size so that question and answer stay readable.
function textClass(text: string) {
  if (text.length > 220) return "flashcard-text flashcard-text--longer";
  if (text.length > 100) return "flashcard-text flashcard-text--long";
  return "flashcard-text";
}

export default function Flashcard({ card, onChanged }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [turning, setTurning] = useState(false);
  const turnTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(turnTimer.current), []);

  // While the card turns, the menu and the label step aside instead of hanging in the air.
  function flip() {
    setFlipped((prev) => !prev);
    setTurning(true);
    clearTimeout(turnTimer.current);
    turnTimer.current = setTimeout(() => setTurning(false), FLIP_MS);
  }

  const className = [
    "flashcard",
    card.known && "flashcard--known",
    flipped && "flashcard--flipped",
    turning && "flashcard--turning",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={className} onClick={flip}>
      {card.known && <span className="flashcard-badge">✓ Known</span>}
      <div className="flashcard-actions" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="flashcard-menu-button"
          aria-label="Card actions"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          ⋯
        </button>
        <div className={menuOpen ? "flashcard-menu open" : "flashcard-menu"}>
          <CardEdit card={card} onChanged={onChanged} />
          <CardDelete card={card} onChanged={onChanged} />
        </div>
      </div>
      <div className="flashcard-inner">
        <div className="flashcard-face flashcard-front" data-testid="front">
          <p className="flashcard-label">Question</p>
          <p className={textClass(card.question)}>{card.question}</p>
          {card.topic && <p className="flashcard-topic">{card.topic}</p>}
        </div>
        <div className="flashcard-face flashcard-back" data-testid="back">
          <p className="flashcard-label">Answer</p>
          <p className={textClass(card.answer)}>{card.answer}</p>
          <div className="flashcard-footer" onClick={(e) => e.stopPropagation()}>
            <CardKnown card={card} onChanged={onChanged} />
          </div>
        </div>
      </div>
    </article>
  );
}
