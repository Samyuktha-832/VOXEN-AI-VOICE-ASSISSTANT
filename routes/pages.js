import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

// ------------------------------
// Middleware to get user from session or JWT
// ------------------------------
function getUser(req) {
  if (req.user) return req.user; // Passport session user
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return null;
  }
}

// ------------------------------
// Login / Signup page
// ------------------------------
router.get("/", (req, res) => {
  res.render("index", { title: "Voxen - Authentication" });
});

// ------------------------------
// Home page (after login)
// ------------------------------
router.get("/home", (req, res) => {
  try {
    const user = getUser(req);
    res.render("home", {
      title: "Home - Voxen",
      user: user || null, // Pass user if available
    });
  } catch (error) {
    console.error("Home page error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ------------------------------
// Chat page
// ------------------------------
router.get("/chat", (req, res) => {
  try {
    const token = req.query.token || null;
    const userParam = req.query.user || null;
    let user = null;

    if (userParam) {
      user = JSON.parse(decodeURIComponent(userParam));
    }

    res.render("chat", {
      title: "VOXEN Chat",
      user: user || null,
      token: token || null,
    });
  } catch (error) {
    console.error("Chat page error:", error);
    res.status(500).send("Internal server error");
  }
});

// ------------------------------
// About page
// ------------------------------
router.get("/about", (req, res) => {
  res.render("about", { title: "About" });
});

export default router;
