import Admin from "../models/Admin.js";
import {
  clearAdminSession,
  createSessionToken,
  setAdminSession,
  verifyPassword
} from "../utils/adminAuth.js";

export async function login(request, response) {
  const username = typeof request.body?.username === "string"
    ? request.body.username.trim().toLowerCase()
    : "";
  const password = typeof request.body?.password === "string"
    ? request.body.password
    : "";

  if (!username || !password || password.length > 256) {
    response.status(401).json({ message: "Invalid username or password" });
    return;
  }

  const admin = await Admin.findOne({ username }).select("+passwordHash");
  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    response.status(401).json({ message: "Invalid username or password" });
    return;
  }

  setAdminSession(response, createSessionToken(admin.id));
  response.status(200).json({ username: admin.username });
}

export function getSession(request, response) {
  response.status(200).json({ username: request.admin.username });
}

export function logout(_request, response) {
  clearAdminSession(response);
  response.status(200).json({ message: "Signed out" });
}
