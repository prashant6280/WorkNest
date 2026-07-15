import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, favoritesTable, workersTable, usersTable, categoriesTable, citiesTable, areasTable } from "@workspace/db";
import { AddFavoriteBody } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/favorites", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const rows = await db
    .select()
    .from(favoritesTable)
    .innerJoin(workersTable, eq(favoritesTable.workerId, workersTable.id))
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(eq(favoritesTable.customerId, req.userId!))
    .orderBy(desc(favoritesTable.createdAt));

  const workers = rows.map((r) => ({
    id: r.workers.id,
    userId: r.workers.userId,
    name: r.users.name,
    avatar: r.users.avatar,
    categoryId: r.workers.categoryId,
    categoryName: r.categories.name,
    rating: parseFloat(String(r.workers.rating)),
    reviewCount: r.workers.reviewCount,
    hourlyRate: parseFloat(String(r.workers.hourlyRate)),
    experience: r.workers.experience,
    city: r.cities.name,
    area: r.areas?.name ?? null,
    isVerified: r.workers.isVerified,
    isAvailable: r.workers.isAvailable,
    bio: r.workers.bio,
  }));

  res.json(workers);
});

router.post("/favorites", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = AddFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db
    .insert(favoritesTable)
    .values({ customerId: req.userId!, workerId: parsed.data.workerId })
    .onConflictDoNothing();

  res.status(201).json({ message: "Added to favorites" });
});

router.delete("/favorites/:workerId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const workerId = parseInt(String(req.params.workerId), 10);
  await db
    .delete(favoritesTable)
    .where(and(eq(favoritesTable.customerId, req.userId!), eq(favoritesTable.workerId, workerId)));
  res.json({ message: "Removed from favorites" });
});

export default router;
