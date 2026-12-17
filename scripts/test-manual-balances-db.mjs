import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

export async function testManualBalances({ admin, owner, other, outsider }) {
  const makeAccount = async (name, active = true) => {
    const id = randomUUID();
    await admin.query("SELECT office_finance_save_register($1,'account',$2)", [
      id,
      { name, active, opening_date: "2026-01-01", opening_cents: -5000 },
    ]);
    return id;
  };
  const account = await makeAccount("Conta manual de teste");
  const investment = await makeAccount("Aplicação RDC de teste");
  const inactive = await makeAccount("Conta inativa de teste", false);
  const connected = (await owner.query("SELECT account_id FROM office_bank_connections LIMIT 1"))
    .rows[0].account_id;
  const state = async () =>
    (await admin.query("SELECT office_finance_balance_state() AS accounts")).rows[0].accounts;
  const accounts = await state();
  assert.equal(accounts.find((item) => item.id === account).can_adjust, true);
  const save = (client, params) =>
    client.query("SELECT office_finance_adjust_balance($1,$2,$3,$4,$5,$6,$7)", params);
  const credit = [randomUUID(), account, "credit", "2026-01-03", 3000, "Entrada de teste", -5000];
  for (const target of [investment, inactive, connected]) {
    assert.equal(accounts.find((item) => item.id === target).can_adjust, false);
    await assert.rejects(save(admin, [randomUUID(), target, ...credit.slice(2)]), /manual ativa/);
  }
  await assert.rejects(save(outsider, credit), { code: "42501" });
  await assert.rejects(outsider.query("SELECT office_finance_balance_state()"), { code: "42501" });
  await assert.rejects(admin.query("DELETE FROM office_finance_balance_adjustments"), {
    code: "42501",
  });
  await assert.rejects(save(admin, [...credit.slice(0, 4), 0, "Inválida", -5000]), /valor/);
  await assert.rejects(
    save(admin, [...credit.slice(0, 3), "2025-12-25", ...credit.slice(4)]),
    /data/,
  );
  await assert.rejects(
    save(admin, [...credit.slice(0, 3), "2999-01-01", ...credit.slice(4)]),
    /data/,
  );
  await Promise.all([save(admin, credit), save(other, credit)]);
  await assert.rejects(save(other, [randomUUID(), ...credit.slice(1)]), /Já existe/);
  const opening = [
    randomUUID(),
    account,
    "opening",
    "2026-01-04",
    10000,
    "Abertura correta",
    -2000,
  ];
  await assert.rejects(save(admin, [...opening.slice(0, 6), -5000]), /saldo mudou/);
  await save(admin, opening);
  await assert.rejects(
    save(admin, [randomUUID(), ...opening.slice(1, 4), 12000, "Outra", -2000]),
    /Já existe/,
  );
  await save(admin, [randomUUID(), account, "credit", "2026-01-04", 200, "Mesmo dia", 10000]);
  await save(admin, [randomUUID(), account, "credit", "2026-01-02", 500, "Retroativo", -5000]);
  await save(admin, [randomUUID(), account, "credit", "2026-01-05", 100, "Após abertura", 10200]);
  const undo = (client, reason) =>
    client.query("SELECT office_finance_reverse_balance_adjustment($1,$2)", [opening[0], reason]);
  await assert.rejects(undo(outsider, "Não permitido"), { code: "42501" });
  await assert.rejects(undo(admin, " "), /motivo/);
  await undo(admin, "Correção");
  await undo(admin, "Reenvio");
  await save(admin, [randomUUID(), account, "opening", "2026-01-06", 0, "Zerar conta", -1200]);
  const { adjustments } = (await state()).find((item) => item.id === account);
  assert.equal(adjustments.length, 6);
  assert.equal(adjustments.find((item) => item.id === opening[0]).reversal_reason, "Correção");
  assert.equal(
    (
      await admin.query("SELECT action FROM office_finance_history WHERE entity_id=$1", [
        opening[0],
      ])
    ).rowCount,
    2,
  );
  console.log(
    "Manual balances passed: roles, account scope, duplicate/retry, retroactive opening, reset, reversal and audit.",
  );
}
