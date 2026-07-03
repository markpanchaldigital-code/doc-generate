import { Router, type IRouter, type Request, type Response } from "express";
import { db, categoriesTable, productsTable } from "@workspace/db";
import { asc, count, eq, ilike } from "drizzle-orm";
import {
  ListCategoriesQueryParams,
  CreateCategoryBody,
  GetCategoryParams,
  UpdateCategoryParams,
  UpdateCategoryBody,
  DeleteCategoryParams,
  ListCategoryProductsParams,
} from "@workspace/api-zod";
import type { Category } from "@workspace/db";

const router: IRouter = Router();

function serialize(c: Category) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

router.get("/categories", async (req: Request, res: Response) => {
  const params = ListCategoriesQueryParams.parse(req.query);
  const rows = await db
    .select()
    .from(categoriesTable)
    .where(params.q ? ilike(categoriesTable.name, `%${params.q}%`) : undefined)
    .orderBy(asc(categoriesTable.name));
  res.json(rows.map(serialize));
});

router.post("/categories", async (req: Request, res: Response) => {
  const body = CreateCategoryBody.parse(req.body);
  const [row] = await db.insert(categoriesTable).values(body).returning();
  if (!row) {
    res.status(500).json({ error: "Failed to create category" });
    return;
  }
  res.status(201).json(serialize(row));
});

router.get("/categories/:id", async (req: Request, res: Response) => {
  const { id } = GetCategoryParams.parse(req.params);
  const [row] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json(serialize(row));
});

router.put("/categories/:id", async (req: Request, res: Response) => {
  const { id } = UpdateCategoryParams.parse(req.params);
  const body = UpdateCategoryBody.parse(req.body);
  const [row] = await db
    .update(categoriesTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(categoriesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json(serialize(row));
});

router.delete("/categories/:id", async (req: Request, res: Response) => {
  const { id } = DeleteCategoryParams.parse(req.params);
  const [{ total }] = await db
    .select({ total: count() })
    .from(productsTable)
    .where(eq(productsTable.categoryId, id));
  if (Number(total) > 0) {
    res.status(409).json({
      error: "Category has products",
      message: `This category still has ${total} product${Number(total) === 1 ? "" : "s"} assigned to it. Remove or reassign all products before deleting the category.`,
      productCount: Number(total),
    });
    return;
  }
  await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
  res.status(204).end();
});

router.get("/categories/:id/products", async (req: Request, res: Response) => {
  const { id } = ListCategoryProductsParams.parse(req.params);
  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.categoryId, id))
    .orderBy(asc(productsTable.name));
  res.json(
    rows.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
  );
});

export default router;
