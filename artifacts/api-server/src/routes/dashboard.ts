import { Router, type IRouter, type Request, type Response } from "express";
import { db, companiesTable, documentsTable } from "@workspace/db";
import type { Company, DocumentRow } from "@workspace/db";
import { desc, eq, gte, sql } from "drizzle-orm";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_BY_KEY } from "../lib/documentTypes";

const router: IRouter = Router();

function serializeCompany(c: Company) {
  return { ...c, createdAt: c.createdAt.toISOString() };
}

function serializeDocument(d: DocumentRow, c?: Company | null) {
  return {
    id: d.id,
    companyId: d.companyId,
    company: c ? serializeCompany(c) : undefined,
    type: d.type,
    title: d.title,
    reference: d.reference,
    status: d.status,
    data: d.data,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  };
}

router.get("/dashboard/summary", async (_req: Request, res: Response) => {
  const [{ totalCompanies }] = await db
    .select({ totalCompanies: sql<number>`count(*)::int` })
    .from(companiesTable);
  const [{ totalDocuments }] = await db
    .select({ totalDocuments: sql<number>`count(*)::int` })
    .from(documentsTable);

  const startOfMonth = new Date();
  startOfMonth.setUTCDate(1);
  startOfMonth.setUTCHours(0, 0, 0, 0);
  const [{ documentsThisMonth }] = await db
    .select({ documentsThisMonth: sql<number>`count(*)::int` })
    .from(documentsTable)
    .where(gte(documentsTable.createdAt, startOfMonth));

  const statusRows = await db
    .select({
      status: documentsTable.status,
      count: sql<number>`count(*)::int`,
    })
    .from(documentsTable)
    .groupBy(documentsTable.status);
  const statusMap = new Map<string, number>();
  for (const r of statusRows) statusMap.set(r.status, Number(r.count));

  const typeRows = await db
    .select({
      type: documentsTable.type,
      count: sql<number>`count(*)::int`,
    })
    .from(documentsTable)
    .groupBy(documentsTable.type);
  const typeMap = new Map<string, number>();
  for (const r of typeRows) typeMap.set(r.type, Number(r.count));

  const byType = DOCUMENT_TYPES.map((t) => ({
    type: t.key,
    label: t.label,
    count: typeMap.get(t.key) ?? 0,
  }));
  for (const [type, count] of typeMap) {
    if (!DOCUMENT_TYPE_BY_KEY[type]) {
      byType.push({ type, label: type, count });
    }
  }

  const byCompanyRows = await db
    .select({
      companyId: documentsTable.companyId,
      companyName: companiesTable.name,
      count: sql<number>`count(*)::int`,
    })
    .from(documentsTable)
    .innerJoin(companiesTable, eq(documentsTable.companyId, companiesTable.id))
    .groupBy(documentsTable.companyId, companiesTable.name)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

  res.json({
    totalCompanies: Number(totalCompanies ?? 0),
    totalDocuments: Number(totalDocuments ?? 0),
    documentsThisMonth: Number(documentsThisMonth ?? 0),
    draftCount: statusMap.get("draft") ?? 0,
    generatedCount: statusMap.get("generated") ?? 0,
    archivedCount: statusMap.get("archived") ?? 0,
    byType,
    byCompany: byCompanyRows.map((r) => ({
      companyId: r.companyId,
      companyName: r.companyName,
      count: Number(r.count),
    })),
  });
});

router.get(
  "/dashboard/recent-documents",
  async (_req: Request, res: Response) => {
    const rows = await db
      .select({ doc: documentsTable, company: companiesTable })
      .from(documentsTable)
      .innerJoin(
        companiesTable,
        eq(documentsTable.companyId, companiesTable.id),
      )
      .orderBy(desc(documentsTable.createdAt))
      .limit(10);
    res.json(rows.map((r) => serializeDocument(r.doc, r.company)));
  },
);

router.get("/dashboard/activity", async (_req: Request, res: Response) => {
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - 29);

  const rows = await db
    .select({
      date: sql<string>`to_char(${documentsTable.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(documentsTable)
    .where(gte(documentsTable.createdAt, since))
    .groupBy(sql`1`)
    .orderBy(sql`1`);

  const map = new Map<string, number>();
  for (const r of rows) map.set(r.date, Number(r.count));

  const out: { date: string; count: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(since);
    d.setUTCDate(since.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, count: map.get(key) ?? 0 });
  }
  res.json(out);
});

export default router;
