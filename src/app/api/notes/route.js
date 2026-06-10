import { db } from "@/lib/db";

// GET: Fetch all team memos notes
export async function GET() {
  try {
    const { results } = await db
      .prepare("SELECT * FROM notes ORDER BY date DESC")
      .all();
    return Response.json(results);
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to fetch notes." },
      { status: 500 },
    );
  }
}

// POST: Publish a new team memo
export async function POST(request) {
  try {
    const body = await request.json();

    const { title, content, category, author, priority } = body;

    if (!title || !content || !category || !author || !priority) {
      return Response.json(
        { error: "Required memo fields missing." },
        { status: 400 },
      );
    }

    const id = `n_${Date.now()}`;
    const date = new Date().toISOString().split("T")[0];

    await db
      .prepare(
        `
      INSERT INTO notes (id, title, content, date, category, author, priority)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .bind(id, title, content, date, category, author, priority)
      .run();

    // Return created note
    const newNote = await db
      .prepare("SELECT * FROM notes WHERE id = ?")
      .bind(id)
      .first();
    return Response.json({ success: true, note: newNote });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to publish note." },
      { status: 500 },
    );
  }
}

// DELETE: De-publish a team note
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return Response.json(
        { error: "Note ID query parameter is required for deletion." },
        { status: 400 },
      );
    }

    await db.prepare("DELETE FROM notes WHERE id = ?").bind(id).run();
    return Response.json({
      success: true,
      message: `Note ${id} purged successfully.`,
    });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to delete note." },
      { status: 500 },
    );
  }
}
