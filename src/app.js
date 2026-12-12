import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import { loginRateLimit } from "./middleware/loginRateLimit.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    const error = new Error("Origin is not allowed by CORS");
    error.status = 403;
    callback(error);
  }
}));
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use("/api/auth/login", loginRateLimit);
app.use("/api/auth", authRoutes);
app.use("/api/enquiries", enquiryRoutes);

app.use((_request, response) => {
  response.status(404).json({ message: "Route not found" });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  const databaseUnavailable = [
    "MongoNetworkError",
    "MongoServerSelectionError",
    "MongooseServerSelectionError"
  ].includes(error?.name);

  response.status(error.status || (databaseUnavailable ? 503 : 500)).json({
    message: databaseUnavailable
      ? "Database is temporarily unavailable"
      : error.status
        ? error.message
        : "Internal server error"
  });
});

export default app;
