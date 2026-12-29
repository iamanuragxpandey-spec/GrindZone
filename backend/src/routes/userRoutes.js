import { Router } from "express";
import { getUsers, banUser, unbanUser } from "../controllers/userControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, authorize("admin"), getUsers);
router.patch("/:id/ban", protect, authorize("admin"), banUser);
router.patch("/:id/unban", protect, authorize("admin"), unbanUser);

export default router;