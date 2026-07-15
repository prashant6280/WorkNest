import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const citiesTable = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  state: text("state").notNull(),
});

export const areasTable = pgTable("areas", {
  id: serial("id").primaryKey(),
  cityId: integer("city_id").notNull().references(() => citiesTable.id),
  name: text("name").notNull(),
});

export const insertCitySchema = createInsertSchema(citiesTable).omit({ id: true });
export const insertAreaSchema = createInsertSchema(areasTable).omit({ id: true });
export type InsertCity = z.infer<typeof insertCitySchema>;
export type InsertArea = z.infer<typeof insertAreaSchema>;
export type City = typeof citiesTable.$inferSelect;
export type Area = typeof areasTable.$inferSelect;
