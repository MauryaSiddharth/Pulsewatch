import express from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  getEmailStatus,
  testEmailNotification,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getCurrentUser);
router.get("/email-status", protect, getEmailStatus);
router.post("/test-email", protect, testEmailNotification);

export default router;