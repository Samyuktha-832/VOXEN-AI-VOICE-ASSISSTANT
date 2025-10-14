// routes/reviewRoutes.js
import express from "express";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { getReviews, createReview, updateReview, deleteReview } from "../controllers/reviewController.js";

const router = express.Router();

// Public route
router.get("/", getReviews);

// Protected routes
router.post("/", authenticateToken, createReview);
router.put("/:id", authenticateToken, updateReview);
router.delete("/:id", authenticateToken, deleteReview);

export default router;
