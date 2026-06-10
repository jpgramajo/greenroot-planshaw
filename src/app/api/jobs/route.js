import { db } from "@/lib/db";

// GET: Fetch all scheduled jobs
export async function GET() {
  try {
    const { results } = await db.prepare("SELECT * FROM jobs").all();
    return Response.json(results);
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to fetch jobs." },
      { status: 500 },
    );
  }
}

// POST: Book a new landscaping job
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      clientId,
      clientName,
      date,
      time,
      serviceType,
      price,
      assignedCrew,
      notes,
    } = body;

    if (
      !clientId ||
      !clientName ||
      !date ||
      !time ||
      !serviceType ||
      !price ||
      !assignedCrew
    ) {
      return Response.json(
        { error: "Required scheduling parameters missing." },
        { status: 400 },
      );
    }

    const id = `j_${Date.now()}`;

    await db
      .prepare(
        `
      INSERT INTO jobs (id, clientId, clientName, date, time, serviceType, price, assignedCrew, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Scheduled', ?)
    `,
      )
      .bind(
        id,
        clientId,
        clientName,
        date,
        time,
        serviceType,
        parseFloat(price) || 0,
        assignedCrew,
        notes || null,
      )
      .run();

    // Fetch and return created job
    const newJob = await db
      .prepare("SELECT * FROM jobs WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, job: newJob });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to schedule job." },
      { status: 500 },
    );
  }
}

// PATCH: Update job details or change status (triggers accounting sync on Completed)
export async function PATCH(request) {
  try {
    const body = await request.json();

    const { id, status, ...fields } = body;

    if (!id) {
      return Response.json(
        { error: "Job ID is required for updates." },
        { status: 400 },
      );
    }

    // Retrieve original job state first
    const originalJob = await db
      .prepare("SELECT * FROM jobs WHERE id = ?")
      .bind(id)
      .first();
    if (!originalJob) {
      return Response.json({ error: `Job ${id} not found.` }, { status: 404 });
    }

    // If status is transitioning to "Completed" and it wasn't already completed
    if (status === "Completed" && originalJob.status !== "Completed") {
      const transactionId = `t_${Date.now()}`;
      const todayStr = new Date().toISOString().split("T")[0];

      // Execute SQL Transaction batch to maintain complete financial double-entry integrity!
      await db.batch([
        // 1. Update job status
        db
          .prepare("UPDATE jobs SET status = 'Completed' WHERE id = ?")
          .bind(id),
        // 2. Increment client outstanding balance (receivables invoice)
        db
          .prepare("UPDATE clients SET balance = balance + ? WHERE id = ?")
          .bind(originalJob.price, originalJob.clientId),
        // 3. Log a corresponding Inflow (income) record in transactions ledger
        db
          .prepare(
            `
          INSERT INTO transactions (id, type, amount, date, category, description)
          VALUES (?, 'income', ?, ?, 'Client Payment', ?)
        `,
          )
          .bind(
            transactionId,
            originalJob.price,
            todayStr,
            `Completed Job: ${originalJob.clientName} - ${originalJob.serviceType}`,
          ),
      ]);

      const updatedJob = await db
        .prepare("SELECT * FROM jobs WHERE id = ?")
        .bind(id)
        .first();
      return Response.json({
        success: true,
        job: updatedJob,
        transactionLogged: true,
      });
    }

    // Otherwise, perform regular standard update
    const allowedFields = [
      "date",
      "time",
      "serviceType",
      "price",
      "assignedCrew",
      "status",
      "notes",
    ];
    const updatePairs = [];
    const values = [];

    // Inject status if provided
    if (status !== undefined) {
      updatePairs.push("status = ?");
      values.push(status);
    }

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

    values.push(id);

    await db
      .prepare(
        `
      UPDATE jobs 
      SET ${updatePairs.join(", ")} 
      WHERE id = ?
    `,
      )
      .bind(...values)
      .run();

    const updatedJob = await db
      .prepare("SELECT * FROM jobs WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, job: updatedJob });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to update job." },
      { status: 500 },
    );
  }
}

// DELETE: Delete a scheduled job
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return Response.json(
        { error: "Job ID query parameter is required for deletion." },
        { status: 400 },
      );
    }

    await db.prepare("DELETE FROM jobs WHERE id = ?").bind(id).run();
    return Response.json({
      success: true,
      message: `Job ${id} deleted successfully.`,
    });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to delete job." },
      { status: 500 },
    );
  }
}
