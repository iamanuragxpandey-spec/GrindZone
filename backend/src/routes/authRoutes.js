import { Router } from "express";
import { register, login, logout, me } from "../controllers/authControllers.js";
import { protect, protectAllowBanned, authorize } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.post("/register", uploadAvatar, checkFileSignature, register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protectAllowBanned, me);
router.get("/admin-test", protect, authorize("admin"), (req, res) => {
  res.json({ message: "Welcome, admin" });
});

export default router;