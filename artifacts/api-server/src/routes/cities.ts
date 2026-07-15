import { Router, type IRouter } from "express";
import { db, citiesTable, areasTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/cities", async (_req, res): Promise<void> => {
  const cities = await db.select().from(citiesTable).orderBy(citiesTable.name);
  res.json(cities);
});

router.get("/areas", async (req, res): Promise<void> => {
  const cityId = req.query.cityId ? parseInt(String(req.query.cityId), 10) : null;
  let areas;
  if (cityId) {
    areas = await db.select().from(areasTable).where(eq(areasTable.cityId, cityId)).orderBy(areasTable.name);
  } else {
    areas = await db.select().from(areasTable).orderBy(areasTable.name);
  }
  res.json(areas);
});

export default router;
