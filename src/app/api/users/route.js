import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

// GET /api/users - Fetch all users
export async function GET() {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding 'DB' not found." },
        { status: 500 },
      );
    }

    const { results } = await db
      .prepare("SELECT id, email, name, role, avatar FROM users")
      .all();
    return Response.json({ success: true, users: results });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

// POST /api/users - Create a new user
export async function POST(request) {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding 'DB' not found." },
        { status: 500 },
      );
    }

    const { name, email, password, role, avatar } = await request.json();

    if (!name || !email || !password || !role) {
      return Response.json(
        {
          success: false,
          error: "Missing required fields (name, email, password, role).",
        },
        { status: 400 },
      );
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if email already exists
    const existing = await db
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(cleanEmail)
      .first();
    if (existing) {
      return Response.json(
        {
          success: false,
          error: "An employee with this email is already registered.",
        },
        { status: 400 },
      );
    }

    // Generate unique ID
    const newId = `u_${Math.random().toString(36).substring(2, 11)}`;
    const finalAvatar = avatar || `/avatars/default.jpg`;
    const { salt, hash } = await hashPassword(password);
    const secureHash = `${salt}:${hash}`;

    await db
      .prepare(
        "INSERT INTO users (id, email, password, name, role, avatar) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .bind(newId, cleanEmail, secureHash, name, role, finalAvatar)
      .run();

    const newUser = {
      id: newId,
      email: cleanEmail,
      name,
      role,
      avatar: finalAvatar,
    };

    return Response.json({ success: true, user: newUser });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

// PATCH /api/users - Edit user details
export async function PATCH(request) {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding 'DB' not found." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const { id, name, email, password, role, avatar } = body;

    if (!id) {
      return Response.json(
        { success: false, error: "Missing required field: id." },
        { status: 400 },
      );
    }

    // Fetch original user
    const original = await db
      .prepare("SELECT * FROM users WHERE id = ?")
      .bind(id)
      .first();
    if (!original) {
      return Response.json(
        { success: false, error: "User not found." },
        { status: 404 },
      );
    }

    const cleanEmail = email ? email.toLowerCase().trim() : original.email;

    // Check if email changed and is taken
    if (email && cleanEmail !== original.email) {
      const emailTaken = await db
        .prepare("SELECT id FROM users WHERE email = ?")
        .bind(cleanEmail)
        .first();
      if (emailTaken) {
        return Response.json(
          { success: false, error: "Email is already taken by another user." },
          { status: 400 },
        );
      }
    }

    // If changing role from admin to crew, verify we are not locking out the system
    if (role === "crew" && original.role === "admin") {
      const admins = await db
        .prepare("SELECT count(*) as count FROM users WHERE role = 'admin'")
        .first();
      if (admins && admins.count <= 1) {
        return Response.json(
          {
            success: false,
            error:
              "Cannot change role. At least one administrator account must exist.",
          },
          { status: 400 },
        );
      }
    }

    let finalPassword = original.password;
    if (password !== undefined && password !== "") {
      const { salt, hash } = await hashPassword(password);
      finalPassword = `${salt}:${hash}`;
    }

    const updatedUser = {
      name: name !== undefined ? name : original.name,
      email: cleanEmail,
      role: role !== undefined ? role : original.role,
      avatar: avatar !== undefined ? avatar : original.avatar,
    };

    await db
      .prepare(
        "UPDATE users SET name = ?, email = ?, password = ?, role = ?, avatar = ? WHERE id = ?",
      )
      .bind(
        updatedUser.name,
        updatedUser.email,
        finalPassword,
        updatedUser.role,
        updatedUser.avatar,
        id,
      )
      .run();

    return Response.json({ success: true, user: { id, ...updatedUser } });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

// DELETE /api/users - Delete a user
export async function DELETE(request) {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding 'DB' not found." },
        { status: 500 },
      );
    }

    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return Response.json(
        { success: false, error: "Missing required parameter: id." },
        { status: 400 },
      );
    }

    // Fetch user to verify role
    const userToDelete = await db
      .prepare("SELECT role FROM users WHERE id = ?")
      .bind(id)
      .first();
    if (!userToDelete) {
      return Response.json(
        { success: false, error: "User not found." },
        { status: 404 },
      );
    }

    // Secure check: Prevent deleting the last administrator
    if (userToDelete.role === "admin") {
      const admins = await db
        .prepare("SELECT count(*) as count FROM users WHERE role = 'admin'")
        .first();
      if (admins && admins.count <= 1) {
        return Response.json(
          {
            success: false,
            error:
              "Security Lockout: Cannot delete the last remaining administrator account.",
          },
          { status: 400 },
        );
      }
    }

    await db.prepare("DELETE FROM users WHERE id = ?").bind(id).run();
    return Response.json({ success: true });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
