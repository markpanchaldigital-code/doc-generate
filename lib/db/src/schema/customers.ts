import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const customersTable = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerRef: text("customer_ref"),
  name: text("name").notNull(),
  address: text("address"),
  wasteLicence: text("waste_licence"),
  vatRegNo: text("vat_reg_no"),
  sicCode: text("sic_code"),
  vehicleRegistration: text("vehicle_registration"),
  email: text("email"),
  idProofUrl: text("id_proof_url"),
  idExpiryDate: text("id_expiry_date"),
  scCode: text("sc_code"),
  accountNo: text("account_no"),
  phone: text("phone"),
  vatPercentage: text("vat_percentage"),
  companyIds: text("company_ids").array().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Customer = typeof customersTable.$inferSelect;
export type InsertCustomer = typeof customersTable.$inferInsert;
