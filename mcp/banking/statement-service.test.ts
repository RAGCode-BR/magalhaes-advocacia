import { afterEach, expect, it, vi } from "vitest";
import handler from "./statement-service";
afterEach(() => vi.unstubAllEnvs());

it("requires the service credential even if a browser provides a user token", async () => {
  vi.stubEnv("STATEMENT_SERVICE_TOKEN", "test-internal-service-secret-0000000");
  const result = await handler.fetch(
    new Request("https://local/sync/2026-11", {
      method: "POST",
      headers: { Authorization: "Bearer browser-login" },
    }),
  );
  expect(result.status).toBe(401);
});
it("validates the month before loading the bank credentials", async () => {
  const token = "test-internal-service-secret-0000000";
  vi.stubEnv("STATEMENT_SERVICE_TOKEN", token);
  const result = await handler.fetch(
    new Request("https://local/sync/2026-13", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    }),
  );
  expect(result.status).toBe(400);
});
