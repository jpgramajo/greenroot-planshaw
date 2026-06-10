import { db } from "@/lib/db";
import { verifyToken } from "@/lib/auth";

export async function GET(request) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const tokenMatch = cookieHeader.match(/token=([^;]+)/);
    const token = tokenMatch ? tokenMatch[1] : null;

    if (!token) {
      return Response.json(
        { success: false, error: "Not authenticated." },
        { status: 401 },
      );
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return Response.json(
        { success: false, error: "Invalid or expired session." },
        { status: 401 },
      );
    }

    if (!db) {
      return Response.json(
        { success: false, error: "D1 binding not found." },
        { status: 500 },
      );
    }

    const user = await db
      .prepare("SELECT id, email, name, role, avatar FROM users WHERE id = ?")
      .bind(payload.sub)
      .first();

    if (!user) {
      return Response.json(
        { success: false, error: "User not found." },
        { status: 401 },
      );
    }

    return Response.json({ success: true, user });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
