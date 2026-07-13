import { db, companiesTable, categoriesTable, productsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "./logger";

const CATEGORIES: { name: string; products: string[] }[] = [
  {
    name: "Copper",
    products: [
      "Dry Bright Wire (No Hair Wire)",
      "Greasy Bright Wire",
      "Clean Copper Tube",
      "Clean Flat Electro-Bus Bar",
      "Heavy Copper (98%) Tube Only Free From Attachments",
      "Mixed Copper (96%) No Lead Wash Rads",
      "No.2 Burnt Copper Wire",
      "Clean Tanks",
      "Brazier Copper",
      "Greys",
      "Clean Pyro Cable",
      "PVC Pyro Cable",
      "99% Copper Granules",
      "98% Copper Granules",
      "96% Copper Granules",
    ],
  },
  {
    name: "Brass & Bronze",
    products: [
      "Mixed Brass",
      "No.1 Brass Rod Borings",
      "Clean Brass & Copper Radiators",
      "Clean Gun Metal Solids",
    ],
  },
  {
    name: "Lead",
    products: ["Clean Lead Scrap"],
  },
  {
    name: "Aluminium",
    products: [
      "Thermal Break",
      "Mixed C&P HE9 (Maximum 2ft)",
      "Pure Aluminium Wire / Quadrant",
      "Alloy Car Wheels",
      "Litho Sheets (No Paper)",
      "Clean & Poly Backed Cuts",
      "Cast Aluminium (Clean)",
      "Old Rolled Aluminium (No Ali Rads or Cans)",
      "Aluminium Turnings",
      "Clean Aluminium Copper Radiators",
      "Irony Aluminium",
    ],
  },
  {
    name: "Cable",
    products: [
      "Low Grade Armoured Cable (20–25% Cu)",
      "VIR Household Cable (min 40% Cu) Free From Attachments",
      "Singles (60% Cu)",
      "Plugs (Domestic Three Pin)",
    ],
  },
  {
    name: "Other",
    products: [
      "18/8 Stainless Steel Solids",
      "Zinc Roofing Sheet",
      "Electric Motors (Maximum 0.35 Tonne Each)",
      "Fridge Motors (50/50 Mix)",
      "Large Motors (Over 0.35 Tonne)",
    ],
  },
];

export async function seedIfEmpty() {
  try {
    const [{ value: companiesCount }] = await db
      .select({ value: count() })
      .from(companiesTable);

    if (companiesCount > 0) {
      logger.info("Database already seeded — skipping.");
      return;
    }

    logger.info("Empty database detected — seeding initial data…");

    await db.insert(companiesTable).values([
      {
        name: "Reva",
        status: "active",
        country: "United Kingdom",
      },
      {
        name: "Leicester Metals Ltd",
        addressLine1: "LML House",
        city: "Leicester",
        country: "United Kingdom",
        status: "active",
        brandColor: "#1a2744",
        accentColor: "#4a6e28",
      },
    ]);

    for (const cat of CATEGORIES) {
      const [inserted] = await db
        .insert(categoriesTable)
        .values({ name: cat.name })
        .returning();

      await db.insert(productsTable).values(
        cat.products.map((name) => ({
          categoryId: inserted.id,
          name,
          unit: "tonne",
        })),
      );
    }

    logger.info("Seeding complete.");
  } catch (err) {
    logger.error({ err }, "Seeding failed — server will still start.");
  }
}
