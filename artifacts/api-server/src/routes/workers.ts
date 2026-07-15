import { Router, type IRouter } from "express";
import { eq, and, gte, lte, ilike, desc } from "drizzle-orm";
import {
  db,
  usersTable,
  workersTable,
  categoriesTable,
  citiesTable,
  areasTable,
  reviewsTable,
} from "@workspace/db";
import { UpdateWorkerProfileBody } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

function formatWorker(
  w: typeof workersTable.$inferSelect,
  user: typeof usersTable.$inferSelect,
  category: typeof categoriesTable.$inferSelect,
  city: typeof citiesTable.$inferSelect,
  area?: typeof areasTable.$inferSelect | null,
) {
  return {
    id: w.id,
    userId: w.userId,
    name: user.name,
    avatar: user.avatar,
    categoryId: w.categoryId,
    categoryName: category.name,
    rating: parseFloat(String(w.rating)),
    reviewCount: w.reviewCount,
    hourlyRate: parseFloat(String(w.hourlyRate)),
    experience: w.experience,
    city: city.name,
    cityId: w.cityId,
    area: area?.name ?? null,
    areaId: w.areaId ?? null,
    isVerified: w.isVerified,
    isAvailable: w.isAvailable,
    bio: w.bio,
    skills: w.skills ? JSON.parse(w.skills) : [],
    workingHoursStart: w.workingHoursStart,
    workingHoursEnd: w.workingHoursEnd,
    totalEarnings: parseFloat(String(w.totalEarnings)),
    completedJobs: w.completedJobs,
    // Contact details
    phone: user.phone ?? null,
    whatsapp: w.whatsapp ?? null,
    instagram: w.instagram ?? null,
    facebook: w.facebook ?? null,
    youtube: w.youtube ?? null,
    website: w.website ?? null,
  };
}

router.get("/workers", async (req, res): Promise<void> => {
  const { categoryId, cityId, areaId, minRating, maxPrice, minExperience, search, page = "1", limit = "20" } = req.query;

  const pageNum = parseInt(String(page), 10);
  const limitNum = Math.min(parseInt(String(limit), 10), 100);
  const offset = (pageNum - 1) * limitNum;

  const conditions = [];
  if (categoryId) conditions.push(eq(workersTable.categoryId, parseInt(String(categoryId), 10)));
  if (cityId) conditions.push(eq(workersTable.cityId, parseInt(String(cityId), 10)));
  if (areaId) conditions.push(eq(workersTable.areaId, parseInt(String(areaId), 10)));

  const rows = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(workersTable.rating))
    .limit(limitNum)
    .offset(offset);

  let workers = rows
    .filter((r) => !r.users.isBlocked)
    .map((r) => formatWorker(r.workers, r.users, r.categories, r.cities, r.areas));

  // Apply post-query filters
  if (minRating) workers = workers.filter((w) => w.rating >= parseFloat(String(minRating)));
  if (maxPrice) workers = workers.filter((w) => w.hourlyRate <= parseFloat(String(maxPrice)));
  if (minExperience) workers = workers.filter((w) => w.experience >= parseInt(String(minExperience), 10));
  if (search) {
    const q = String(search).toLowerCase();
    workers = workers.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.categoryName.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q) ||
        w.bio?.toLowerCase().includes(q),
    );
  }

  res.json({ workers, total: workers.length, page: pageNum, limit: limitNum });
});

router.get("/workers/featured", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(and(eq(workersTable.isVerified, true), eq(workersTable.isAvailable, true)))
    .orderBy(desc(workersTable.rating))
    .limit(8);

  const workers = rows.map((r) => formatWorker(r.workers, r.users, r.categories, r.cities, r.areas));
  res.json(workers);
});

router.get("/workers/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [row] = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(eq(workersTable.userId, req.userId!));

  if (!row) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const reviews = await db
    .select()
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.customerId, usersTable.id))
    .where(eq(reviewsTable.workerId, row.workers.id))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(5);

  const recentReviews = reviews.map((r) => ({
    id: r.reviews.id,
    customerId: r.reviews.customerId,
    customerName: r.users.name,
    customerAvatar: r.users.avatar,
    workerId: r.reviews.workerId,
    bookingId: r.reviews.bookingId,
    rating: parseFloat(String(r.reviews.rating)),
    comment: r.reviews.comment,
    createdAt: r.reviews.createdAt.toISOString(),
  }));

  res.json({ ...formatWorker(row.workers, row.users, row.categories, row.cities, row.areas), recentReviews });
});

router.patch("/workers/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = UpdateWorkerProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(workersTable).where(eq(workersTable.userId, req.userId!));
  if (!existing) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const updates: Record<string, unknown> = {};
  const d = parsed.data;
  if (d.bio != null) updates.bio = d.bio;
  if (d.hourlyRate != null) updates.hourlyRate = String(d.hourlyRate);
  if (d.experience != null) updates.experience = d.experience;
  if (d.skills != null) updates.skills = JSON.stringify(d.skills);
  if (d.isAvailable != null) updates.isAvailable = d.isAvailable;
  if (d.workingHoursStart != null) updates.workingHoursStart = d.workingHoursStart;
  if (d.workingHoursEnd != null) updates.workingHoursEnd = d.workingHoursEnd;
  if (d.cityId != null) updates.cityId = d.cityId;
  if (d.areaId != null) updates.areaId = d.areaId;

  await db.update(workersTable).set(updates).where(eq(workersTable.userId, req.userId!));

  const [row] = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(eq(workersTable.userId, req.userId!));

  res.json({ ...formatWorker(row.workers, row.users, row.categories, row.cities, row.areas), recentReviews: [] });
});

router.get("/workers/:workerId", async (req, res): Promise<void> => {
  const workerId = parseInt(String(req.params.workerId), 10);
  const [row] = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(eq(workersTable.id, workerId));

  if (!row) {
    res.status(404).json({ error: "Worker not found" });
    return;
  }

  const reviews = await db
    .select()
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.customerId, usersTable.id))
    .where(eq(reviewsTable.workerId, workerId))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(10);

  const recentReviews = reviews.map((r) => ({
    id: r.reviews.id,
    customerId: r.reviews.customerId,
    customerName: r.users.name,
    customerAvatar: r.users.avatar,
    workerId: r.reviews.workerId,
    bookingId: r.reviews.bookingId,
    rating: parseFloat(String(r.reviews.rating)),
    comment: r.reviews.comment,
    createdAt: r.reviews.createdAt.toISOString(),
  }));

  res.json({ ...formatWorker(row.workers, row.users, row.categories, row.cities, row.areas), recentReviews });
});

export default router;
