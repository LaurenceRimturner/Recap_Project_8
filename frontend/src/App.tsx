import { useState } from "react";
import { authClient } from "./auth-client";
import Form from "./components/Form";
import type { Card } from "./types";
function App() {
  // SEVENTH useSession (frontend)
  const { data: session, isPending, error } = authClient.useSession();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [topic, setTopic] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [cards, setCards] = useState<Card[]>([]);

  function login() {
    authClient.signIn.social({ provider: "github", callbackURL: "/" });
  }
  function logout() {
    authClient.signOut();
  }

  if (isPending) {
    return (
      <main>
        <h1>Flashcards</h1>
        <p>Is Loading...</p>
      </main>
    );
  }
  if (error) {
    return (
      <main>
        <h1>Flashcards</h1>
        <p>Couldn't connect.</p>
      </main>
    );
  }
  if (!session) {
    return (
      <main>
        <button onClick={login}>Login mit GitHub</button>
        <h1>Flashcards</h1>
      </main>
    );
  }
  return (
    <main>
      <button onClick={logout}>Logout</button>
      <h1>Flashcards</h1>
      <h2>{session.user.name}</h2>
      <Form
        question={question}
        answer={answer}
        topic={topic}
        setQuestion={setQuestion}
        setAnswer={setAnswer}
        setTopic={setTopic}
        setErrorMessage={setErrorMessage}
        onAdded={(card) => setCards([...cards, card])}
      />
      {errorMessage && <p>{errorMessage}</p>}
      <ul>
        {cards.map((card) => (
          <li key={card.id}>{card.question}</li>
        ))}
      </ul>
    </main>
  );
}

export default App;
