import pg from "pg";
import {
  API_URL,
  TOKEN_URL,
  BankError,
  bankBalances,
  bankJson,
  bankMonth,
  bankRows,
  safeError,
  type MtlsFetcher,
} from "./sicoob.ts";

interface StatementEnv {
  SICOOB_CERT: MtlsFetcher;
  SICOOB_CLIENT_ID: string;
  SICOOB_ACCOUNT: string;
  BANK_DATABASE_URL: string;
  BANK_CONNECTION_ID: string;
}
let cached: { client: string; token: string; until: number } | undefined;
async function token(env: StatementEnv) {
  if (cached?.client === env.SICOOB_CLIENT_ID && cached.until > Date.now()) return cached.token;
  const body = await bankJson(env.SICOOB_CERT, TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.SICOOB_CLIENT_ID,
      scope: "cco_consulta openid",
    }),
  });
  if (typeof body.access_token !== "string" || !body.scope?.split(" ").includes("cco_consulta"))
    throw new BankError("O Sicoob não autorizou a consulta da conta.", "invalid_token");
  cached = {
    client: env.SICOOB_CLIENT_ID,
    token: body.access_token,
    until: Date.now() + Math.max(0, Math.min(Number(body.expires_in) || 0, 300) - 60) * 1000,
  };
  return cached.token;
}

export async function synchronize(env: StatementEnv, month: string) {
  const period = bankMonth(month);
  if (!/^\d+$/.test(env.SICOOB_ACCOUNT))
    throw new BankError("Conta bancária não configurada.", "missing_account");
  const db = new pg.Client({
    connectionString: env.BANK_DATABASE_URL,
    connectionTimeoutMillis: 10000,
    statement_timeout: 15000,
  });
  let lease: string | null = null;
  try {
    await db.connect();
    lease = (
      await db.query("SELECT public.office_bank_sync_claim($1) AS lease", [env.BANK_CONNECTION_ID])
    ).rows[0].lease;
    if (!lease)
      return {
        busy: true,
        message:
          "Uma atualização já está em andamento ou acabou de ser concluída. Aguarde alguns segundos.",
      };
    const accessToken = await token(env);
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      client_id: env.SICOOB_CLIENT_ID,
      Accept: "application/json",
    };
    const balance = bankBalances(
      await bankJson(env.SICOOB_CERT, `${API_URL}saldo?numeroContaCorrente=${env.SICOOB_ACCOUNT}`, {
        headers,
      }),
    );
    // The official Conta Corrente documentation limits requests to two per second.
    await new Promise((resolve) => setTimeout(resolve, 600));
    const query = new URLSearchParams({
      numeroContaCorrente: env.SICOOB_ACCOUNT,
      diaInicial: "01",
      diaFinal: period.through.slice(8),
      agruparCNAB: "false",
    });
    const rows = bankRows(
      await bankJson(
        env.SICOOB_CERT,
        `${API_URL}extrato/${Number(month.slice(5))}/${month.slice(0, 4)}?${query}`,
        { headers },
      ),
      month,
    );
    const changed = (
      await db.query("SELECT public.office_bank_apply_statement($1,$2,$3,$4,$5,$6) AS changed", [
        env.BANK_CONNECTION_ID,
        lease,
        period.from,
        period.through,
        JSON.stringify(rows),
        JSON.stringify(balance),
      ])
    ).rows[0].changed;
    return { busy: false, count: rows.length, changed, month, synced_at: new Date().toISOString() };
  } catch (error) {
    if (lease) {
      try {
        await db.query("SELECT public.office_bank_sync_finish($1,$2,$3,'[]','[]',$4)", [
          env.BANK_CONNECTION_ID,
          lease,
          period.from,
          safeError(error),
        ]);
      } catch {
        /* The lease expires even if the database connection was interrupted. */
      }
    }
    throw new BankError(safeError(error), error instanceof BankError ? error.code : "sync_failed");
  } finally {
    await db.end().catch(() => {});
  }
}
