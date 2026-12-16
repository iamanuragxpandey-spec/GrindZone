import { Router } from "express";
import {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal,
} from "../controllers/goalControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", getGoals);
router.get("/:id", getGoalById);
router.post("/", authorize("student"), createGoal);
router.put("/:id", updateGoal);
router.delete("/:id", deleteGoal);

export default router;