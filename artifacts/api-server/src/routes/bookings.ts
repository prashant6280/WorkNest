import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import {
  db,
  usersTable,
  workersTable,
  bookingsTable,
  categoriesTable,
  notificationsTable,
} from "@workspace/db";
import { CreateBookingBody, UpdateBookingStatusBody } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

async function formatBooking(b: typeof bookingsTable.$inferSelect) {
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

router.get("/bookings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { status, role } = req.query;
  let query;

  if (role === "worker") {
    // Find the worker record for this user
    const [worker] = await db.select().from(workersTable).where(eq(workersTable.userId, req.userId!));
    if (!worker) {
      res.json([]);
      return;
    }
    const cond = status
      ? and(eq(bookingsTable.workerId, worker.id), eq(bookingsTable.status, String(status)))
      : eq(bookingsTable.workerId, worker.id);
    query = await db.select().from(bookingsTable).where(cond).orderBy(desc(bookingsTable.createdAt));
  } else {
    const cond = status
      ? and(eq(bookingsTable.customerId, req.userId!), eq(bookingsTable.status, String(status)))
      : eq(bookingsTable.customerId, req.userId!);
    query = await db.select().from(bookingsTable).where(cond).orderBy(desc(bookingsTable.createdAt));
  }

  const formatted = await Promise.all(query.map(formatBooking));
  res.json(formatted);
});

router.post("/bookings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { workerId, description, scheduledDate, address, totalAmount, isEmergency, paymentMethod } = parsed.data;

  const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, workerId));
  if (!worker) {
    res.status(404).json({ error: "Worker not found" });
    return;
  }

  const [booking] = await db
    .insert(bookingsTable)
    .values({
      customerId: req.userId!,
      workerId,
      description: description ?? null,
      scheduledDate,
      address,
      totalAmount: String(totalAmount),
      isEmergency: isEmergency ?? false,
      paymentMethod: paymentMethod ?? "cash",
      status: "pending",
    })
    .returning();

  // Notify the worker
  const [workerUser] = await db.select().from(usersTable).where(eq(usersTable.id, worker.userId));
  await db.insert(notificationsTable).values({
    userId: worker.userId,
    type: "new_booking",
    title: "New Booking Request",
    message: `You have a new booking request scheduled for ${scheduledDate}`,
    bookingId: booking.id,
  });

  const formatted = await formatBooking(booking);
  res.status(201).json(formatted);
});

router.get("/bookings/:bookingId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const bookingId = parseInt(String(req.params.bookingId), 10);
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  const formatted = await formatBooking(booking);
  res.json(formatted);
});

router.patch("/bookings/:bookingId/status", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const bookingId = parseInt(String(req.params.bookingId), 10);
  const parsed = UpdateBookingStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId));
  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const [updated] = await db
    .update(bookingsTable)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(bookingsTable.id, bookingId))
    .returning();

  // If completed, update worker stats
  if (parsed.data.status === "completed") {
    const [worker] = await db.select().from(workersTable).where(eq(workersTable.id, booking.workerId));
    if (worker) {
      await db.update(workersTable).set({
        completedJobs: worker.completedJobs + 1,
        totalEarnings: String(parseFloat(String(worker.totalEarnings)) + parseFloat(String(booking.totalAmount))),
      }).where(eq(workersTable.id, worker.id));
    }
    // Notify customer
    await db.insert(notificationsTable).values({
      userId: booking.customerId,
      type: "booking_update",
      title: "Service Completed",
      message: "Your service has been completed. Please leave a review!",
      bookingId: booking.id,
    });
  }

  const formatted = await formatBooking(updated);
  res.json(formatted);
});

export default router;
