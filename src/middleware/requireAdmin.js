import Admin from "../models/Admin.js";
import { readAdminSession } from "../utils/adminAuth.js";

export async function requireAdmin(request, response, next) {
  try {
    const session = readAdminSession(request);
    if (!session) {
      response.status(401).json({ message: "Authentication required" });
      return;
    }

    const admin = await Admin.findById(session.adminId).select("username");
    if (!admin) {
      response.status(401).json({ message: "Authentication required" });
      return;
    }

    request.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}
