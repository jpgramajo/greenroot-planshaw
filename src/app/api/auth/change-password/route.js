import { db } from "@/lib/db";
import {
  verifyToken,
  verifyLegacyPassword,
  verifyPassword,
  hashPassword,
} from "@/lib/auth";

export async function POST(request) {
  try {
    // 1. Authenticate via JWT cookie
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
        { success: false, error: "Session expired. Please log in again." },
        { status: 401 },
      );
    }

    const userId = payload.sub;
    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return Response.json(
        { success: false, error: "Current and new passwords are required." },
        { status: 400 },
      );
    }

    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding not found." },
        { status: 500 },
      );
    }

    const user = await db
      .prepare("SELECT password FROM users WHERE id = ?")
      .bind(userId)
      .first();

    if (!user) {
      return Response.json(
        { success: false, error: "User not found." },
        { status: 404 },
      );
    }

    const storedPassword = user.password;
    let verified = false;

    if (storedPassword.includes(":")) {
      verified = await verifyPassword(currentPassword, storedPassword);
    } else {
      verified = await verifyLegacyPassword(currentPassword, storedPassword);
    }

    if (!verified) {
      return Response.json(
        { success: false, error: "Incorrect current password." },
        { status: 401 },
      );
    }

    // 4. Hash new password with PBKDF2 and store salt:hash
    const { salt, hash } = await hashPassword(newPassword);
    await db
      .prepare("UPDATE users SET password = ? WHERE id = ?")
      .bind(`${salt}:${hash}`, userId)
      .run();

    // 5. Rotate the JWT token (invalidate old)
    const { createToken } = await import("@/lib/auth");
    const newToken = await createToken({
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    });

    return Response.json(
      { success: true, message: "Password updated successfully." },
      {
        status: 200,
        headers: {
          "Set-Cookie": `token=${newToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 7}`,
        },
      },
    );
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
