import { useState } from "react";
import type { CardEditProps } from "../types";
import { editCard } from "../api";

export default function CardEdit({ card, onChanged }: CardEditProps) {
  const [editMode, setEditMode] = useState(false);
  const [question, setQuestion] = useState(card.question);
  const [answer, setAnswer] = useState(card.answer);
  const [topic, setTopic] = useState(card.topic);
  const [errorMessage, setErrorMessage] = useState("");
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await editCard(card.id, question, answer, topic, card.known);
      onChanged();
      setEditMode(false);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Fehler");
    }
  }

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
      setErrorMessage(error instanceof Error ? error.message : "Fehler");
    }
  }

  return (
    <div>
      {errorMessage && <p>{errorMessage}</p>}
      {editMode ? (
        <form onSubmit={handleSubmit}>
          <label>
            Edit Question
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </label>
          <label>
            Edit Answer
            <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
          </label>
          <label>
            Edit Topic
            <input value={topic} onChange={(e) => setTopic(e.target.value)} />
          </label>
          <button>Save card</button>
          <button type="button" onClick={() => setEditMode(false)}>
            Cancel changes
          </button>
        </form>
      ) : (
        <>
          <button onClick={() => setEditMode(true)}>Edit</button>
          <label>
            Known
            <input
              type="checkbox"
              checked={card.known}
              onChange={handleKnown}
            />
          </label>
        </>
      )}
    </div>
  );
}
