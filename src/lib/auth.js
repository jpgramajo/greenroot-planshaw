import { SignJWT, jwtVerify } from "jose";

async function getSecretKey() {
  // Cloudflare Workers with nodejs_compat_populate_process_env injects env vars into process.env.
  // In dev, wrangler reads from .dev.vars.
  const raw = process.env.JWT_SECRET;
  if (!raw) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return new TextEncoder().encode(raw);
}

export async function createToken(payload) {
  const secret = await getSecretKey();
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token) {
  try {
    const secret = await getSecretKey();
    const { payload } = await jwtVerify(token, secret, { clockTolerance: 60 });
    return payload;
  } catch {
    return null;
  }
}

async function migrateOldPassword(password) {
  return hashPassword(password);
}

/**
 * Hash a password using Web Crypto PBKDF2.
 * Returns {salt}:{hash} format ready for storage.
 */
export async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const usedSalt = salt || cryptoRandomString(32);
  const saltBytes = encoder.encode(usedSalt);
  const passwordBytes = encoder.encode(password);

  const key = await crypto.subtle.importKey(
    "raw",
    passwordBytes,
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );

  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: 100_000, hash: "SHA-256" },
    key,
    256,
  );

  const hashArray = Array.from(new Uint8Array(derived));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return { hash: hashHex, salt: usedSalt };
}

export async function verifyPassword(password, saltAndHash) {
  const parts = saltAndHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  const { hash: computed } = await hashPassword(password, salt);
  return computed === hash;
}

export async function verifyLegacyPassword(password, legacyHash) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "greendesk_salt_12345");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const computed = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return computed === legacyHash;
}

function cryptoRandomString(length) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const vals = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(vals, (v) => chars[v % chars.length]).join("");
}
