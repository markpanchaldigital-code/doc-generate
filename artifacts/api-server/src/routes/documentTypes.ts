import { Router, type IRouter } from "express";
import { DOCUMENT_TYPES } from "../lib/documentTypes";

const router: IRouter = Router();

router.get("/document-types", (_req, res) => {
  res.json(DOCUMENT_TYPES);
});

export default router;
