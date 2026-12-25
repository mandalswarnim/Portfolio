import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

const { afterTasks } = vi.hoisted(() => ({ afterTasks: [] as (() => unknown)[] }));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => unknown) => afterTasks.push(task),
}));

const fetchMock = vi.fn<typeof fetch>();

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "Hello there",
  message: "I have a project for you.",
  elapsedMs: 10_000,
};

// The limiter keeps its state in the module, so each request gets its own IP by default.
let ipCounter = 0;
const nextIp = () => `ip-${++ipCounter}`;

function post(body: unknown, headers: Record<string, string | null> = {}) {
  const all = { host: "site.test", origin: "https://site.test", "x-real-ip": nextIp(), ...headers };
  return POST(
    new Request("https://site.test/api/contact", {
      method: "POST",
      headers: Object.entries(all).filter((h): h is [string, string] => h[1] !== null),
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

const sentEmail = (call = 0) => JSON.parse(String(fetchMock.mock.calls[call][1]?.body));

beforeEach(() => {
  afterTasks.length = 0;
  fetchMock.mockReset().mockImplementation(async () => new Response("{}"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("CONTACT_FROM", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("rejected requests", () => {
  it.each([
    ["missing", null],
    ["another site", "https://evil.test"],
    ["malformed", "null"],
  ])("refuses an origin that is %s", async (_, origin) => {
    expect((await post(valid, { origin })).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["malformed JSON", "{nope"],
    ["null", "null"],
    ["an array", "[]"],
    ["a string", '"hi"'],
  ])("refuses a body that is %s", async (_, body) => {
    expect((await post(body)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["name", 100],
    ["email", 200],
    ["subject", 200],
    ["message", 5000],
  ])("refuses a missing, blank or oversized %s", async (field, limit) => {
    for (const value of [undefined, "   ", "x".repeat(limit + 1)]) {
      const res = await post({ ...valid, [field]: value });
      expect(res.status).toBe(400);
      expect((await res.json()).error).toContain(field);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(["ada", "ada@example", "ada @example.com", "a@b.com\nBcc: c@d.com"])(
    "refuses the email address %j",
    async (email) => {
      expect((await post({ ...valid, email })).status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});

describe("spam traps", () => {
  it.each([
    ["a filled honeypot", { website: "https://spam.test" }],
    ["a too-fast submit", { elapsedMs: 500 }],
    ["no fill time", { elapsedMs: undefined }],
  ])("pretends to accept %s but sends nothing", async (_, extra) => {
    const res = await post({ ...valid, ...extra });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

it("limits each IP to five requests an hour", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const headers = { "x-real-ip": nextIp() };
  for (let i = 0; i < 5; i++) expect((await post(valid, headers)).status).toBe(200);

  expect((await post(valid, headers)).status).toBe(429);
  expect(fetchMock).toHaveBeenCalledTimes(5);
  expect((await post(valid)).status).toBe(200); // someone else

  vi.setSystemTime(Date.now() + 60 * 60 * 1000);
  expect((await post(valid, headers)).status).toBe(200);
});

describe("delivery", () => {
  it("emails the owner, with replies going to the visitor", async () => {
    const res = await post({ ...valid, details: { Plan: "Arete", Empty: " " } });
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.resend.com/emails");

    const email = sentEmail();
    expect(email.to).not.toContain(valid.email);
    expect(email.reply_to).toBe(valid.email);
    expect(email.subject).toContain(valid.subject);
    expect(email.text).toContain(valid.message);
    expect(email.text).toContain("Plan: Arete");
    expect(email.text).not.toContain("Empty");
    expect(afterTasks).toHaveLength(0); // no verified sender, so no acknowledgement
  });

  it("escapes every visitor value in the HTML version", async () => {
    const tag = `<img src=x onerror="a('b')">&`;
    const escaped = "&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;";
    await post({
      ...valid,
      name: `name${tag}`,
      email: "<b>@example.com",
      subject: `subject${tag}`,
      message: `message${tag}`,
      details: { [`key${tag}`]: `value${tag}` },
    });

    const { html } = sentEmail();
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<b>");
    for (const field of ["name", "subject", "message", "key", "value"]) expect(html).toContain(field + escaped);
  });

  it("reports an unavailable form when the API key is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await post(valid)).status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["the provider refuses", async () => new Response("provider detail", { status: 422 })],
    ["the network fails", async () => Promise.reject(new Error("provider detail"))],
  ])("reports a failure without its cause, and sends no acknowledgement, when %s", async (_, respond) => {
    vi.stubEnv("CONTACT_FROM", "Site <hello@site.test>");
    fetchMock.mockImplementation(respond);
    const res = await post(valid);
    expect(res.status).toBe(502);
    expect(await res.text()).not.toContain("provider detail");
    expect(afterTasks).toHaveLength(0);
  });

  it("acknowledges the visitor without repeating anything they typed", async () => {
    vi.stubEnv("CONTACT_FROM", "Site <hello@site.test>");
    expect((await post({ ...valid, details: { Plan: "Arete" } })).status).toBe(200);
    expect(afterTasks).toHaveLength(1);
    await afterTasks[0]();

    const { to, ...rest } = sentEmail(1);
    expect(to).toEqual([valid.email]);
    const content = JSON.stringify(rest);
    for (const typed of [valid.name, valid.email, valid.subject, valid.message, "Arete"]) {
      expect(content).not.toContain(typed);
    }
  });

  it("does not throw when the acknowledgement fails", async () => {
    vi.stubEnv("CONTACT_FROM", "Site <hello@site.test>");
    await post(valid);
    fetchMock.mockRejectedValue(new Error("down"));
    await expect(afterTasks[0]()).resolves.toBeUndefined();
  });
});
