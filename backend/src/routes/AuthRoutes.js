import { Router } from "express";
import { register, login, logout, me } from "../controllers/AuthController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, me);
router.get("/admin-test", protect, authorize("admin"), (req, res) => {
  res.json({ message: "Welcome, admin" });
});

export default router;