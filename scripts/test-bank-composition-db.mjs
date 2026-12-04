import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

export async function testBankComposition({ admin, owner, outsider }) {
  const {
    rows: [c],
  } = await owner.query(
    "SELECT id,account_id FROM office_bank_connections WHERE product='checking' AND enabled ORDER BY created_at LIMIT 1",
  );
  const movement = async (cents, text) =>
    (
      await owner.query(
        "INSERT INTO office_bank_transactions(connection_id,external_id,booked_on,description,amount_cents) VALUES($1,$2,'2026-11-16',$3,$4) RETURNING id",
        [c.id, randomUUID(), text, cents],
      )
    ).rows[0].id;
  const t = await movement(1000000, "PIX de teste");
  const parts = [];
  for (const cents of [800000, 200000]) {
    const entry = randomUUID();
    await admin.query(
      "INSERT INTO office_finance_entries(id,group_id,installment,installment_count,kind,description,category,competence_date,due_date,amount_cents) VALUES($1,$1,1,1,'income','Teste composição','Teste','2026-11-16','2026-11-16',$2)",
      [entry, cents],
    );
    if (cents === 800000) {
      const {
        rows: [s],
      } = await admin.query(
        "INSERT INTO office_finance_settlements(entry_id,amount_cents,settled_on,account_id) VALUES($1,$2,'2026-11-16',$3) RETURNING id",
        [entry, cents, c.account_id],
      );
      parts.push({ kind: "settlement", id: s.id, cents });
    } else parts.push({ kind: "entry", id: entry, cents });
  }
  const call = (actor, items) =>
    actor.query("SELECT office_bank_reconcile_parts($1,$2,$3)", [
      t,
      c.account_id,
      JSON.stringify(items),
    ]);
  await assert.rejects(call(outsider, parts), /administradores/);
  await assert.rejects(call(admin, [parts[0], parts[0]]), /duas vezes/);
  await assert.rejects(call(admin, [parts[0], { ...parts[1], cents: 1 }]), /soma/);
  const overview = async () =>
    (await admin.query("select office_bank_overview('2026-11-01','all') as v")).rows[0].v;
  const before = await overview();
  await call(admin, parts);
  const after = await overview();
  assert.deepEqual(after.totals, { ...before.totals, pending: before.totals.pending - 1 });
  assert.deepEqual(
    after.rows.find((r) => r.id === t).parts.map((p) => p.cents),
    [800000, 200000],
  );
  await assert.rejects(call(admin, parts), /já conciliado/);
  await admin.query("select office_bank_unreconcile($1,'Teste')", [t]);
  assert.equal(
    (
      await admin.query(
        "select count(*)::int n from office_bank_reconciliations where transaction_id=$1",
        [t],
      )
    ).rows[0].n,
    0,
  );
  assert.equal(
    (
      await admin.query("select settled_cents from office_finance_entries where id=$1", [
        parts[1].id,
      ])
    ).rows[0].settled_cents,
    200000,
  );

  const rdc = randomUUID();
  await admin.query("SELECT office_finance_save_register($1,'account',$2)", [
    rdc,
    { name: "RDC teste", opening_cents: 0, opening_date: "2026-01-01", active: true },
  ]);
  for (const cents of [-10100, 5500]) {
    const tx = await movement(cents, cents < 0 ? "RDC AUTOMÁTICO" : "RESGATE RDC AUTOMÁTICO");
    const transfer = randomUUID();
    if (cents > 0)
      await admin.query("SELECT office_finance_transfer($1,$2)", [
        transfer,
        {
          from_account: rdc,
          to_account: c.account_id,
          amount_cents: cents,
          transferred_on: "2026-11-16",
          description: "Resgate existente",
        },
      ]);
    await admin.query("SELECT office_bank_record_rdc($1,$2)", [tx, rdc]);
    const {
      rows: [row],
    } = await admin.query(
      "select f.* from office_finance_transfers f join office_bank_reconciliations r on r.transfer_id=f.id where r.transaction_id=$1",
      [tx],
    );
    assert.equal(row.from_account, cents < 0 ? c.account_id : rdc);
    assert.equal(row.to_account, cents < 0 ? rdc : c.account_id);
    if (cents > 0) assert.equal(row.id, transfer);
    await assert.rejects(
      admin.query("SELECT office_bank_record_rdc($1,$2)", [tx, rdc]),
      /já conciliada/,
    );
  }
}
