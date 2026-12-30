import { Router } from "express";
import {
  generateSchedule,
  saveSchedule,
  getSchedules,
  removeSchedule,
} from "../controllers/scheduleControllers.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("student"));
router.post("/generate", generateSchedule);
router.post("/", saveSchedule);
router.get("/", getSchedules);
router.delete("/:id", removeSchedule);

export default router;