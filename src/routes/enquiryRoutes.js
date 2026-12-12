import { Router } from "express";
import { createEnquiry, listEnquiries } from "../controllers/enquiryController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/", requireAdmin, listEnquiries);
router.post("/", createEnquiry);

export default router;
