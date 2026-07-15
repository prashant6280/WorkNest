import { pgTable, serial, integer, text, boolean, numeric, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { workersTable } from "./workers";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => usersTable.id),
  workerId: integer("worker_id").notNull().references(() => workersTable.id),
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending | accepted | rejected | completed | cancelled
  scheduledDate: text("scheduled_date").notNull(),
  address: text("address").notNull(),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  isEmergency: boolean("is_emergency").notNull().default(false),
  paymentMethod: varchar("payment_method", { length: 20 }).default("cash"), // cash | upi | card
  paymentStatus: varchar("payment_status", { length: 20 }).default("pending"), // pending | paid | failed
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
