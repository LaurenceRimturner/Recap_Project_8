import { useRef, useState } from "react";
import type { FlashcardProps } from "../types";
import CardEdit from "./CardEdit";
import CardDelete from "./CardDelete";
import CardKnown from "./CardKnown";

const MAX_TILT = 8;

export default function Flashcard({ card, onChanged }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    const element = cardRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    element.style.setProperty("--rx", `${(-y * MAX_TILT * 2).toFixed(2)}deg`);
    element.style.setProperty("--ry", `${(x * MAX_TILT * 2).toFixed(2)}deg`);
  }

  function handleMouseLeave() {
    cardRef.current?.style.setProperty("--rx", "0deg");
    cardRef.current?.style.setProperty("--ry", "0deg");
  }

  const className = [
    "flashcard",
    card.known && "flashcard--known",
    flipped && "flashcard--flipped",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article
      ref={cardRef}
      className={className}
      onClick={() => setFlipped((prev) => !prev)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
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
          <p className="flashcard-text">{card.question}</p>
          {card.topic && <p className="flashcard-topic">{card.topic}</p>}
        </div>
        <div className="flashcard-face flashcard-back" data-testid="back">
          <p className="flashcard-text">{card.answer}</p>
          <div onClick={(e) => e.stopPropagation()}>
            <CardKnown card={card} onChanged={onChanged} />
          </div>
        </div>
      </div>
    </article>
  );
}
