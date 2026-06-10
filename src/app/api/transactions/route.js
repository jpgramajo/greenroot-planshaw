import { db } from "@/lib/db";

// GET: Fetch all financial ledger transactions
export async function GET() {
  try {
    const { results } = await db
      .prepare("SELECT * FROM transactions ORDER BY date DESC")
      .all();
    return Response.json(results);
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to fetch transactions." },
      { status: 500 },
    );
  }
}

// POST: Record a manual transaction
export async function POST(request) {
  try {
    const body = await request.json();

    const { type, amount, date, category, description } = body;

    if (!type || !amount || !date || !category || !description) {
      return Response.json(
        { error: "Required financial parameters missing." },
        { status: 400 },
      );
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return Response.json(
        { error: "Invalid transaction amount rate." },
        { status: 400 },
      );
    }

    const id = `t_${Date.now()}`;

    await db
      .prepare(
        `
      INSERT INTO transactions (id, type, amount, date, category, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
      )
      .bind(id, type, amountNum, date, category, description)
      .run();

    // Return the created transaction
    const newTrans = await db
      .prepare("SELECT * FROM transactions WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, transaction: newTrans });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to log transaction." },
      { status: 500 },
    );
  }
}

// PATCH: Update transaction details
export async function PATCH(request) {
  try {
    const body = await request.json();

    const { id, type, amount, date, category, description } = body;

    if (!id) {
      return Response.json(
        { error: "Transaction ID is required for updates." },
        { status: 400 },
      );
    }

    const allowedFields = ["type", "amount", "date", "category", "description"];
    const updatePairs = [];
    const values = [];

    if (type !== undefined) {
      updatePairs.push("type = ?");
      values.push(type);
    }
    if (amount !== undefined) {
      const amountNum = parseFloat(amount);
      if (isNaN(amountNum) || amountNum <= 0) {
        return Response.json(
          { error: "Invalid transaction amount rate." },
          { status: 400 },
        );
      }
      updatePairs.push("amount = ?");
      values.push(amountNum);
    }
    if (date !== undefined) {
      updatePairs.push("date = ?");
      values.push(date);
    }
    if (category !== undefined) {
      updatePairs.push("category = ?");
      values.push(category);
    }
    if (description !== undefined) {
      updatePairs.push("description = ?");
      values.push(description);
    }

    if (updatePairs.length === 0) {
      return Response.json(
        { error: "No fields provided for update." },
        { status: 400 },
      );
    }

    values.push(id);

    await db
      .prepare(
        `
      UPDATE transactions
      SET ${updatePairs.join(", ")}
      WHERE id = ?
    `,
      )
      .bind(...values)
      .run();

    const updatedTrans = await db
      .prepare("SELECT * FROM transactions WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, transaction: updatedTrans });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to update transaction." },
      { status: 500 },
    );
  }
}
