import { pgTable, serial, integer, text, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { categoriesTable } from "./categories";
import { citiesTable } from "./cities";
import { areasTable } from "./cities";

export const workersTable = pgTable("workers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  cityId: integer("city_id").notNull().references(() => citiesTable.id),
  areaId: integer("area_id").references(() => areasTable.id),
  bio: text("bio"),
  skills: text("skills"), // JSON array stored as text
  experience: integer("experience").notNull().default(0), // years
  hourlyRate: numeric("hourly_rate", { precision: 10, scale: 2 }).notNull().default("0"),
  isVerified: boolean("is_verified").notNull().default(false),
  isAvailable: boolean("is_available").notNull().default(true),
  workingHoursStart: text("working_hours_start"),
  workingHoursEnd: text("working_hours_end"),
  totalEarnings: numeric("total_earnings", { precision: 12, scale: 2 }).notNull().default("0"),
  completedJobs: integer("completed_jobs").notNull().default(0),
  rating: numeric("rating", { precision: 3, scale: 2 }).notNull().default("0"),
  reviewCount: integer("review_count").notNull().default(0),
  // Contact & social
  whatsapp: text("whatsapp"),
  instagram: text("instagram"),
  facebook: text("facebook"),
  youtube: text("youtube"),
  website: text("website"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWorkerSchema = createInsertSchema(workersTable).omit({ id: true, createdAt: true });
export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type Worker = typeof workersTable.$inferSelect;
