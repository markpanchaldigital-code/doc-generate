import { Router, type IRouter, type ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import healthRouter from "./health";
import storageRouter from "./storage";
import companiesRouter from "./companies";
import documentTypesRouter from "./documentTypes";
import documentsRouter from "./documents";
import dashboardRouter from "./dashboard";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import usersRouter from "./users";
import customersRouter from "./customers";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(companiesRouter);
router.use(documentTypesRouter);
router.use(documentsRouter);
router.use(dashboardRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(usersRouter);
router.use(customersRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    req.log?.warn({ issues: err.issues }, "Validation error");
    res.status(400).json({ error: "Invalid request", issues: err.issues });
    return;
  }
  req.log?.error({ err }, "Unhandled route error");
  res.status(500).json({ error: "Internal server error" });
};

router.use(errorHandler);

export default router;
