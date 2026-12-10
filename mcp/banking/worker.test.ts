import { afterEach, describe, expect, it, vi } from "vitest";
import worker from "./worker";
const env = {
  APP_ORIGIN: "https://ragcode-br.github.io",
  NEON_DATA_URL: "https://data.example.test/rest/v1",
} as any;
afterEach(() => vi.unstubAllGlobals());
describe("bank endpoint access", () => {
  it("refuses anonymous calls and requests from other sites", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(
      (await worker.fetch(new Request("https://bank.test/sync", { method: "POST" }), env)).status,
    ).toBe(401);
    expect(
      (
        await worker.fetch(
          new Request("https://bank.test/sync", {
            method: "POST",
            headers: { Origin: "https://other.test" },
          }),
          env,
        )
      ).status,
    ).toBe(403);
    for (const action of ["issue", "query", "pdf"])
      expect(
        (
          await worker.fetch(
            new Request(`https://bank.test/boletos/${action}`, { method: "POST" }),
            env,
          )
        ).status,
      ).toBe(401);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("requires the authenticated admin RPC, not a decoded JWT claim", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json(false));
    vi.stubGlobal("fetch", fetch);
    const response = await worker.fetch(
      new Request("https://bank.test/sync", {
        method: "POST",
        headers: { Authorization: "Bearer fake-token" },
        body: '{"month":"2026-11"}',
      }),
      env,
    );
    expect(response.status).toBe(403);
    expect(fetch.mock.calls[0][0]).toBe(
      "https://data.example.test/rest/v1/rpc/office_bank_sync_authorize",
    );
    expect(fetch.mock.calls[0][1].redirect).toBe("manual");
  });
  it("distinguishes authorization service outages from permission denial", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 503 })));
    expect(
      (
        await worker.fetch(
          new Request("https://bank.test/boletos/issue", {
            method: "POST",
            headers: { Authorization: "Bearer token" },
            body: "{}",
          }),
          env,
        )
      ).status,
    ).toBe(502);
  });
  it("rejects invalid periods before accessing the banking credentials", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(true)));
    const response = await worker.fetch(
      new Request("https://bank.test/sync", {
        method: "POST",
        headers: { Authorization: "Bearer token" },
        body: '{"month":"2026-13"}',
      }),
      env,
    );
    expect(response.status).toBe(400);
  });
});

describe("statement service", () => {
  const serviceEnv = {
    ...env,
    STATEMENT_SERVICE_URL: "https://statement.example.test",
    STATEMENT_SERVICE_TOKEN: "example-private-service-token",
  };
  it("validates the administrator then sends only the month and the service credential", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(true))
      .mockResolvedValueOnce(
        Response.json({ busy: false, count: 2, changed: 1, month: "2026-11" }),
      );
    vi.stubGlobal("fetch", fetch);
    const r = await worker.fetch(
      new Request("https://bank.test/sync", {
        method: "POST",
        headers: { Authorization: "Bearer user-session" },
        body: '{"month":"2026-11"}',
      }),
      serviceEnv,
    );
    expect(r.status).toBe(200);
    const [url, options] = fetch.mock.calls[1];
    expect(url.href).toBe("https://statement.example.test/sync/2026-11");
    expect(options.headers.Authorization).toBe("Bearer example-private-service-token");
    expect(options.redirect).toBe("manual");
    expect((await r.json()).changed).toBe(1);
  });
  it("fails the scheduled run when the statement service is unavailable", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetch);
    await expect(worker.scheduled({}, serviceEnv)).rejects.toThrow("Falha na atualização agendada");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0].pathname).toMatch(/^\/sync\/\d{4}-\d{2}$/);
  });
});
