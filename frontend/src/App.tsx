import { authClient } from "./auth-client";

function App() {
  // SEVENTH useSession (frontend)
  const { data: session, isPending, error } = authClient.useSession();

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
    </main>
  );
}

export default App;
