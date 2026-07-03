import { Router, type IRouter, type Request, type Response } from "express";
import { db, productsTable, categoriesTable } from "@workspace/db";
import { and, asc, eq, ilike } from "drizzle-orm";
import {
  ListProductsQueryParams,
  CreateProductBody,
  GetProductParams,
  UpdateProductParams,
  UpdateProductBody,
  DeleteProductParams,
} from "@workspace/api-zod";
import type { Product } from "@workspace/db";

const router: IRouter = Router();

function serialize(p: Product & { category?: typeof categoriesTable.$inferSelect | null }) {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    category: p.category
      ? {
          ...p.category,
          createdAt: p.category.createdAt.toISOString(),
          updatedAt: p.category.updatedAt.toISOString(),
        }
      : null,
  };
}

router.get("/products", async (req: Request, res: Response) => {
  const params = ListProductsQueryParams.parse(req.query);
  const conditions = [];
  if (params.q) conditions.push(ilike(productsTable.name, `%${params.q}%`));
  if (params.categoryId) conditions.push(eq(productsTable.categoryId, params.categoryId));

  const rows = await db
    .select({
      id: productsTable.id,
      categoryId: productsTable.categoryId,
      name: productsTable.name,
      description: productsTable.description,
      sku: productsTable.sku,
      unit: productsTable.unit,
      ewcCode: productsTable.ewcCode,
      createdAt: productsTable.createdAt,
      updatedAt: productsTable.updatedAt,
      category: categoriesTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(categoriesTable.name), asc(productsTable.name));

  res.json(rows.map(serialize));
});

router.post("/products", async (req: Request, res: Response) => {
  const body = CreateProductBody.parse(req.body);
  const [row] = await db.insert(productsTable).values(body).returning();
  if (!row) {
    res.status(500).json({ error: "Failed to create product" });
    return;
  }
  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.id, row.categoryId));
  res.status(201).json(serialize({ ...row, category: category ?? null }));
});

router.get("/products/:id", async (req: Request, res: Response) => {
  const { id } = GetProductParams.parse(req.params);
  const [row] = await db
    .select({
      id: productsTable.id,
      categoryId: productsTable.categoryId,
      name: productsTable.name,
      description: productsTable.description,
      sku: productsTable.sku,
      unit: productsTable.unit,
      ewcCode: productsTable.ewcCode,
      createdAt: productsTable.createdAt,
      updatedAt: productsTable.updatedAt,
      category: categoriesTable,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(productsTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(serialize(row));
});

router.put("/products/:id", async (req: Request, res: Response) => {
  const { id } = UpdateProductParams.parse(req.params);
  const body = UpdateProductBody.parse(req.body);
  const [row] = await db
    .update(productsTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(productsTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.id, row.categoryId));
  res.json(serialize({ ...row, category: category ?? null }));
});

router.delete("/products/:id", async (req: Request, res: Response) => {
  const { id } = DeleteProductParams.parse(req.params);
  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.status(204).end();
});

export default router;
