import { db } from "@/lib/db";

// GET: List all clients
export async function GET() {
  try {
    const { results } = await db.prepare("SELECT * FROM clients").all();
    return Response.json(results);
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to fetch clients." },
      { status: 500 },
    );
  }
}

// POST: Add new client
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, phone, address, status, notes, latitude, longitude } =
      body;

    if (!name || !phone || !address) {
      return Response.json(
        { error: "Name, phone, and address are required fields." },
        { status: 400 },
      );
    }

    const id = `c_${Date.now()}`;
    const clientStatus = status || "active";
    const balance = 0.0;

    await db
      .prepare(
        `
      INSERT INTO clients (id, name, email, phone, address, status, balance, notes, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .bind(
        id,
        name,
        email || `${name.toLowerCase().replace(" ", "")}@palmbeach.com`,
        phone,
        address,
        clientStatus,
        balance,
        notes || null,
        latitude !== undefined ? parseFloat(latitude) : 50.0,
        longitude !== undefined ? parseFloat(longitude) : 50.0,
      )
      .run();

    // Fetch and return the newly created client
    const newClient = await db
      .prepare("SELECT * FROM clients WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, client: newClient });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to create client." },
      { status: 500 },
    );
  }
}

// PATCH: Update client fields
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, ...fields } = body;

    if (!id) {
      return Response.json(
        { error: "Client ID is required for updates." },
        { status: 400 },
      );
    }

    // Build dynamic SQL UPDATE statement based on provided fields
    const allowedFields = [
      "name",
      "email",
      "phone",
      "address",
      "status",
      "balance",
      "notes",
      "latitude",
      "longitude",
    ];
    const updatePairs = [];
    const values = [];

    Object.entries(fields).forEach(([key, val]) => {
      if (allowedFields.includes(key)) {
        updatePairs.push(`${key} = ?`);
        values.push(val);
      }
    });

    if (updatePairs.length === 0) {
      return Response.json(
        { error: "No valid fields provided for update." },
        { status: 400 },
      );
    }

    // Add ID to values array for WHERE clause
    values.push(id);

    await db
      .prepare(
        `
      UPDATE clients 
      SET ${updatePairs.join(", ")} 
      WHERE id = ?
    `,
      )
      .bind(...values)
      .run();

    // Return the updated client
    const updatedClient = await db
      .prepare("SELECT * FROM clients WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, client: updatedClient });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to update client." },
      { status: 500 },
    );
  }
}

// DELETE: Purge client registry
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return Response.json(
        { error: "Client ID query parameter is required for deletion." },
        { status: 400 },
      );
    }

    await db.prepare("DELETE FROM clients WHERE id = ?").bind(id).run();
    return Response.json({
      success: true,
      message: `Client ${id} purged successfully.`,
    });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to delete client." },
      { status: 500 },
    );
  }
}
