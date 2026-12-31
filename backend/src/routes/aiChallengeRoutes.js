import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { generateChallengeDraft } from "../controllers/aiChallengeControllers.js";

const router = Router();

router.use(protect, authorize("admin"));
router.post("/challenge-draft", generateChallengeDraft);

export default router;