import { Router, type IRouter, type Request, type Response } from "express";
import { db, companiesTable, documentsTable } from "@workspace/db";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import {
  CreateCompanyBody,
  ListCompaniesQueryParams,
  UpdateCompanyBody,
  GetCompanyParams,
  UpdateCompanyParams,
  DeleteCompanyParams,
  GetCompanyStatsParams,
} from "@workspace/api-zod";
import { DOCUMENT_TYPES, DOCUMENT_TYPE_BY_KEY } from "../lib/documentTypes";
import type { Company } from "@workspace/db";

const router: IRouter = Router();

function serialize(c: Company) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
  };
}

router.get("/companies", async (req: Request, res: Response) => {
  const params = ListCompaniesQueryParams.parse(req.query);
  const conditions = [];
  if (params.q) {
    conditions.push(
      or(
        ilike(companiesTable.name, `%${params.q}%`),
        ilike(companiesTable.email, `%${params.q}%`),
        ilike(companiesTable.city, `%${params.q}%`),
      ),
    );
  }
  if (params.status) {
    conditions.push(eq(companiesTable.status, params.status as "active" | "inactive"));
  }
  const rows = await db
    .select()
    .from(companiesTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(companiesTable.name));
  res.json(rows.map(serialize));
});

router.post("/companies", async (req: Request, res: Response) => {
  const body = CreateCompanyBody.parse(req.body);
  const [row] = await db.insert(companiesTable).values(body).returning();
  if (!row) {
    res.status(500).json({ error: "Failed to create company" });
    return;
  }
  res.status(201).json(serialize(row));
});

router.get("/companies/:id", async (req: Request, res: Response) => {
  const { id } = GetCompanyParams.parse(req.params);
  const [row] = await db
    .select()
    .from(companiesTable)
    .where(eq(companiesTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  res.json(serialize(row));
});

router.put("/companies/:id", async (req: Request, res: Response) => {
  const { id } = UpdateCompanyParams.parse(req.params);
  const body = UpdateCompanyBody.parse(req.body);
  const [row] = await db
    .update(companiesTable)
    .set(body)
    .where(eq(companiesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Company not found" });
    return;
  }
  res.json(serialize(row));
});

router.delete("/companies/:id", async (req: Request, res: Response) => {
  const { id } = DeleteCompanyParams.parse(req.params);
  await db.delete(companiesTable).where(eq(companiesTable.id, id));
  res.status(204).end();
});

router.get("/companies/:id/stats", async (req: Request, res: Response) => {
  const { id } = GetCompanyStatsParams.parse(req.params);
  const rows = await db
    .select({
      type: documentsTable.type,
      count: sql<number>`count(*)::int`,
    })
    .from(documentsTable)
    .where(eq(documentsTable.companyId, id))
    .groupBy(documentsTable.type);

  const [latest] = await db
    .select({ createdAt: documentsTable.createdAt })
    .from(documentsTable)
    .where(eq(documentsTable.companyId, id))
    .orderBy(desc(documentsTable.createdAt))
    .limit(1);

  const byTypeMap = new Map<string, number>();
  for (const r of rows) byTypeMap.set(r.type, Number(r.count));

  const byType = DOCUMENT_TYPES.map((t) => ({
    type: t.key,
    label: t.label,
    count: byTypeMap.get(t.key) ?? 0,
  }));

  for (const [type, count] of byTypeMap) {
    if (!DOCUMENT_TYPE_BY_KEY[type]) {
      byType.push({ type, label: type, count });
    }
  }

  const total = byType.reduce((s, r) => s + r.count, 0);

  res.json({
    totalDocuments: total,
    byType,
    lastGeneratedAt: latest?.createdAt?.toISOString() ?? null,
  });
});

void and;

export default router;
