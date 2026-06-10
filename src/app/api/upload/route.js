import { storage } from "@/lib/storage";

// GET: Proxy Reader for private R2 Objects
// Streaming files back to the browser dynamically without requiring public domain mappings!
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const key = url.searchParams.get("key");

    if (!key) {
      return Response.json(
        { error: "Object key parameter is required." },
        { status: 400 },
      );
    }

    const object = await storage.get(key);

    if (!object) {
      return Response.json(
        { error: `Asset key '${key}' not found in storage.` },
        { status: 404 },
      );
    }

    // Prepare headers
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("Cache-Control", "public, max-age=31536000, immutable");

    return new Response(object.body, { headers });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to load asset from R2." },
      { status: 500 },
    );
  }
}

// POST: Upload files to private R2 Bucket
export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return Response.json(
        { error: "No binary file payload detected." },
        { status: 400 },
      );
    }

    const filename = `brand/upload_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const fileBuffer = await file.arrayBuffer();

    // Stream write directly to Cloudflare R2 Bucket
    await storage.put(filename, fileBuffer, {
      httpMetadata: {
        contentType: file.type || "image/jpeg",
      },
    });

    // Generate dynamic readable URL using our own GET proxy route
    // This makes the R2 asset immediately readable everywhere!
    const objectUrl = `/api/upload?key=${filename}`;

    return Response.json({
      success: true,
      key: filename,
      url: objectUrl,
      sizeBytes: file.size,
    });
  } catch (error) {
    return Response.json(
      { error: error.message || "Failed to upload asset to R2." },
      { status: 500 },
    );
  }
}
