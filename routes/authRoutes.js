import express from "express";
import { registerUser, loginUser, logoutUser, googleCallback } from "../controllers/authController.js";
import passport from "passport";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Protected profile route
router.get("/profile", authenticateToken, (req, res) => {
  res.json({
    message: "Profile fetched successfully",
    user: req.user,
  });
});

// Google OAuth
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
  "/google/callback",
  passport.authenticate("google", { failureRedirect: "/?error=google_auth_failed" }),
  googleCallback
);

export default router;
