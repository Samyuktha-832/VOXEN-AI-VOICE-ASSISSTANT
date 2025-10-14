// ---------------------------------------
// 🌟 Core dependencies (ESM version)
// ---------------------------------------
import express from "express";
import cors from "cors";
import path from "path";
import session from "express-session";
import passport from "passport";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname } from "path";

// ---------------------------------------
// 📁 File path helpers (since __dirname isn’t in ESM)
// ---------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ---------------------------------------
// ⚙️ Environment variables
// ---------------------------------------
dotenv.config();

// ---------------------------------------
// 🧩 Custom middleware and config
// ---------------------------------------
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import "./config/db.js";       // Database connection
import "./config/passport.js"; // Passport configuration

// ---------------------------------------
// 🚏 Route imports
// ---------------------------------------
import apiRoutes from "./routes/index.js";
import pageRoutes from "./routes/pages.js";

// ---------------------------------------
// ⚙️ Express setup
// ---------------------------------------
const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "your-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// ---------------------------------------
// 🖼️ EJS View Engine Setup
// ---------------------------------------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------------------------------------
// 🚀 Routes
// ---------------------------------------
app.use("/", pageRoutes);   // Page routes
app.use("/api", apiRoutes); // API routes

// ---------------------------------------
// 404 handler
// ---------------------------------------
app.use((req, res) => {
  res.status(404).render("404", { title: "Page Not Found" });
});

// ---------------------------------------
// ⚠️ Error Handlers
// ---------------------------------------
app.use(notFound);
app.use(errorHandler);

// ---------------------------------------
// 🌍 Start the server
// ---------------------------------------
const PORT = process.env.PORT || 5500;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`API routes at: http://localhost:${PORT}/api`);
});
