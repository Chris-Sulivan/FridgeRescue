import express from "express";

import {
    register,
    login,
    getMe,
    updateMe,
    updatePreferences,
    updateNotifications,
    changePassword,
    deleteMe
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.put("/me", protect, updateMe);
router.put("/me/preferences", protect, updatePreferences);
router.put("/me/notifications", protect, updateNotifications);
router.put("/me/password", protect, changePassword);
router.delete("/me", protect, deleteMe);

export default router;