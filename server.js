import "dotenv/config";
import mongoose from "mongoose";
import Admin from "./src/models/Admin.js";
import { hashPassword } from "./src/utils/adminAuth.js";
import app from "./src/app.js";

const port = Number(process.env.PORT) || 5000;
const mongoUri = process.env.MONGODB_URI;
const adminUsername = (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const sessionSecret = process.env.ADMIN_SESSION_SECRET;
const maxDatabaseAttempts = 3;

if (!mongoUri) {
  throw new Error("MONGODB_URI is required");
}

if (!/^[a-z0-9._-]{3,64}$/.test(adminUsername)) {
  throw new Error("ADMIN_USERNAME must be 3-64 characters using letters, numbers, '.', '_' or '-'");
}

if (!adminPassword || adminPassword.length < 9) {
  throw new Error("Set ADMIN_PASSWORD to a password of at least 9 characters");
}

if (!sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
  throw new Error("Set ADMIN_SESSION_SECRET to a random secret of at least 32 characters");
}

async function connectToDatabase() {
  for (let attempt = 1; attempt <= maxDatabaseAttempts; attempt += 1) {
    try {
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 10_000
      });
      console.log("MongoDB connected");
      return;
    } catch (error) {
      if (attempt === maxDatabaseAttempts) {
        throw error;
      }

      console.warn(`MongoDB connection attempt ${attempt} failed; retrying...`);
      await new Promise((resolve) => setTimeout(resolve, 2_000));
    }
  }
}

async function ensureAdminAccount() {
  const passwordHash = await hashPassword(adminPassword);
  await Admin.findOneAndUpdate(
    { username: adminUsername },
    { $set: { passwordHash } },
    { upsert: true, runValidators: true }
  );
  console.log(`Configured admin account "${adminUsername}"`);
}

try {
  await connectToDatabase();
  await ensureAdminAccount();

  app.listen(port, () => {
    console.log(`ACREScout API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Unable to start the API:", error);
  process.exit(1);
}
