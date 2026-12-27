import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { read, put, get, remove, send } = vi.hoisted(() => ({
  read: vi.fn(), put: vi.fn(), get: vi.fn(), remove: vi.fn(), send: vi.fn(),
}));
vi.mock("@/lib/cms/queries", () => ({ getAnnouncement: read }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => ({ env: { NEXT_INC_CACHE_R2_BUCKET: { put, get, delete: remove } } }),
}));
import { POST } from "./route";

const announcement = {
  _id: "post-abc", _type: "post", title: "Studio notes", shareOnSocial: true,
  slug: { current: "notes" }, publishedAt: "2026-01-01", seo: {},
};

function deliver(secret = "hook") {
  return POST(new Request("https://kamiyonstudio.com/api/share", {
    method: "POST",
    headers: { authorization: `Bearer ${secret}` },
    body: JSON.stringify({ _id: announcement._id, socialCaption: "untrusted" }),
  }));
}

describe("Sanity social publication", () => {
  beforeEach(() => {
    vi.stubEnv("APP_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://kamiyonstudio.com");
    vi.stubEnv("SOCIAL_WEBHOOK_SECRET", "hook");
    vi.stubEnv("BUFFER_API_KEY", "test-only");
    vi.stubEnv("BUFFER_CHANNEL_IDS", "facebook,x,linkedin");
    vi.stubEnv("BUFFER_MODE", "draft");
    vi.stubGlobal("fetch", send);
    read.mockResolvedValue(announcement);
    const records = new Map<string, string>();
    put.mockImplementation(async (key, body, options) => {
      if (options?.onlyIf?.get("If-None-Match") === "*" && records.has(key)) return null;
      records.set(key, body);
      return {};
    });
    get.mockImplementation(async (key) => ({ text: async () => records.get(key) }));
    remove.mockImplementation(async (key) => records.delete(key));
    send.mockImplementation(async () => Response.json({
      data: { createPost: { post: { id: "buffer-post" } } },
    }));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetAllMocks();
  });

  it("never sends for staging, bad auth, missing credentials or an unapproved item", async () => {
    expect((await deliver("bad")).status).toBe(401);
    expect(read).not.toHaveBeenCalled();
    read.mockResolvedValueOnce({ ...announcement, shareOnSocial: false });
    expect((await deliver()).status).toBe(204);
    vi.stubEnv("APP_ENV", "staging");
    expect((await deliver()).status).toBe(404);
    vi.stubEnv("APP_ENV", "production");
    vi.stubEnv("BUFFER_API_KEY", "");
    expect((await deliver()).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("creates one draft per channel across parallel deliveries, using the published copy", async () => {
    await Promise.all([deliver(), deliver()]);
    expect((await deliver()).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(3);
    const channels = send.mock.calls.map(([url, init]) => {
      expect(url).toBe("https://api.buffer.com");
      const { input } = JSON.parse(init.body).variables;
      expect(input.saveToDraft).toBe(true);
      expect(input.text).toBe("Studio notes\n\nhttps://kamiyonstudio.com/blog/notes");
      return input.channelId;
    });
    expect(channels.sort()).toEqual(["facebook", "linkedin", "x"]);
  });

  it("only retries a channel which explicitly rejected the announcement", async () => {
    send.mockImplementationOnce(async () => Response.json({
      data: { createPost: { message: "Queue is full." } },
    }));
    expect((await deliver()).status).toBe(502);
    expect((await deliver()).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(4);
    expect(JSON.parse(send.mock.calls[3][1].body).variables.input.channelId).toBe("facebook");
  });

  it("ignores ineligible releases returned by the CMS", async () => {
    for (const change of [
      { seo: { noIndex: true } }, { publishedAt: "2099-01-01" }, { publishedAt: undefined },
      { _type: "portfolio", isPlaceholder: true }, { _id: "other" },
    ]) {
      read.mockResolvedValueOnce({ ...announcement, ...change });
      expect((await deliver()).status).toBe(204);
    }
    expect(send).not.toHaveBeenCalled();
  });

  it("queues only in explicit queue mode and flags uncertain delivery without duplicating it", async () => {
    vi.stubEnv("BUFFER_MODE", "queue");
    send.mockRejectedValueOnce(new Error("timeout"));
    expect((await deliver()).status).toBe(502);
    expect(JSON.parse(send.mock.calls[0][1].body).variables.input.saveToDraft).toBe(false);
    expect((await deliver()).status).toBe(502);
    expect(send).toHaveBeenCalledTimes(3);
  });
});
