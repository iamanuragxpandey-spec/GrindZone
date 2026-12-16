import { Router } from "express";
import { getUsers } from "../controllers/userControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, authorize("admin"), getUsers);

export default router;