import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadChallengeFile } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import {
  listChallenges,
  getChallenge,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  completeChallenge,
} from "../controllers/challengeControllers.js";

const router = Router();

router.use(protect);

router.get("/", listChallenges);
router.get("/:id", getChallenge);
router.post("/", authorize("admin"), uploadChallengeFile, checkFileSignature, createChallenge);
router.put("/:id", authorize("admin"), uploadChallengeFile, checkFileSignature, updateChallenge);
router.delete("/:id", authorize("admin"), deleteChallenge);
router.post("/:id/complete", authorize("student"), completeChallenge);

export default router;