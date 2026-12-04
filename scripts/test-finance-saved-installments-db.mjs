import assert from "node:assert/strict";

export async function testSavedInstallments({ admin, outsider }) {
  for (const [kind, paid] of [["income", 0], ["expense", 3000]]) {
    await admin.query("BEGIN");
    try {
      const { rows: [entry] } = await admin.query(
        `INSERT INTO public.office_finance_entries
          (group_id, installment, installment_count, kind, description, category, competence_date, due_date, amount_cents)
         VALUES (gen_random_uuid(),1,1,$1,'Serviço','Teste','2026-01-01','2026-01-10',10001)
         RETURNING id, group_id`, [kind]);
      if (paid) await admin.query(
        "INSERT INTO public.office_finance_settlements(entry_id,amount_cents,settled_on) VALUES($1,$2,'2026-01-10')",
        [entry.id, paid]);
      const { rows: [before] } = await admin.query(
        "SELECT updated_at::text AS version FROM public.office_finance_entries WHERE id=$1", [entry.id]);
      const query = "SELECT public.office_finance_edit_entry($1,$2)";
      const payload = { split_count: 3, expected_updated_at: before.version, amount_cents: 10001,
        description: "Serviço", category: "Teste", competence_date: "2026-01-01", due_date: "2026-01-31" };
      await assert.rejects(outsider.query(query, [entry.id, payload]), /administradores/);
      await admin.query(query, [entry.id, payload]);
      const { rows } = await admin.query(
        `SELECT id, amount_cents, settled_cents, due_date::text AS due, installment_count
         FROM public.office_finance_entries WHERE group_id=$1 ORDER BY installment`, [entry.group_id]);
      assert.equal(rows[0].id, entry.id);
      assert.ok(rows.every(r=>r.installment_count===rows.length));
      assert.equal(rows[0].settled_cents, paid);
      assert.deepEqual(rows.map(r=>r.amount_cents), paid ? [3000,2334,2334,2333] : [3334,3334,3333]);
      assert.deepEqual(rows.slice(paid ? 1 : 0).map(r=>r.due), ["2026-01-31","2026-02-28","2026-03-31"]);
      if (paid) assert.equal(rows[0].due, "2026-01-10");
      await assert.rejects(admin.query(query, [entry.id, payload]), /mudou|avulsos/);
    } finally { await admin.query("ROLLBACK"); }
  }
}
