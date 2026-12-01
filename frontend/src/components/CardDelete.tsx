import { useState } from "react";
import { deleteCard } from "../api";
import type { CardDeleteProps } from "../types";

export default function CardDelete({ card, onChanged }: CardDeleteProps) {
  const [errorMessage, setErrorMessage] = useState("");

  async function handleDelete() {
    try {
      await deleteCard(card.id);
      setErrorMessage("");
      onChanged();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete the card",
      );
    }
  }

  return (
    <>
      {errorMessage && <p>{errorMessage}</p>}
      <button
        type="button"
        className="button-danger"
        onClick={handleDelete}
      >
        Delete
      </button>
    </>
  );
}
