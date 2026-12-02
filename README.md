# Challenges: Recap Project 8

> 💡 This recap project has one challenge. The whole task is on this page: the app, the structure, the API contract and the tickets. There is no template and no starter: you create the repository and both projects yourself. How you use Claude Code is up to you.

## Flashcards: Full Stack with Login

Difficulty: 🔥🔥🔥

Build a flashcard app. Every user logs in with GitHub and manages their own cards. A card has a question on the front and an answer on the back. While practicing, the user marks a card as "known".

Work in your own repository, individually. Work through the tickets in order, with one branch and one pull request per ticket. Tickets 1 to 7 are required, the bonus tickets at the end are optional. Plan your time: tickets 1 and 2 (setup and login) should be done at the end of Monday, the rest is for Tuesday. Make sure you can explain every route and every component of your app, also the ones you did not write yourself.

## Table of Contents

- [Before You Start](#before-you-start)
- [Stack](#stack)
- [Structure of the Repository](#structure-of-the-repository)
- [API Contract](#api-contract)
- [Tickets](#tickets)
- [Bonus Tickets](#bonus-tickets)

## Before You Start

- A **GitHub account** and a **GitHub OAuth App** (as in Backend OAuth Basic).
  - The callback URL is `http://localhost:5173/api/auth/callback/github` (the address of the page, port 5173, not 3001).
  - You can use the OAuth App of Backend OAuth Basic: its callback URL is already right.
  - A wrong callback URL is the most common reason why the login fails.
- A **MongoDB Atlas cluster** with a database user and network access for the place where you work (as in Databases and MongoDB). Use your own database, for example `flashcards`.
- **Bruno**, to check your API. The card routes need a login: log in in the page, copy the session cookie (`better-auth.session_token`) from the browser (DevTools, Application, Cookies) and send it in a `Cookie` header in Bruno.

## Stack

| Part     | Technology                                                                                          |
| -------- | --------------------------------------------------------------------------------------------------- |
| Backend  | Node.js, Express 5, TypeScript, mongoose with MongoDB, Better Auth for the GitHub login, Vitest and Supertest for tests |
| Frontend | React, Vite and TypeScript, SWR for loading the cards, Vitest and Testing Library for tests         |

## Structure of the Repository

One Git repository with two separate projects. Each has its own `package.json`, its own dependencies, its own scripts and its own `.gitignore`.

```
flashcards/
├── README.md
├── backend/
│   ├── package.json
│   ├── .gitignore        # includes .env
│   ├── .env.example
│   └── src/
└── frontend/
    ├── package.json
    ├── .gitignore
    └── src/
```

- No `package.json` in the root folder, no workspaces, and no code or configuration that both projects share (the root `README.md` is the only file outside the two folders).
- The `Card` type is written once in the backend and once in the frontend. That is on purpose.
- You start the two projects in two terminals: `npm run dev` in `backend/` (port 3001) and `npm run dev` in `frontend/` (port 5173).
- The page calls `/api` on its own address, and Vite forwards `/api` to the backend on port 3001 (`server.proxy`), as in Backend OAuth Basic. For the browser, page and API are one address: the login cookie travels by itself and the backend needs no CORS settings.

## API Contract

All errors have the shape `{ "error": "message" }`. A card in a response looks like this, without `_id`, `__v` and the owner:

```json
{
  "id": "6740c1f0a1b2c3d4e5f60718",
  "question": "What does CORS stand for?",
  "answer": "Cross-Origin Resource Sharing",
  "topic": "web",
  "known": false
}
```

| Route                  | Request body                      | Success                              | Errors                  |
| ---------------------- | --------------------------------- | ------------------------------------ | ----------------------- |
| `GET /api/health`      | –                                 | 200 `{ "status": "ok" }`             | –                       |
| `GET /api/me`          | –                                 | 200 the user (`name`, at least)      | 401 not logged in       |
| `GET /api/cards`       | – (optional query `known`, `topic`) | 200 array of your cards          | 400 invalid query, 401  |
| `POST /api/cards`      | `{ question, answer, topic? }`    | 201 the new card, `known` is `false` | 400 invalid, 401        |
| `PUT /api/cards/:id`   | `{ question, answer, topic, known }` | 200 the updated card              | 400 invalid, 401, 404   |
| `DELETE /api/cards/:id`| –                                 | 204 without body                     | 401, 404                |

### Rules

- **Validation:** `question` and `answer` are required and not empty after trimming. Maximum length: question 200, answer 500, topic 40. `topic` is optional, an empty string is fine.
- **Ownership:** a card belongs to the user who created it. The owner comes from the session, never from the request body.
- **404, never 403:** an id that does not exist, is not a valid id, or belongs to another user is a 404, so that ids of others do not leak.
- **PUT replaces all four fields**, so the checkbox "known" sends the current text together with the new `known`. `question`, `answer` and `known` are required: if one is missing or has the wrong type (`known` must be `true` or `false`), the answer is a 400 and nothing is changed. A missing `topic` means an empty topic.
- **Filter:** `GET /api/cards?known=true` returns only known cards, `?known=false` only cards not known yet. `?topic=web` returns only cards with exactly this topic (spaces around it are ignored, an empty `topic` means no filter). The two can be combined: `?known=false&topic=web`. Without query parameters you get all cards. Any other value of `known`, or `topic` given more than once, is a 400.
- **Login routes** (login, callback, logout) are the ones from Better Auth. How you name them is up to you, as long as the frontend can log in and out.

## Tickets

### Ticket 1: Setup

Create the repository and both projects. A tip: do it in small steps, first the backend, then the frontend, then the README, and do not ask for everything in one prompt.

**Done when:**

- [ ] The repository is on GitHub. `backend/.env` is not in it. `backend/.env.example` lists every variable your backend needs, with placeholders instead of real values.
- [ ] In `backend/`: `npm run dev` starts the server on port 3001 and `npm test` is green with one smoke test of `GET /api/health`. `npm test` runs the tests once and ends (no watch mode).
- [ ] The backend has the JSON parser, the health route, a 404 for unknown routes and one central error handler that answers with `{ "error": ... }`.
- [ ] In `frontend/`: `npm run dev` opens the page on port 5173 and `npm test` is green with one smoke test of the `App` component. `vite.config.ts` forwards `/api` to `http://localhost:3001` and fixes the port (`strictPort`), because the GitHub callback URL uses port 5173.
- [ ] The `README.md` in the root has the commands that start both projects.

### Ticket 2: Login and Logout

Log in with GitHub and protect the routes.

**Done when:**

- [ ] The page shows a "Log in with GitHub" button when you are not logged in. After the login it shows your name and a logout button. Logout works.
- [ ] `GET /api/me` returns the user when logged in and 401 otherwise.
- [ ] A `requireAuth` middleware protects all `/api/cards` routes (401 without a login). `/api/health` stays public.
- [ ] Your OAuth secrets are in `backend/.env`, not in the code, the history or a pull request. `BETTER_AUTH_URL` is the address of the page (`http://localhost:5173`), not of the backend.
- [ ] If the backend cannot be reached, the page says so. It does not show the login button as if nobody were logged in.
- [ ] No second login method: no passwords, no registration.
- [ ] `npm test` in `backend/` stays green. Your app now needs environment variables when it loads, and the tests must not depend on your `.env`.

### Ticket 3: Add a Card

**Done when:**

- [ ] The page has a form with question, answer and topic. A card is added with `POST /api/cards` and appears in the list.
- [ ] The API validates as described above and answers 400 with a useful message. The form shows that message.
- [ ] The card belongs to the logged-in user.

### Ticket 4: See My Cards

**Done when:**

- [ ] The page loads the cards with `GET /api/cards` and shows them. Only your own cards are in the list.
- [ ] The page shows a loading state, an error state (for example: stop the backend while the page is open, then reload the list) and an empty state.
- [ ] A second user sees none of your cards. Check it with a second GitHub account, or with the test of ticket 7.

### Ticket 5: Edit a Card and Mark It as Known

**Done when:**

- [ ] You can change question, answer and topic of a card, and you can mark it as known and not known again, with `PUT /api/cards/:id`.
- [ ] The list shows the new values after the request, also after a reload.
- [ ] A PUT with an empty or a missing question answers 400 and does not change the card. An unknown id answers 404.

### Ticket 6: Delete a Card

**Done when:**

- [ ] You can delete a card in the page. It is gone after a reload.
- [ ] `DELETE /api/cards/:id` answers 204 without a body. An unknown id, or the id of a card of another user, answers 404.

### Ticket 7: Tests

Keep it small. Show that the most important rules hold.

**Done when** `npm test` is green in both projects and contains at least:

- [ ] **Backend**, three tests with Supertest:
  - a request without login answers 401,
  - a POST with an invalid card answers 400,
  - a user cannot reach the card of another user (404).

  How you act as a logged-in user in a test is up to you. One way is to stub the session lookup with `vi.spyOn`, as you did with the model in Backend Testing. Tests must not write to your real database.
- [ ] **Frontend**, one test with Testing Library: the form shows the error message when the API answers 400. The test needs no backend: stub `fetch` or your API module.
- [ ] Check that each test can fail: break the code on purpose, see it go red, and fix it again.

## Bonus Tickets

Do these only when tickets 1 to 7 are done. Work on them in any order.

### Bonus: Practice Mode

Difficulty: 🔥🔥

A "Practice" view shows one card at a time with the question only. A click reveals the answer. Then you mark the card as known or not known, and the next card appears. Use the data you already load. No new API route is needed.

### Bonus: Filter the Cards

Difficulty: 🔥🔥

Show only the cards of one topic, or only the cards that are not known yet. Do the filtering in the API (for example `GET /api/cards?known=false&topic=web`) and add the new query parameters to your API contract in the README.

### Bonus: Expired Session

Difficulty: 🔥🔥

When the session ends while the page is open, the next request answers 401. Catch that in the frontend and send the user to the login page, with a short message, instead of showing a broken list.

### Bonus: E2E Test

Difficulty: 🔥🔥🔥

Write a Playwright test for the main flow: add a card, mark it as known, delete it. It needs a logged-in user. Find a way that does not use the real GitHub login, and that exists only in the test setup. Never add a way to log in without GitHub to the code that runs outside of a test.

---

# Running the Project

Two projects, two terminals. Install the dependencies once in each folder with `npm install`.

```bash
# Terminal 1: backend on http://localhost:3001
cd backend
cp .env.example .env   # then fill in the real values
npm run dev

# Terminal 2: frontend on http://localhost:5173
cd frontend
npm run dev
```

Tests (run once, no watch mode): `npm test` in `backend/` and in `frontend/`.
