import { db } from "@/lib/db";

// GET /api/roles - Fetch all custom roles
export async function GET() {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding 'DB' not found." },
        { status: 500 },
      );
    }

    const { results } = await db.prepare("SELECT * FROM custom_roles").all();
    return Response.json({ success: true, roles: results });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

// POST /api/roles - Create or update a custom role
export async function POST(request) {
  try {
    if (!db) {
      return Response.json(
        { success: false, error: "D1 database binding 'DB' not found." },
        { status: 500 },
      );
    }

    const { id, name, permissions } = await request.json();

    if (!name || !permissions || !Array.isArray(permissions)) {
      return Response.json(
        {
          success: false,
          error: "Missing required fields (name, permissions array).",
        },
        { status: 400 },
      );
    }

    const permissionsJson = JSON.stringify(permissions);

    let finalId = id;
    if (!finalId) {
      // Create new role on-demand
      const cleanName = name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "_")
        .trim();
      finalId = `role_${cleanName}_${Math.random().toString(36).substr(2, 5)}`;
      await db
        .prepare(
          "INSERT INTO custom_roles (id, name, permissions, isSystem) VALUES (?, ?, ?, 0)",
        )
        .bind(finalId, name, permissionsJson)
        .run();
    } else {
      // Edit existing custom role details
      const existing = await db
        .prepare("SELECT isSystem FROM custom_roles WHERE id = ?")
        .bind(finalId)
        .first();
      if (existing && existing.isSystem === 1) {
        return Response.json(
          { success: false, error: "Cannot modify default system roles." },
          { status: 400 },
        );
      }

      await db
        .prepare(
          "UPDATE custom_roles SET name = ?, permissions = ? WHERE id = ?",
        )
        .bind(name, permissionsJson, finalId)
        .run();
    }

    const newRole = {
      id: finalId,
      name,
      permissions,
      isSystem: false,
    };

    return Response.json({ success: true, role: newRole });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}

// DELETE /api/roles - Purge a custom role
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

    // Verify role is not a system locking role
    const original = await db
      .prepare("SELECT isSystem FROM custom_roles WHERE id = ?")
      .bind(id)
      .first();
    if (!original) {
      return Response.json(
        { success: false, error: "Role not found." },
        { status: 404 },
      );
    }

    if (original.isSystem === 1) {
      return Response.json(
        {
          success: false,
          error: "Security Lockout: Cannot delete system roles.",
        },
        { status: 400 },
      );
    }

    // Verify no users are assigned to this role before deleting
    const usersWithRole = await db
      .prepare("SELECT count(*) as count FROM users WHERE role = ?")
      .bind(id)
      .first();
    if (usersWithRole && usersWithRole.count > 0) {
      return Response.json(
        {
          success: false,
          error:
            "Cannot delete role. Active employees are currently assigned to it. Re-assign them first.",
        },
        { status: 400 },
      );
    }

    await db.prepare("DELETE FROM custom_roles WHERE id = ?").bind(id).run();
    return Response.json({ success: true });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
