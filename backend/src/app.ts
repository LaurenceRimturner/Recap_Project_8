import express from "express";
import type { ErrorRequestHandler } from "express";
import { cardsRouter } from "./routes/cards";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth";

export const app = express();

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// FOURTH /api/me
app.get("/api/me", async (request, response) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(request.headers),
  });
  if (!session) {
    response.status(401).json({ error: "Not logged in" });
    return;
  }

  response.json({ name: session.user.name });
});

// FIFTH CARDS ROUTER
app.use("/api/cards", cardsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  const status = typeof err.status === "number" ? err.status : 500;
  res
    .status(status)
    .json({ error: status === 500 ? "Internal server error" : err.message });
};
app.use(errorHandler);
