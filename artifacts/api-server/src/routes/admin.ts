import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, workersTable, bookingsTable, categoriesTable } from "@workspace/db";
import { VerifyWorkerBody, BlockUserBody } from "@workspace/api-zod";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

// Admin: list workers
router.get("/admin/workers", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { verified } = req.query;
  let rows;

  if (verified !== undefined) {
    const isVerified = verified === "true";
    rows = await db
      .select()
      .from(workersTable)
      .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
      .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
      .where(eq(workersTable.isVerified, isVerified));
  } else {
    rows = await db
      .select()
      .from(workersTable)
      .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
      .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id));
  }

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
    city: "",
    area: null,
    isVerified: r.workers.isVerified,
    isAvailable: r.workers.isAvailable,
    bio: r.workers.bio,
  }));

  res.json(workers);
});

// Admin: verify worker
router.patch("/admin/workers/:workerId/verify", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const workerId = parseInt(String(req.params.workerId), 10);
  const parsed = VerifyWorkerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db.update(workersTable).set({ isVerified: parsed.data.isVerified }).where(eq(workersTable.id, workerId));
  res.json({ message: parsed.data.isVerified ? "Worker verified" : "Worker verification revoked" });
});

// Admin: list users
router.get("/admin/users", requireAuth, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(
    users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      avatar: u.avatar,
      isBlocked: u.isBlocked,
      createdAt: u.createdAt.toISOString(),
    })),
  );
});

// Admin: block/unblock user
router.patch("/admin/users/:userId/block", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const userId = parseInt(String(req.params.userId), 10);
  const parsed = BlockUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db.update(usersTable).set({ isBlocked: parsed.data.isBlocked }).where(eq(usersTable.id, userId));
  res.json({ message: parsed.data.isBlocked ? "User blocked" : "User unblocked" });
});

// Admin: list all bookings
router.get("/admin/bookings", requireAuth, async (_req, res): Promise<void> => {
  const bookings = await db
    .select()
    .from(bookingsTable)
    .orderBy(bookingsTable.createdAt);

  const formatted = await Promise.all(
    bookings.map(async (b) => {
      const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, b.customerId));
      const [workerRow] = await db
        .select()
        .from(workersTable)
        .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
        .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
        .where(eq(workersTable.id, b.workerId));
      return {
        id: b.id,
        customerId: b.customerId,
        customerName: customer?.name ?? "",
        customerAvatar: customer?.avatar ?? null,
        workerId: b.workerId,
        workerName: workerRow?.users.name ?? "",
        workerAvatar: workerRow?.users.avatar ?? null,
        categoryName: workerRow?.categories.name ?? "",
        description: b.description,
        status: b.status,
        scheduledDate: b.scheduledDate,
        address: b.address,
        totalAmount: parseFloat(String(b.totalAmount)),
        isEmergency: b.isEmergency,
        paymentMethod: b.paymentMethod,
        paymentStatus: b.paymentStatus,
        createdAt: b.createdAt.toISOString(),
      };
    }),
  );

  res.json(formatted);
});

export default router;
