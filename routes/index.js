import express from "express";
import authRoutes from "./authRoutes.js";
import chatRoutes from "./chatRoutes.js";
import reviewRoutes from "./reviewRoutes.js";
import userRoutes from "./userRoutes.js";

const router = express.Router();

// Mount all API routes
router.use("/auth", authRoutes);
router.use("/chat", chatRoutes);
router.use("/review", reviewRoutes);
router.use("/user", userRoutes);

export default router;
