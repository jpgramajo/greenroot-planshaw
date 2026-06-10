import { db } from "@/lib/db";
import { createToken, verifyLegacyPassword, verifyPassword } from "@/lib/auth";

export async function POST(request) {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding not found." },
        { status: 500 },
      );
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { success: false, error: "Email and password are required." },
        { status: 400 },
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await db
      .prepare("SELECT * FROM users WHERE email = ?")
      .bind(cleanEmail)
      .first();

    if (!user) {
      return Response.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 },
      );
    }

    const storedPassword = user.password;
    let verified = false;
    let migrated = false;

    // Support new format (salt:hash)
    if (storedPassword.includes(":")) {
      verified = await verifyPassword(password, storedPassword);
    } else {
      // Legacy SHA-256 hash — verify then migrate on success
      verified = await verifyLegacyPassword(password, storedPassword);
      if (verified) migrated = true;
    }

    if (!verified) {
      return Response.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 },
      );
    }

    // Migrate legacy password to PBKDF2 if needed
    if (migrated || !storedPassword.includes(":")) {
      const { hashPassword } = await import("@/lib/auth");
      const { salt, hash } = await hashPassword(password);
      await db
        .prepare("UPDATE users SET password = ? WHERE id = ?")
        .bind(`${salt}:${hash}`, user.id)
        .run();
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    };

    const token = await createToken({
      sub: user.id,
      email: safeUser.email,
      name: safeUser.name,
      role: safeUser.role,
    });

    return Response.json(
      { success: true, user: safeUser },
      {
        status: 200,
        headers: {
          "Set-Cookie": `token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${60 * 60 * 24 * 7}`,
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
