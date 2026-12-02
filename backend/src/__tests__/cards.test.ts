import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

// auth.ts opens a MongoDB connection and reads .env: replace it, the tests must not need either.
vi.mock("../auth", () => ({
  auth: { handler: vi.fn(), api: { getSession: vi.fn() } },
  db: {},
}));

// The model must not touch the real database: keep toCard, stub create.
vi.mock("../models/Card", async (importOriginal) => {
  const original = await importOriginal<typeof import("../models/Card")>();
  return { ...original, cardModel: { create: vi.fn(), find: vi.fn(), findOneAndUpdate: vi.fn(), findOneAndDelete: vi.fn() } };
});

import { app } from "../app";
import { auth } from "../auth";
import { cardModel } from "../models/Card";

const getSession = vi.mocked(auth.api.getSession) as unknown as ReturnType<typeof vi.fn>;
const create = vi.mocked(cardModel.create) as unknown as ReturnType<typeof vi.fn>;

const find = vi.mocked(cardModel.find) as unknown as ReturnType<typeof vi.fn>;
const findOneAndUpdate = vi.mocked(cardModel.findOneAndUpdate) as unknown as ReturnType<typeof vi.fn>;

const findOneAndDelete = vi.mocked(cardModel.findOneAndDelete) as unknown as ReturnType<typeof vi.fn>;

const validBody = { question: "What does CORS stand for?", answer: "Cross-Origin Resource Sharing", topic: "web" };
const validPutBody = { ...validBody, known: true };
const cardId = "507f1f77bcf86cd799439011";

beforeEach(() => {
  getSession.mockReset();
  create.mockReset();
  find.mockReset();
  find.mockResolvedValue([]);
  findOneAndUpdate.mockReset();
  // Behaves like the model: returns the card with the new values (the filter finds it).
  findOneAndUpdate.mockImplementation(async (_filter: object, update: object) => ({
    _id: { toString: () => cardId },
    owner: "u1",
    ...update,
  }));
  findOneAndDelete.mockReset();
  // Behaves like the model: the filter finds the card and it is returned.
  findOneAndDelete.mockResolvedValue({ _id: { toString: () => cardId }, owner: "u1", ...validPutBody });
  getSession.mockResolvedValue({ user: { id: "u1", name: "Ada" } });
  // Behaves like the model: gives the document an _id and the default for known.
  create.mockImplementation(async (data: object) => ({
    _id: { toString: () => "c1" },
    known: false,
    ...data,
  }));
});

