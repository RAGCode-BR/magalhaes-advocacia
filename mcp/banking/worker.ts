import { handleBoleto } from "./boletos.ts";
import { BankError, bankMonth, safeError, type MtlsFetcher } from "./sicoob.ts";

interface Env {
  SICOOB_CERT: MtlsFetcher;
  SICOOB_CLIENT_ID: string;
  SICOOB_ACCOUNT: string;
  SICOOB_BENEFICIARY: string;
  BANK_DATABASE_URL: string;
  BANK_CONNECTION_ID: string;
  NEON_DATA_URL: string;
  APP_ORIGIN: string;
  STATEMENT_SERVICE_URL: string;
  STATEMENT_SERVICE_TOKEN: string;
}
// Both the admin endpoint and the cron use the same server-to-server call.
async function synchronize(env: Env, month: string) {
  bankMonth(month);
  if (!env.STATEMENT_SERVICE_TOKEN || !env.STATEMENT_SERVICE_URL)
    throw new BankError("Serviço de extrato não configurado.", "service_config");
  const target = new URL(env.STATEMENT_SERVICE_URL);
  if (target.protocol !== "https:" || target.username || target.password)
    throw new BankError("Endereço do serviço de extrato inválido.", "service_config");
  const response = await fetch(new URL(`/sync/${month}`, target), {
    method: "POST",
    headers: { Authorization: `Bearer ${env.STATEMENT_SERVICE_TOKEN}` },
    redirect: "manual",
    signal: AbortSignal.timeout(50000),
  });
  if (response.status === 502) {
    const data = await response.json().catch(() => null);
    if (typeof data?.error === "string" && data.error.length <= 320)
      throw new BankError(data.error, "statement_failed");
  }
  if (!response.ok)
    throw new BankError(
      "O serviço de extrato está indisponível. Tente novamente.",
      "service_unavailable",
    );
  const result = await response.json();
  if (result?.busy === true && typeof result.message === "string")
    return { busy: true, message: result.message };
  if (
    result?.busy !== false ||
    result.month !== month ||
    !Number.isSafeInteger(result.count) ||
    result.count < 0 ||
    !Number.isSafeInteger(result.changed) ||
    result.changed < 0 ||
    result.changed > result.count
  )
    throw new BankError("Resposta inválida do serviço de extrato.", "service_response");
  return {
    busy: false,
    month,
    count: result.count,
    changed: result.changed,
    synced_at: result.synced_at,
  };
}

function json(value: unknown, status = 200, origin?: string) {
  return Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...(origin ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {}),
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === "/health" && request.method === "GET")
      return json({ ok: true, service: "magalhaes-sicoob" });
    const origin = request.headers.get("Origin");
    if (origin && origin !== env.APP_ORIGIN) return json({ error: "Origem não autorizada." }, 403);
    const boletoAction = /^\/boletos\/(issue|query|pdf)$/.exec(path)?.[1];
    if (request.method === "OPTIONS" && (path === "/sync" || boletoAction))
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": env.APP_ORIGIN,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
          "Access-Control-Max-Age": "600",
          Vary: "Origin",
        },
      });
    if ((path !== "/sync" && !boletoAction) || request.method !== "POST")
      return json({ error: "Não encontrado." }, 404, origin || undefined);
    const authorization = request.headers.get("Authorization") || "";
    if (!/^Bearer [^\s]+$/.test(authorization) || authorization.length > 20000)
      return json(
        { error: "Entre no sistema para atualizar o extrato." },
        401,
        origin || undefined,
      );
    try {
      const auth = await fetch(`${env.NEON_DATA_URL}/rpc/office_bank_sync_authorize`, {
        method: "POST",
        headers: { Authorization: authorization, "Content-Type": "application/json" },
        body: "{}",
        redirect: "manual",
        signal: AbortSignal.timeout(10000),
      });
      if (!auth.ok && auth.status !== 401 && auth.status !== 403 && auth.status !== 400)
        throw new BankError(
          "Não foi possível validar sua sessão agora. Tente novamente.",
          "auth_unavailable",
        );
      const authResult = await auth.json().catch(() => null);
      if (!auth.ok || authResult !== true) {
        console.warn(
          "bank_authorization_denied",
          auth.status,
          typeof authResult?.code === "string" && /^[A-Z0-9_]{1,20}$/.test(authResult.code)
            ? authResult.code
            : "denied",
        );
        return json(
          { error: "Acesso restrito a administradores. Entre novamente se a sessão expirou." },
          403,
          origin || undefined,
        );
      }
      const body = await request.text();
      if (body.length > 512)
        return json({ error: "Solicitação inválida." }, 400, origin || undefined);
      if (boletoAction) {
        let input: { id?: string; nossoNumero?: string };
        try {
          input = JSON.parse(body);
        } catch {
          return json({ error: "Solicitação inválida." }, 400, origin || undefined);
        }
        if (
          !input ||
          typeof input.id !== "string" ||
          !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.id) ||
          (input.nossoNumero !== undefined && !/^\d{1,20}$/.test(input.nossoNumero))
        )
          return json({ error: "Boleto inválido." }, 400, origin || undefined);
        const result = await handleBoleto(env, boletoAction, input.id, input.nossoNumero);
        if ("pdf" in result)
          return new Response(result.pdf as BodyInit, {
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": `attachment; filename="boleto-${input.id}.pdf"`,
              "Cache-Control": "no-store",
              "X-Content-Type-Options": "nosniff",
              "Access-Control-Allow-Origin": env.APP_ORIGIN,
              Vary: "Origin",
            },
          });
        return json(result, 200, origin || undefined);
      }
      let month: string;
      try {
        month = JSON.parse(body).month;
        bankMonth(month);
      } catch {
        return json({ error: "Selecione um mês válido." }, 400, origin || undefined);
      }
      return json(await synchronize(env, month), 200, origin || undefined);
    } catch (error) {
      console.error("bank_sync_failed", error instanceof BankError ? error.code : "request_failed");
      return json({ error: safeError(error) }, 502, origin || undefined);
    }
  },
  async scheduled(_controller: unknown, env: Env): Promise<void> {
    const month = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" })
      .format(new Date())
      .slice(0, 7);
    try {
      const result = await synchronize(env, month);
      console.info("bank_scheduled_sync", month, result.busy ? "busy" : "completed");
    } catch (error) {
      console.error(
        "bank_scheduled_sync_failed",
        error instanceof BankError ? error.code : "sync_failed",
      );
      throw new Error("Falha na atualização agendada do extrato.");
    }
  },
};
