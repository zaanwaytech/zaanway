import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // Standard for GCM
const AUTH_TAG_LENGTH = 16;

/**
 * Derives a 32-byte Buffer key from the configured ENCRYPTION_KEY or a secure fallback.
 */
function getEncryptionKey(): Buffer {
  const hexKey = process.env.ENCRYPTION_KEY;
  if (hexKey && hexKey.length === 64) {
    return Buffer.from(hexKey, "hex");
  }

  // Fallback: derive 32 bytes using SHA-256 of NEXTAUTH_SECRET or a default passphrase
  const secret = process.env.NEXTAUTH_SECRET || "fixvil_production_encryption_default_key_2026";
  return crypto.createHash("sha256").update(secret).digest();
}

/**
 * Encrypts plaintext data using AES-256-GCM.
 * Output format: "iv:authTag:encryptedHex"
 */
export function encryptToken(plainText: string): string {
  if (!plainText) return "";
  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    let encrypted = cipher.update(plainText, "utf8", "hex");
    encrypted += cipher.final("hex");
    const authTag = cipher.getAuthTag().toString("hex");

    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
  } catch (error) {
    console.error("Token encryption failed:", error);
    return plainText;
  }
}

/**
 * Decrypts an AES-256-GCM encrypted token string.
 * Supports transparent fallback if the token was stored unencrypted.
 */
export function decryptToken(encryptedString: string): string {
  if (!encryptedString) return "";
  if (!encryptedString.includes(":")) {
    // If not formatted as "iv:authTag:encryptedHex", assume legacy plaintext
    return encryptedString;
  }

  try {
    const [ivHex, authTagHex, encryptedHex] = encryptedString.split(":");
    if (!ivHex || !authTagHex || !encryptedHex) {
      return encryptedString;
    }

    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    console.error("Token decryption failed, falling back:", error);
    return encryptedString;
  }
}
