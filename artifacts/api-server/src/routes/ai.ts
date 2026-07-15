import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, workersTable, usersTable, categoriesTable, citiesTable, areasTable } from "@workspace/db";
import { GetPriceEstimateBody } from "@workspace/api-zod";

const router: IRouter = Router();

// AI: smart recommendations — score workers by rating + verified + availability
router.get("/ai/recommendations", async (req, res): Promise<void> => {
  const { categoryId, cityId } = req.query;
  const conditions = [];
  if (categoryId) conditions.push(eq(workersTable.categoryId, parseInt(String(categoryId), 10)));
  if (cityId) conditions.push(eq(workersTable.cityId, parseInt(String(cityId), 10)));
  conditions.push(eq(workersTable.isAvailable, true));

  const rows = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(workersTable.rating))
    .limit(6);

  // Score: verified=+2, high rating bonus, more reviews = confidence
  const scored = rows
    .map((r) => ({
      worker: r,
      score:
        parseFloat(String(r.workers.rating)) * 10 +
        (r.workers.isVerified ? 20 : 0) +
        Math.min(r.workers.reviewCount, 10) +
        r.workers.completedJobs * 0.1,
    }))
    .sort((a, b) => b.score - a.score);

  const workers = scored.map(({ worker: r }) => ({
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

// AI: price estimate based on category + city market data
router.post("/ai/price-estimate", async (req, res): Promise<void> => {
  const parsed = GetPriceEstimateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { categoryId, cityId } = parsed.data;

  const workers = await db
    .select()
    .from(workersTable)
    .where(and(eq(workersTable.categoryId, categoryId), eq(workersTable.cityId, cityId)));

  const rates = workers.map((w) => parseFloat(String(w.hourlyRate))).filter((r) => r > 0);

  let minPrice = 200;
  let maxPrice = 1500;
  let averagePrice = 600;

  if (rates.length > 0) {
    minPrice = Math.min(...rates) * 2; // 2 hour minimum
    maxPrice = Math.max(...rates) * 4;
    averagePrice = (rates.reduce((a, b) => a + b, 0) / rates.length) * 3;
  }

  res.json({
    minPrice: Math.round(minPrice),
    maxPrice: Math.round(maxPrice),
    averagePrice: Math.round(averagePrice),
    currency: "INR",
    explanation: `Based on ${rates.length} workers in this area. Price includes 2-4 hours of service. Emergency booking may cost 1.5x more.`,
  });
});

// AI: smart search — keyword matching + category suggestions
router.get("/ai/search", async (req, res): Promise<void> => {
  const q = String(req.query.q ?? "").toLowerCase().trim();
  if (!q) {
    res.json({ query: "", workers: [], suggestedCategories: [] });
    return;
  }

  const allRows = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .innerJoin(citiesTable, eq(workersTable.cityId, citiesTable.id))
    .leftJoin(areasTable, eq(workersTable.areaId, areasTable.id))
    .where(eq(workersTable.isAvailable, true));

  const workers = allRows
    .filter(
      (r) =>
        r.users.name.toLowerCase().includes(q) ||
        r.categories.name.toLowerCase().includes(q) ||
        r.cities.name.toLowerCase().includes(q) ||
        r.workers.bio?.toLowerCase().includes(q) ||
        (r.workers.skills && JSON.parse(r.workers.skills).some((s: string) => s.toLowerCase().includes(q))),
    )
    .slice(0, 10)
    .map((r) => ({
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

  const allCategories = await db.select().from(categoriesTable);
  const suggestedCategories = allCategories
    .filter((c) => c.name.toLowerCase().includes(q) || q.includes(c.name.toLowerCase()))
    .slice(0, 5)
    .map((c) => ({ id: c.id, name: c.name, icon: c.icon, description: c.description, workerCount: 0 }));

  res.json({ query: q, workers, suggestedCategories });
});

export default router;
