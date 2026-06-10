import fs from "fs";
import path from "path";

const uploadDir = path.resolve(process.cwd(), "public/uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export const storage = {
  async get(key) {
    const safeKey = key.replace(/\.\./g, ""); // Prevent directory traversal
    const filePath = path.join(uploadDir, safeKey);
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const fileBuffer = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = ext === ".png" ? "image/png" : ext === ".svg" ? "image/svg+xml" : "image/jpeg";

    return {
      body: fileBuffer,
      httpEtag: `"${key}_etag"`,
      writeHttpMetadata(headers) {
        headers.set("content-type", contentType);
      }
    };
  },

  async put(key, body) {
    const safeKey = key.replace(/\.\./g, "");
    const filePath = path.join(uploadDir, safeKey);
    const parentDir = path.dirname(filePath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }

    const buffer = Buffer.from(body);
    fs.writeFileSync(filePath, buffer);
  }
};
