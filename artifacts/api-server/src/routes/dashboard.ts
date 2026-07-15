import { Router, type IRouter } from "express";
import { eq, and, count, sum, desc } from "drizzle-orm";
import {
  db,
  usersTable,
  workersTable,
  bookingsTable,
  favoritesTable,
  categoriesTable,
} from "@workspace/db";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function formatBookingForDash(b: typeof bookingsTable.$inferSelect) {
  const [customerRow] = await db.select().from(usersTable).where(eq(usersTable.id, b.customerId));
  const [workerRow] = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .where(eq(workersTable.id, b.workerId));

  return {
    id: b.id,
    customerId: b.customerId,
    customerName: customerRow?.name ?? "",
    customerAvatar: customerRow?.avatar ?? null,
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
}

router.get("/dashboard/customer", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const allBookings = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.customerId, req.userId!))
    .orderBy(desc(bookingsTable.createdAt));

  const completed = allBookings.filter((b) => b.status === "completed");
  const pending = allBookings.filter((b) => b.status === "pending" || b.status === "accepted");
  const cancelled = allBookings.filter((b) => b.status === "cancelled");
  const totalSpent = completed.reduce((sum, b) => sum + parseFloat(String(b.totalAmount)), 0);

  const [favCount] = await db
    .select({ cnt: count() })
    .from(favoritesTable)
    .where(eq(favoritesTable.customerId, req.userId!));

  const recentBookings = await Promise.all(allBookings.slice(0, 5).map(formatBookingForDash));

  // Monthly spending (last 6 months)
  const monthlySpending = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const monthStr = d.toLocaleString("default", { month: "short" });
    const monthNum = d.getMonth() + 1;
    const year = d.getFullYear();
    const amount = completed
      .filter((b) => {
        const bd = new Date(b.createdAt);
        return bd.getMonth() + 1 === monthNum && bd.getFullYear() === year;
      })
      .reduce((sum, b) => sum + parseFloat(String(b.totalAmount)), 0);
    return { month: monthStr, amount };
  });

  res.json({
    totalBookings: allBookings.length,
    completedBookings: completed.length,
    pendingBookings: pending.length,
    cancelledBookings: cancelled.length,
    totalSpent,
    favoriteCount: Number(favCount?.cnt ?? 0),
    recentBookings,
    monthlySpending,
  });
});

router.get("/dashboard/worker", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, req.userId!));
  if (!worker) {
    res.status(404).json({ error: "Worker profile not found" });
    return;
  }

  const allBookings = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.workerId, worker.id))
    .orderBy(desc(bookingsTable.createdAt));

  const completed = allBookings.filter((b) => b.status === "completed");
  const pending = allBookings.filter((b) => b.status === "pending");
  const rejected = allBookings.filter((b) => b.status === "rejected");

  const now = new Date();
  const thisMonthEarnings = completed
    .filter((b) => {
      const bd = new Date(b.createdAt);
      return bd.getMonth() === now.getMonth() && bd.getFullYear() === now.getFullYear();
    })
    .reduce((sum, b) => sum + parseFloat(String(b.totalAmount)), 0);

  const recentBookings = await Promise.all(allBookings.slice(0, 5).map(formatBookingForDash));

  const monthlyEarnings = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const monthStr = d.toLocaleString("default", { month: "short" });
    const monthNum = d.getMonth() + 1;
    const year = d.getFullYear();
    const amount = completed
      .filter((b) => {
        const bd = new Date(b.createdAt);
        return bd.getMonth() + 1 === monthNum && bd.getFullYear() === year;
      })
      .reduce((sum, b) => sum + parseFloat(String(b.totalAmount)), 0);
    return { month: monthStr, amount };
  });

  res.json({
    totalJobs: allBookings.length,
    completedJobs: completed.length,
    pendingJobs: pending.length,
    rejectedJobs: rejected.length,
    totalEarnings: parseFloat(String(worker.totalEarnings)),
    thisMonthEarnings,
    rating: parseFloat(String(worker.rating)),
    reviewCount: worker.reviewCount,
    recentBookings,
    monthlyEarnings,
  });
});

router.get("/dashboard/admin", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [totalUsersRow] = await db.select({ cnt: count() }).from(usersTable);
  const [totalWorkersRow] = await db.select({ cnt: count() }).from(workersTable);
  const [totalCustomersRow] = await db
    .select({ cnt: count() })
    .from(usersTable)
    .where(eq(usersTable.role, "customer"));
  const [totalBookingsRow] = await db.select({ cnt: count() }).from(bookingsTable);
  const [pendingVerRow] = await db
    .select({ cnt: count() })
    .from(workersTable)
    .where(eq(workersTable.isVerified, false));

  const allBookings = await db.select().from(bookingsTable);
  const completed = allBookings.filter((b) => b.status === "completed");
  const totalRevenue = completed.reduce((sum, b) => sum + parseFloat(String(b.totalAmount)), 0);

  // Category breakdown
  const catCounts = await db
    .select({ name: categoriesTable.name, cnt: count() })
    .from(workersTable)
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .groupBy(categoriesTable.name)
    .orderBy(desc(count()));

  // Top workers
  const topWorkersRows = await db
    .select()
    .from(workersTable)
    .innerJoin(usersTable, eq(workersTable.userId, usersTable.id))
    .innerJoin(categoriesTable, eq(workersTable.categoryId, categoriesTable.id))
    .orderBy(desc(workersTable.rating))
    .limit(5);

  const topWorkers = topWorkersRows.map((r) => ({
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

  const monthlyBookings = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const monthStr = d.toLocaleString("default", { month: "short" });
    const monthNum = d.getMonth() + 1;
    const year = d.getFullYear();
    const amount = allBookings.filter((b) => {
      const bd = new Date(b.createdAt);
      return bd.getMonth() + 1 === monthNum && bd.getFullYear() === year;
    }).length;
    return { month: monthStr, amount };
  });

  res.json({
    totalUsers: Number(totalUsersRow?.cnt ?? 0),
    totalWorkers: Number(totalWorkersRow?.cnt ?? 0),
    totalCustomers: Number(totalCustomersRow?.cnt ?? 0),
    totalBookings: Number(totalBookingsRow?.cnt ?? 0),
    completedBookings: completed.length,
    totalRevenue,
    pendingVerifications: Number(pendingVerRow?.cnt ?? 0),
    categoryBreakdown: catCounts.map((c) => ({ name: c.name, count: Number(c.cnt) })),
    monthlyBookings,
    topWorkers,
  });
});

export default router;