describe("GET /api/cards", () => {
  it("answers 401 without a login and reads nothing", async () => {
    getSession.mockResolvedValue(null);
    const res = await request(app).get("/api/cards");
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
    expect(find).not.toHaveBeenCalled();
  });

  it("answers 200 with an empty list when the user has no cards", async () => {
    const res = await request(app).get("/api/cards");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("asks only for the cards of the session user", async () => {
    await request(app).get("/api/cards").query({ owner: "someone-else" });
    expect(find).toHaveBeenCalledWith({ owner: "u1" });
  });

  it("asks only for known cards with ?known=true", async () => {
    await request(app).get("/api/cards").query({ known: "true" });
    expect(find).toHaveBeenCalledWith({ owner: "u1", known: true });
  });

  it("asks only for cards not known yet with ?known=false", async () => {
    await request(app).get("/api/cards").query({ known: "false" });
    expect(find).toHaveBeenCalledWith({ owner: "u1", known: false });
  });

  it("answers 400 for any other value of known and reads nothing", async () => {
    const res = await request(app).get("/api/cards").query({ known: "maybe" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(find).not.toHaveBeenCalled();
  });

  it("asks only for the cards of one topic with ?topic=web", async () => {
    await request(app).get("/api/cards").query({ topic: "web" });
    expect(find).toHaveBeenCalledWith({ owner: "u1", topic: "web" });
  });

  it("combines ?known=false and ?topic=web", async () => {
    await request(app).get("/api/cards").query({ known: "false", topic: "web" });
    expect(find).toHaveBeenCalledWith({ owner: "u1", known: false, topic: "web" });
  });

  it("does not filter when topic is empty", async () => {
    await request(app).get("/api/cards").query({ topic: "" });
    expect(find).toHaveBeenCalledWith({ owner: "u1" });
  });

  it("answers 400 when topic is given more than once and reads nothing", async () => {
    const res = await request(app).get("/api/cards?topic=web&topic=css");
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(find).not.toHaveBeenCalled();
  });

  it("asks only for the cards of one topic with ?topic=web", async () => {
    await request(app).get("/api/cards").query({ topic: "web" });
    expect(find).toHaveBeenCalledWith({ owner: "u1", topic: "web" });
  });

  it("combines ?known=false and ?topic=web", async () => {
    await request(app).get("/api/cards").query({ known: "false", topic: "web" });
    expect(find).toHaveBeenCalledWith({ owner: "u1", known: false, topic: "web" });
  });

  it("does not filter when topic is empty", async () => {
    await request(app).get("/api/cards").query({ topic: "" });
    expect(find).toHaveBeenCalledWith({ owner: "u1" });
  });

  it("answers 400 when topic is given more than once and reads nothing", async () => {
    const res = await request(app).get("/api/cards?topic=web&topic=css");
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
    expect(find).not.toHaveBeenCalled();
  });

  it("answers the cards with id, question, answer, topic and known only", async () => {
    find.mockResolvedValue([
      { _id: { toString: () => "c1" }, question: "q1", answer: "a1", topic: "web", known: true, owner: "u1" },
      { _id: { toString: () => "c2" }, question: "q2", answer: "a2", known: false, owner: "u1" },
    ]);
    const res = await request(app).get("/api/cards");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { id: "c1", question: "q1", answer: "a1", topic: "web", known: true },
      { id: "c2", question: "q2", answer: "a2", topic: "", known: false },
    ]);
  });
});

describe("POST /api/cards", () => {
  it("answers 401 without a login and creates nothing", async () => {
    getSession.mockResolvedValue(null);
    const res = await request(app).post("/api/cards").send(validBody);
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
    expect(create).not.toHaveBeenCalled();
  });

  it("answers 201 with the new card, known is false", async () => {
    const res = await request(app).post("/api/cards").send(validBody);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: "c1", ...validBody, known: false });
  });

  it("answers an empty topic when topic is missing", async () => {
    const { question, answer } = validBody;
    const res = await request(app).post("/api/cards").send({ question, answer });
    expect(res.status).toBe(201);
    expect(res.body.topic).toBe("");
  });

  it("takes the owner from the session, never from the body", async () => {
    await request(app).post("/api/cards").send({ ...validBody, owner: "someone-else" });
    expect(create).toHaveBeenCalledWith({ ...validBody, owner: "u1" });
  });

  it("ignores known and other extra fields from the body", async () => {
    const res = await request(app)
      .post("/api/cards")
      .send({ ...validBody, known: true, _id: "forged" });
    expect(res.status).toBe(201);
    expect(res.body.known).toBe(false);
    expect(create).toHaveBeenCalledWith({ ...validBody, owner: "u1" });
  });

  it("does not return the owner", async () => {
    const res = await request(app).post("/api/cards").send(validBody);
    expect(res.body).not.toHaveProperty("owner");
    expect(res.body).not.toHaveProperty("_id");
  });

  describe("answers 400 with a message and creates nothing", () => {
    it.each([
      ["question is missing", { answer: "a" }],
      ["question is only spaces", { question: "   ", answer: "a" }],
      ["answer is missing", { question: "q" }],
      ["answer is only spaces", { question: "q", answer: "  " }],
      ["question is longer than 200", { question: "x".repeat(201), answer: "a" }],
      ["answer is longer than 500", { question: "q", answer: "x".repeat(501) }],
      ["topic is longer than 40", { question: "q", answer: "a", topic: "x".repeat(41) }],
      ["question is not a string", { question: 42, answer: "a" }],
      ["topic is not a string", { question: "q", answer: "a", topic: 7 }],
    ])("when %s", async (_name, body) => {
      const res = await request(app).post("/api/cards").send(body);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe("string");
      expect(res.body.error.length).toBeGreaterThan(0);
      expect(create).not.toHaveBeenCalled();
    });

    it("when there is no body", async () => {
      const res = await request(app).post("/api/cards");
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error");
      expect(create).not.toHaveBeenCalled();
    });
  });

  it("accepts the maximum lengths", async () => {
    const res = await request(app)
      .post("/api/cards")
      .send({ question: "x".repeat(200), answer: "y".repeat(500), topic: "z".repeat(40) });
    expect(res.status).toBe(201);
  });
});

