import { Router } from "express";
import {
  sendAppeal,
  myAppeals,
  allAppeals,
  reviewAppeal,
} from "../controllers/appealControllers.js";
import { protect, protectAllowBanned, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", protectAllowBanned, authorize("student"), sendAppeal);
router.get("/mine", protectAllowBanned, authorize("student"), myAppeals);
router.get("/", protect, authorize("admin"), allAppeals);
router.patch("/:id", protect, authorize("admin"), reviewAppeal);

export default router;