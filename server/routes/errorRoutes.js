
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  createError,
  getErrors,
  getErrorById,
  updateError,
  deleteError,
  findSimilarErrors,
  getStats
} from "../controllers/errorController.js";

const router = express.Router();

router.use(protect);

router.get("/stats", getStats);
router.post("/similar", findSimilarErrors);

router.route("/")
  .get(getErrors)
  .post(createError);

router.route("/:id")
  .get(getErrorById)
  .put(updateError)
  .delete(deleteError);

export default router;
