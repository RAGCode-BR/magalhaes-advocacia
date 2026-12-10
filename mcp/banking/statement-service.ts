import { createHash, timingSafeEqual } from "node:crypto";
import https from "node:https";
import { BankError, TOKEN_URL, bankMonth, safeError, type MtlsFetcher } from "./sicoob.ts";
import { synchronize } from "./sync.ts";

function authorized(request: Request, token: string | undefined) {
  if (!token || token.length < 32) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(request.headers.get("Authorization") ?? ""), hash(`Bearer ${token}`));
}

// This client only reads the configured bank account. Node presents the certificate
// and its chain directly to the bank during the TLS handshake.
function bankClient(): MtlsFetcher {
  const cert = process.env.SICOOB_CERT_CHAIN;
  const key = process.env.SICOOB_PRIVATE_KEY;
  if (!cert || !key) throw new Error("Missing bank certificate");
  return {
    fetch(input, init = {}) {
      const url = new URL(input);
      const method = init.method ?? "GET";
      const statement =
        url.origin === "https://api.sicoob.com.br" &&
        /^\/conta-corrente\/v4\/(saldo|extrato\/\d{1,2}\/\d{4})$/.test(url.pathname);
      if (!((method === "POST" && url.href === TOKEN_URL) || (method === "GET" && statement)))
        throw new Error("Unexpected bank endpoint");
      return new Promise((resolve, reject) => {
        const req = https.request(
          url,
          {
            method,
            cert,
            key,
            rejectUnauthorized: true,
            minVersion: "TLSv1.2",
            headers: Object.fromEntries(new Headers(init.headers).entries()),
            signal: init.signal ?? AbortSignal.timeout(20000),
          },
          (res) => {
            const chunks: Buffer[] = [];
            let size = 0;
            res.on("error", reject);
            res.on("data", (chunk: Buffer) => {
              size += chunk.length;
              if (size > 16 * 1024 * 1024) {
                req.destroy(new Error("Bank response exceeds limit"));
                return;
              }
              chunks.push(chunk);
            });
            res.on("end", () => {
              const status = res.statusCode ?? 502;
              const empty = [204, 205, 304].includes(status);
              resolve(
                new Response(empty ? null : new Uint8Array(Buffer.concat(chunks)), { status }),
              );
            });
          },
        );
        req.on("error", reject);
        req.end(init.body?.toString());
      });
    },
  };
}

const reply = (value: unknown, status: number) =>
  Response.json(value, { status, headers: { "Cache-Control": "no-store" } });

export default {
  async fetch(request: Request) {
    const month = /^\/sync\/(\d{4}-\d{2})$/.exec(new URL(request.url).pathname)?.[1];
    if (!month || request.method !== "POST") return reply({ error: "Não encontrado." }, 404);
    if (!authorized(request, process.env.STATEMENT_SERVICE_TOKEN))
      return reply({ error: "Acesso restrito." }, 401);
    try {
      bankMonth(month);
    } catch {
      return reply({ error: "Mês inválido." }, 400);
    }
    try {
      // This branch also injects an owner DSN by default. Only use the
      // explicitly provisioned importer identity for banking operations.
      const database = new URL(process.env.STATEMENT_DATABASE_URL ?? "");
      if (
        database.username !== "magalhaes_sicoob" ||
        database.pathname !== "/magalhaes" ||
        !/^ep-weathered-hat-b4vy9dtp(-pooler)?\.c-6\.us-east-2\.aws\.neon\.tech$/.test(
          database.hostname,
        )
      )
        throw new Error("Unexpected banking database");
      database.searchParams.set("sslmode", "verify-full");
      const result = await synchronize(
        {
          SICOOB_CERT: bankClient(),
          SICOOB_CLIENT_ID: process.env.SICOOB_CLIENT_ID ?? "",
          SICOOB_ACCOUNT: process.env.SICOOB_ACCOUNT ?? "",
          BANK_CONNECTION_ID: process.env.BANK_CONNECTION_ID ?? "",
          BANK_DATABASE_URL: database.href,
        },
        month,
      );
      return reply(result, 200);
    } catch (error) {
      console.error(
        "statement_sync_failed",
        error instanceof BankError ? error.code : "sync_failed",
      );
      return reply({ error: safeError(error) }, 502);
    }
  },
};
