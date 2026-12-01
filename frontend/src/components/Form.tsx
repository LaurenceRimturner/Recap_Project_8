import { createCard } from "../api";
import type { FormProps } from "../types";

export default function Form({
  question,
  answer,
  topic,
  setQuestion,
  setAnswer,
  setTopic,
  setErrorMessage,
  onAdded,
}: FormProps) {
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const card = await createCard(question, answer, topic);
      onAdded(card);
      setErrorMessage("");
      setQuestion("");
      setAnswer("");
      setTopic("");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Fehler");
    }
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <label>
        Question
        <input value={question} onChange={(e) => setQuestion(e.target.value)} />
      </label>
      <label>
        Answer
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} />
      </label>
      <label>
        Topic
        <input value={topic} onChange={(e) => setTopic(e.target.value)} />
      </label>
      <button type="submit">Add card</button>
    </form>
  );
}
