import { Router } from "express";
import { getSession, login, logout } from "../controllers/authController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.post("/login", login);
router.get("/session", requireAdmin, getSession);
router.post("/logout", logout);

export default router;
