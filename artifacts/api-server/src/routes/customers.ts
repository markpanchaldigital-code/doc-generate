import { Router, type IRouter, type Request, type Response } from "express";
import { db, customersTable } from "@workspace/db";
import { asc, eq, ilike, or, count } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const CustomerSchema = z.object({
  name: z.string().min(1),
  address: z.string().optional().nullable(),
  wasteLicence: z.string().optional().nullable(),
  vatRegNo: z.string().optional().nullable(),
  sicCode: z.string().optional().nullable(),
  vehicleRegistration: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  idProofUrl: z.string().optional().nullable(),
  idExpiryDate: z.string().optional().nullable(),
  scCode: z.string().optional().nullable(),
  accountNo: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  vatPercentage: z.string().optional().nullable(),
  companyIds: z.array(z.string()).optional().default([]),
});

async function generateCustomerRef(): Promise<string> {
  const [{ value }] = await db
    .select({ value: count() })
    .from(customersTable);
  return `CR-${Number(value) + 1}`;
}

function serialize(c: typeof customersTable.$inferSelect) {
  return {
    ...c,
    companyIds: c.companyIds ?? [],
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

router.get("/customers", async (req: Request, res: Response) => {
  const q = req.query.q as string | undefined;
  const rows = await db
    .select()
    .from(customersTable)
    .where(
      q
        ? or(
            ilike(customersTable.name, `%${q}%`),
            ilike(customersTable.email, `%${q}%`),
            ilike(customersTable.customerRef, `%${q}%`),
          )
        : undefined,
    )
    .orderBy(asc(customersTable.customerRef));
  res.json(rows.map(serialize));
});

router.post("/customers", async (req: Request, res: Response) => {
  const body = CustomerSchema.parse(req.body);
  const customerRef = await generateCustomerRef();
  const [row] = await db
    .insert(customersTable)
    .values({
      customerRef,
      name: body.name,
      address: body.address ?? null,
      wasteLicence: body.wasteLicence ?? null,
      vatRegNo: body.vatRegNo ?? null,
      sicCode: body.sicCode ?? null,
      vehicleRegistration: body.vehicleRegistration ?? null,
      email: body.email ?? null,
      idProofUrl: body.idProofUrl ?? null,
      idExpiryDate: body.idExpiryDate ?? null,
      scCode: body.scCode ?? null,
      accountNo: body.accountNo ?? null,
      phone: body.phone ?? null,
      vatPercentage: body.vatPercentage ?? null,
      companyIds: body.companyIds ?? [],
    })
    .returning();
  if (!row) {
    res.status(500).json({ error: "Failed to create customer" });
    return;
  }
  res.status(201).json(serialize(row));
});

router.get("/customers/:id", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
  const [row] = await db
    .select()
    .from(customersTable)
    .where(eq(customersTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  res.json(serialize(row));
});

router.put("/customers/:id", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
  const body = CustomerSchema.parse(req.body);
  const [row] = await db
    .update(customersTable)
    .set({
      name: body.name,
      address: body.address ?? null,
      wasteLicence: body.wasteLicence ?? null,
      vatRegNo: body.vatRegNo ?? null,
      sicCode: body.sicCode ?? null,
      vehicleRegistration: body.vehicleRegistration ?? null,
      email: body.email ?? null,
      idProofUrl: body.idProofUrl ?? null,
      idExpiryDate: body.idExpiryDate ?? null,
      scCode: body.scCode ?? null,
      accountNo: body.accountNo ?? null,
      phone: body.phone ?? null,
      vatPercentage: body.vatPercentage ?? null,
      companyIds: body.companyIds ?? [],
      updatedAt: new Date(),
    })
    .where(eq(customersTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  res.json(serialize(row));
});

router.delete("/customers/:id", async (req: Request, res: Response) => {
  const { id } = z.object({ id: z.string().uuid() }).parse(req.params);
  await db.delete(customersTable).where(eq(customersTable.id, id));
  res.status(204).end();
});

export default router;
