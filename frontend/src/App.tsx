import { useState } from "react";
import { authClient } from "./auth-client";
import Form from "./components/Form";
import CardEdit from "./components/CardEdit";
import CardDelete from "./components/CardDelete";
import useSWR from "swr";
import { fetchCards } from "./api";
function App() {
  // SEVENTH useSession (frontend)
  const {
    data: session,
    isPending,
    error: authClientError,
  } = authClient.useSession();
  const {
    data: cards,
    error: cardsError,
    isLoading: cardsLoading,
    mutate,
  } = useSWR(session ? ["/api/cards", session.user.id] : null, () =>
    fetchCards(),
  );
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [topic, setTopic] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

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
  if (authClientError) {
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
        onAdded={() => mutate()}
      />
      {errorMessage && <p>{errorMessage}</p>}
      {cardsLoading && <p>Loading cards...</p>}
      {cardsError && <p>Could not load the cards.</p>}
      {cards && cards.length === 0 && <p>No cards yet.</p>}
      <ul>
        {cards?.map((card) => (
          <li key={card.id}>
            <span>{card.question}</span> <span>{card.answer}</span>
            <CardEdit card={card} onChanged={mutate} />
            <CardDelete card={card} onChanged={mutate} />
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
