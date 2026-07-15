import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, usersTable, workersTable, reviewsTable } from "@workspace/db";
import { CreateReviewBody } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/reviews/worker/:workerId", async (req, res): Promise<void> => {
  const workerId = parseInt(String(req.params.workerId), 10);
  const rows = await db
    .select()
    .from(reviewsTable)
    .innerJoin(usersTable, eq(reviewsTable.customerId, usersTable.id))
    .where(eq(reviewsTable.workerId, workerId))
    .orderBy(desc(reviewsTable.createdAt));

  const reviews = rows.map((r) => ({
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

  res.json(reviews);
});

router.post("/reviews", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { workerId, bookingId, rating, comment } = parsed.data;

  const [review] = await db
    .insert(reviewsTable)
    .values({
      customerId: req.userId!,
      workerId,
      bookingId: bookingId ?? null,
      rating: String(rating),
      comment: comment ?? null,
    })
    .returning();

  // Update worker's avg rating
  const allReviews = await db.select().from(reviewsTable).where(eq(reviewsTable.workerId, workerId));
  const avg = allReviews.reduce((sum, r) => sum + parseFloat(String(r.rating)), 0) / allReviews.length;
  await db.update(workersTable).set({
    rating: String(avg.toFixed(2)),
    reviewCount: allReviews.length,
  }).where(eq(workersTable.id, workerId));

  const [customer] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));

  res.status(201).json({
    id: review.id,
    customerId: review.customerId,
    customerName: customer?.name ?? "",
    customerAvatar: customer?.avatar ?? null,
    workerId: review.workerId,
    bookingId: review.bookingId,
    rating: parseFloat(String(review.rating)),
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
  });
});

export default router;