describe("PUT /api/cards/:id", () => {
  it("answers 401 without a login and changes nothing", async () => {
    getSession.mockResolvedValue(null);
    const res = await request(app).put(`/api/cards/${cardId}`).send(validPutBody);
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
    expect(findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("answers 200 with the updated card", async () => {
    const res = await request(app).put(`/api/cards/${cardId}`).send(validPutBody);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: cardId, ...validPutBody });
  });

  it("can mark a card as not known again", async () => {
    const res = await request(app).put(`/api/cards/${cardId}`).send({ ...validPutBody, known: false });
    expect(res.status).toBe(200);
    expect(res.body.known).toBe(false);
  });

  it("answers an empty topic when topic is missing", async () => {
    const { question, answer } = validBody;
    const res = await request(app).put(`/api/cards/${cardId}`).send({ question, answer, known: false });
    expect(res.status).toBe(200);
    expect(res.body.topic).toBe("");
  });

  it("looks for the card by id and session user, never by an owner from the body", async () => {
    await request(app).put(`/api/cards/${cardId}`).send({ ...validPutBody, owner: "someone-else" });
    const [filter, update] = findOneAndUpdate.mock.calls[0];
    expect(filter).toEqual({ _id: cardId, owner: "u1" });
    expect(update).toEqual(validPutBody);
  });

  it("does not return the owner", async () => {
    const res = await request(app).put(`/api/cards/${cardId}`).send(validPutBody);
    expect(res.body).not.toHaveProperty("owner");
    expect(res.body).not.toHaveProperty("_id");
  });

  describe("answers 400 with a message and changes nothing", () => {
    it.each([
      ["question is missing", { answer: "a", known: false }],
      ["question is only spaces", { question: "   ", answer: "a", known: false }],
      ["answer is missing", { question: "q", known: false }],
      ["answer is only spaces", { question: "q", answer: "  ", known: false }],
      ["known is missing", { question: "q", answer: "a" }],
      ["known is not a boolean", { question: "q", answer: "a", known: "yes" }],
      ["question is longer than 200", { question: "x".repeat(201), answer: "a", known: false }],
      ["answer is longer than 500", { question: "q", answer: "x".repeat(501), known: false }],
      ["topic is longer than 40", { question: "q", answer: "a", topic: "x".repeat(41), known: false }],
      ["question is not a string", { question: 42, answer: "a", known: false }],
      ["topic is not a string", { question: "q", answer: "a", topic: 7, known: false }],
    ])("when %s", async (_name, body) => {
      const res = await request(app).put(`/api/cards/${cardId}`).send(body);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe("string");
      expect(res.body.error.length).toBeGreaterThan(0);
      expect(findOneAndUpdate).not.toHaveBeenCalled();
    });

    it("when there is no body", async () => {
      const res = await request(app).put(`/api/cards/${cardId}`);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("error");
      expect(findOneAndUpdate).not.toHaveBeenCalled();
    });
  });

  it("answers 404 when the card does not exist or belongs to someone else", async () => {
    findOneAndUpdate.mockResolvedValue(null);
    const res = await request(app).put(`/api/cards/${cardId}`).send(validPutBody);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
  });

  it("answers 404, not 500, for an id that is not a valid id", async () => {
    const res = await request(app).put("/api/cards/not-an-id").send(validPutBody);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
    expect(findOneAndUpdate).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/cards/:id", () => {
  it("answers 401 without a login and deletes nothing", async () => {
    getSession.mockResolvedValue(null);
    const res = await request(app).delete(`/api/cards/${cardId}`);
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
    expect(findOneAndDelete).not.toHaveBeenCalled();
  });

  it("answers 204 without a body", async () => {
    const res = await request(app).delete(`/api/cards/${cardId}`);
    expect(res.status).toBe(204);
    expect(res.text).toBe("");
  });

  it("looks for the card by id and session user", async () => {
    await request(app).delete(`/api/cards/${cardId}`).query({ owner: "someone-else" });
    expect(findOneAndDelete).toHaveBeenCalledWith({ _id: cardId, owner: "u1" });
  });

  it("answers 404 when the card does not exist or belongs to someone else", async () => {
    findOneAndDelete.mockResolvedValue(null);
    const res = await request(app).delete(`/api/cards/${cardId}`);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
  });

  it("answers 404, not 500, for an id that is not a valid id", async () => {
    const res = await request(app).delete("/api/cards/not-an-id");
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
    expect(findOneAndDelete).not.toHaveBeenCalled();
  });
});
