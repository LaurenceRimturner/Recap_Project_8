import { useState } from "react";
import type { CardKnownProps } from "../types";
import { editCard } from "../api";

export default function CardKnown({ card, onChanged }: CardKnownProps) {
  const [errorMessage, setErrorMessage] = useState("");

  async function handleKnown() {
    try {
      await editCard(
        card.id,
        card.question,
        card.answer,
        card.topic,
        !card.known,
      );
      setErrorMessage("");
      onChanged();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not update the card",
      );
    }
  }

  return (
    <div>
      {errorMessage && <p>{errorMessage}</p>}
      <label className="known-toggle">
        Known
        <input type="checkbox" checked={card.known} onChange={handleKnown} />
      </label>
    </div>
  );
}
