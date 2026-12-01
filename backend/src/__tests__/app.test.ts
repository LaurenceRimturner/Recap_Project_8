import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

// auth.ts opens a MongoDB connection and reads .env: replace it, the tests must not need either.
vi.mock("../auth", () => ({
  auth: { handler: vi.fn(), api: { getSession: vi.fn() } },
  db: {},
}));

// The cards route reads from the model: stub it, the tests must not touch the real database.
vi.mock("../models/Card", async (importOriginal) => {
  const original = await importOriginal<typeof import("../models/Card")>();
  return { ...original, cardModel: { create: vi.fn(), find: vi.fn().mockResolvedValue([]) } };
});

import { app } from "../app";
import { auth } from "../auth";

const getSession = vi.mocked(auth.api.getSession) as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  getSession.mockReset();
});

describe("GET /api/health", () => {
  it("answers 200 with status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("stays public: no session lookup", async () => {
    await request(app).get("/api/health");
    expect(getSession).not.toHaveBeenCalled();
  });
});

describe("GET /api/me", () => {
  it("answers 401 without a login", async () => {
    getSession.mockResolvedValue(null);
    const res = await request(app).get("/api/me");
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
  });

  it("answers 200 with the name when logged in", async () => {
    getSession.mockResolvedValue({ user: { id: "u1", name: "Ada" } });
    const res = await request(app).get("/api/me");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ name: "Ada" });
  });
});

describe("/api/cards", () => {
  it("answers 401 without a login", async () => {
    getSession.mockResolvedValue(null);
    const res = await request(app).get("/api/cards");
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty("error");
  });

  it("lets a logged-in user through (no 401)", async () => {
    getSession.mockResolvedValue({ user: { id: "u1", name: "Ada" } });
    const res = await request(app).get("/api/cards");
    expect(res.status).not.toBe(401);
  });
});
