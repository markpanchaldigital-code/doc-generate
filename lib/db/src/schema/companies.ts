import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const companyStatusEnum = pgEnum("company_status", ["active", "inactive"]);

export const companiesTable = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  registrationNumber: text("registration_number"),
  addressLine1: text("address_line1"),
  addressLine2: text("address_line2"),
  city: text("city"),
  postcode: text("postcode"),
  country: text("country"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  vatNumber: text("vat_number"),
  wasteLicense: text("waste_license"),
  siteLicenceNo: text("site_licence_no"),
  eoriNo: text("eori_no"),
  eaPermitNo: text("ea_permit_no"),
  logoUrl: text("logo_url"),
  brandColor: text("brand_color"),
  accentColor: text("accent_color"),
  footerNote: text("footer_note"),
  status: companyStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Company = typeof companiesTable.$inferSelect;
export type InsertCompany = typeof companiesTable.$inferInsert;
