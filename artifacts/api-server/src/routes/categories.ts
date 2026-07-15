import { Router, type IRouter } from "express";
import { db, categoriesTable, workersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);

  // Get worker counts per category
  const counts = await db
    .select({ categoryId: workersTable.categoryId, cnt: count() })
    .from(workersTable)
    .groupBy(workersTable.categoryId);

  const countMap = new Map(counts.map((c) => [c.categoryId, Number(c.cnt)]));

  const result = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
    description: cat.description,
    workerCount: countMap.get(cat.id) ?? 0,
  }));

  res.json(result);
});

export default router;
