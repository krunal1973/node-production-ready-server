import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// Create express app
const app = express();

// 🧩 Basic middlewares
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

// 🧩 Cookie parser
app.use(cookieParser());

// 🧩 CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || ["http://localhost:5173"], // ✅ array format is safer
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 🧩 Import routes
import healthCheckRouter from "./routes/r_healthcheck.js";
import authRouter from "./routes/r_auth.js";

// Use routes
app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRouter);

// 🧩 Root route
app.get("/", (req, res) => {
  res.send("This is working!");
});

// 🧩 Global Error Handler — ⚠️ Always at the END
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Export app
export default app;
