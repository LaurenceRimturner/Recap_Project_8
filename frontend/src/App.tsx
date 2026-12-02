import { useState } from "react";
import { authClient } from "./auth-client";
import Form from "./components/Form";
import CardDeck from "./components/CardDeck";
import useSWR from "swr";
import { fetchCards } from "./api";
function App() {
  // SEVENTH useSession (frontend)
  const {
    data: session,
    isPending,
    error: authClientError,
  } = authClient.useSession();
  const [known, setKnown] = useState<boolean | undefined>(undefined);
  const [topicFilter, setTopicFilter] = useState("");
  const topicQuery = topicFilter.trim();
  const {
    data: cards,
    error: cardsError,
    isLoading: cardsLoading,
    mutate,
  } = useSWR(
    session ? ["/api/cards", session.user.id, known, topicQuery] : null,
    () => fetchCards(known, topicQuery),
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
      <main className="auth-screen">
        <h1>Flashcards</h1>
        <p className="message">Is Loading...</p>
      </main>
    );
  }
  if (authClientError) {
    return (
      <main className="auth-screen">
        <h1>Flashcards</h1>
        <p className="message message--error">Couldn't connect.</p>
      </main>
    );
  }
  if (!session) {
    return (
      <main className="auth-screen">
        <h1>Flashcards</h1>
        <button className="login-button" onClick={login}>
          Login mit GitHub
        </button>
      </main>
    );
  }
  return (
    <main>
      <header className="app-header">
        <h1>Flashcards</h1>
        <div className="app-user">
          <h2>{session.user.name}</h2>
          <button onClick={logout}>Logout</button>
        </div>
      </header>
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
      <div className="filters">
        <label>
          Show
          <select
            value={known === undefined ? "all" : String(known)}
            onChange={(e) =>
              setKnown(
                e.target.value === "all" ? undefined : e.target.value === "true",
              )
            }
          >
            <option value="all">All</option>
            <option value="false">Not known yet</option>
            <option value="true">Known</option>
          </select>
        </label>
        <label>
          Filter by topic
          <input
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
          />
        </label>
      </div>
      {errorMessage && <p className="message message--error">{errorMessage}</p>}
      {cardsLoading && <p className="message">Loading cards...</p>}
      {cardsError && (
        <p className="message message--error">Could not load the cards.</p>
      )}
      {cards && cards.length === 0 && (
        <p className="message message--empty">No cards yet.</p>
      )}
      {cards && <CardDeck cards={cards} onChanged={mutate} />}
    </main>
  );
}

export default App;
