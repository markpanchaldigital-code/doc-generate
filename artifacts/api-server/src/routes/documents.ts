import { Router, type IRouter, type Request, type Response } from "express";
import { db, companiesTable, documentsTable } from "@workspace/db";
import type { Company, DocumentRow } from "@workspace/db";
import { and, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import {
  CreateDocumentBody,
  ListDocumentsQueryParams,
  GetDocumentParams,
  UpdateDocumentParams,
  UpdateDocumentBody,
  DeleteDocumentParams,
} from "@workspace/api-zod";
import { DOCUMENT_TYPE_BY_KEY, generateDocNumber } from "../lib/documentTypes";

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

router.get("/documents", async (req: Request, res: Response) => {
  const params = ListDocumentsQueryParams.parse(req.query);
  const conds = [];
  if (params.companyId)
    conds.push(eq(documentsTable.companyId, params.companyId));
  if (params.type) conds.push(eq(documentsTable.type, params.type));
  if (params.status) conds.push(eq(documentsTable.status, params.status));
  if (params.dateFrom) {
    const from = new Date(params.dateFrom);
    if (!Number.isNaN(from.getTime()))
      conds.push(gte(documentsTable.createdAt, from));
  }
  if (params.dateTo) {
    const to = new Date(params.dateTo);
    if (!Number.isNaN(to.getTime())) {
      to.setUTCHours(23, 59, 59, 999);
      conds.push(lte(documentsTable.createdAt, to));
    }
  }
  if (params.q) {
    conds.push(
      or(
        ilike(documentsTable.title, `%${params.q}%`),
        ilike(documentsTable.reference, `%${params.q}%`),
      )!,
    );
  }
  const where = conds.length ? and(...conds) : undefined;

  const rows = await db
    .select({ doc: documentsTable, company: companiesTable })
    .from(documentsTable)
    .innerJoin(companiesTable, eq(documentsTable.companyId, companiesTable.id))
    .where(where)
    .orderBy(desc(documentsTable.createdAt));

  res.json(rows.map((r) => serializeDocument(r.doc, r.company)));
});

router.post("/documents", async (req: Request, res: Response) => {
  const body = CreateDocumentBody.parse(req.body);

  const [company] = await db
    .select()
    .from(companiesTable)
    .where(eq(companiesTable.id, body.companyId));
  if (!company) {
    res.status(400).json({ error: "Company not found" });
    return;
  }

  const def = DOCUMENT_TYPE_BY_KEY[body.type];
  if (!def) {
    res.status(400).json({ error: `Unknown document type: ${body.type}` });
    return;
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(documentsTable)
    .where(eq(documentsTable.type, body.type));
  const reference = generateDocNumber(body.type, (count ?? 0) + 1);
  const title = body.title?.trim() || `${def.label} for ${company.name}`;

  const [row] = await db
    .insert(documentsTable)
    .values({
      companyId: body.companyId,
      type: body.type,
      title,
      reference,
      status: body.status ?? "generated",
      data: body.data as Record<string, unknown>,
    })
    .returning();
  if (!row) {
    res.status(500).json({ error: "Failed to create document" });
    return;
  }
  res.status(201).json(serializeDocument(row, company));
});

router.get("/documents/:id", async (req: Request, res: Response) => {
  const { id } = GetDocumentParams.parse(req.params);
  const [row] = await db
    .select({ doc: documentsTable, company: companiesTable })
    .from(documentsTable)
    .innerJoin(companiesTable, eq(documentsTable.companyId, companiesTable.id))
    .where(eq(documentsTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Document not found" });
    return;
  }
  res.json(serializeDocument(row.doc, row.company));
});

router.put("/documents/:id", async (req: Request, res: Response) => {
  const { id } = UpdateDocumentParams.parse(req.params);
  const body = UpdateDocumentBody.parse(req.body);

  const [existing] = await db
    .select()
    .from(documentsTable)
    .where(eq(documentsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  const def = DOCUMENT_TYPE_BY_KEY[body.type];
  if (!def) {
    res.status(400).json({ error: `Unknown document type: ${body.type}` });
    return;
  }

  const [company] = await db
    .select()
    .from(companiesTable)
    .where(eq(companiesTable.id, body.companyId));
  if (!company) {
    res.status(400).json({ error: "Company not found" });
    return;
  }

  const [row] = await db
    .update(documentsTable)
    .set({
      companyId: body.companyId,
      type: body.type,
      title: body.title?.trim() || existing.title,
      status: body.status ?? existing.status,
      data: body.data as Record<string, unknown>,
      updatedAt: new Date(),
    })
    .where(eq(documentsTable.id, id))
    .returning();
  if (!row) {
    res.status(500).json({ error: "Failed to update document" });
    return;
  }
  res.json(serializeDocument(row, company));
});

router.delete("/documents/:id", async (req: Request, res: Response) => {
  const { id } = DeleteDocumentParams.parse(req.params);
  await db.delete(documentsTable).where(eq(documentsTable.id, id));
  res.status(204).end();
});

void sql;

export default router;
