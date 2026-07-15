import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import categoriesRouter from "./categories";
import citiesRouter from "./cities";
import workersRouter from "./workers";
import bookingsRouter from "./bookings";
import reviewsRouter from "./reviews";
import favoritesRouter from "./favorites";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";
import aiRouter from "./ai";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(categoriesRouter);
router.use(citiesRouter);
router.use(workersRouter);
router.use(bookingsRouter);
router.use(reviewsRouter);
router.use(favoritesRouter);
router.use(dashboardRouter);
router.use(adminRouter);
router.use(aiRouter);
router.use(notificationsRouter);

export default router;
