import { db } from "@/lib/db";

// GET: Fetch all service requests (Admin Dashboard view)
export async function GET() {
  try {
    const { results } = await db
      .prepare("SELECT * FROM service_requests ORDER BY date DESC")
      .all();
    return Response.json(results);
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to fetch service requests." },
      { status: 500 },
    );
  }
}

// POST: Public submission of a service request from the landing page
export async function POST(request) {
  try {
    const body = await request.json();

    const { name, email, phone, address, serviceType, notes } = body;

    if (!name || !email || !phone || !address || !serviceType) {
      return Response.json(
        { error: "Required fields are missing." },
        { status: 400 },
      );
    }

    const id = `req_${Date.now()}`;
    const dateStr = new Date().toISOString().split("T")[0];

    await db
      .prepare(
        `
      INSERT INTO service_requests (id, name, email, phone, address, serviceType, notes, status, date)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `,
      )
      .bind(id, name, email, phone, address, serviceType, notes || "", dateStr)
      .run();

    // Fetch the new request
    const newRequest = await db
      .prepare("SELECT * FROM service_requests WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, request: newRequest });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to submit service request." },
      { status: 500 },
    );
  }
}

// PATCH: Update request status (e.g. mark as 'registered')
export async function PATCH(request) {
  try {
    const body = await request.json();

    const { id, status } = body;

    if (!id || !status) {
      return Response.json(
        { error: "Request ID and status are required." },
        { status: 400 },
      );
    }

    await db
      .prepare(
        `
      UPDATE service_requests
      SET status = ?
      WHERE id = ?
    `,
      )
      .bind(status, id)
      .run();

    const updatedRequest = await db
      .prepare("SELECT * FROM service_requests WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, request: updatedRequest });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to update service request." },
      { status: 500 },
    );
  }
}

// DELETE: Remove/Archive request
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return Response.json(
        { error: "Request ID is required." },
        { status: 400 },
      );
    }

    await db
      .prepare("DELETE FROM service_requests WHERE id = ?")
      .bind(id)
      .run();
    return Response.json({ success: true });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to delete service request." },
      { status: 500 },
    );
  }
}
