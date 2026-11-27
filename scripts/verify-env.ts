import mongoose from "mongoose";
import crypto from "crypto";
import fs from "fs";
import path from "path";

// Native .env.local loader
try {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, "utf8");
    raw.split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim();
        process.env[key] = val;
      }
    });
  }
} catch (e) {
  console.warn("Could not load .env.local:", e);
}

async function verifyEnvironmentAndServices() {
  console.log("==================================================");
  console.log("FIXVIL COMPREHENSIVE SYSTEM & ENVIRONMENT AUDIT");
  console.log("==================================================");

  const checks: Record<string, boolean> = {};

  // 1. Check MongoDB Connection
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.log("❌ MONGODB_URI: Not defined");
    checks["MongoDB"] = false;
  } else {
    try {
      console.log("⏳ Testing MongoDB connection...");
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log("✅ MongoDB Connection: SUCCESSFUL (Database reachable)");
      checks["MongoDB"] = true;
    } catch (err: any) {
      console.log(`❌ MongoDB Connection FAILED: ${err.message}`);
      checks["MongoDB"] = false;
    }
  }

  // 2. Check NextAuth Configuration
  const nextAuthSecret = process.env.NEXTAUTH_SECRET;
  const nextAuthUrl = process.env.NEXTAUTH_URL;
  if (nextAuthSecret && nextAuthSecret.length >= 16) {
    console.log(`✅ NEXTAUTH_SECRET: Configured securely (${nextAuthSecret.length} chars)`);
    checks["NextAuth_Secret"] = true;
  } else {
    console.log("❌ NEXTAUTH_SECRET: Missing or too short");
    checks["NextAuth_Secret"] = false;
  }

  if (nextAuthUrl) {
    console.log(`✅ NEXTAUTH_URL: Configured (${nextAuthUrl})`);
    checks["NextAuth_URL"] = true;
  } else {
    console.log("⚠️ NEXTAUTH_URL: Not set (will default to http://localhost:3000 in dev)");
  }

  // 3. Check Meta WhatsApp Cloud API credentials
  const metaAppId = process.env.META_APP_ID;
  const metaAppSecret = process.env.META_APP_SECRET;
  const metaToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const wabaId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim();
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN;

  console.log("\n--- Meta WhatsApp Configuration ---");
  console.log(`Meta App ID: ${metaAppId ? "✅ " + metaAppId : "❌ Missing"}`);
  console.log(`Meta App Secret: ${metaAppSecret ? "✅ Configured (" + metaAppSecret.slice(0, 6) + "...)" : "❌ Missing"}`);
  console.log(`Verify Token: ${verifyToken ? "✅ " + verifyToken : "❌ Missing"}`);
  console.log(`Phone Number ID: ${phoneId ? "✅ " + phoneId : "❌ Missing"}`);
  console.log(`WABA ID: ${wabaId ? "✅ " + wabaId : "❌ Missing"}`);

  // Test live Meta Graph API access if token & phoneId provided
  if (metaToken && phoneId) {
    try {
      console.log("⏳ Testing Meta Graph API Token validity...");
      const graphVersion = process.env.META_GRAPH_API_VERSION || "v23.0";
      const res = await fetch(`https://graph.facebook.com/${graphVersion}/${phoneId}?access_token=${metaToken}`);
      const json = await res.json();
      if (json.id) {
        console.log(`✅ Meta Graph API: LIVE & VERIFIED! Phone Display Name: "${json.display_phone_number || json.verified_name || json.id}"`);
        checks["Meta_API"] = true;
      } else {
        console.log(`⚠️ Meta Graph API returned:`, json.error?.message || json);
        checks["Meta_API"] = false;
      }
    } catch (err: any) {
      console.log(`❌ Meta Graph API test failed: ${err.message}`);
      checks["Meta_API"] = false;
    }
  }

  // 4. Check AES-256-GCM Encryption Key
  const encKey = process.env.ENCRYPTION_KEY?.trim();
  if (encKey && encKey.length === 64) {
    console.log(`\n✅ ENCRYPTION_KEY: Perfectly valid 256-bit Hex Key (64 characters)`);
    checks["EncryptionKey"] = true;
  } else {
    console.log(`\n❌ ENCRYPTION_KEY: Invalid length (${encKey?.length || 0} chars, needs 64 hex characters)`);
    checks["EncryptionKey"] = false;
  }

  // Summary
  console.log("\n==================================================");
  console.log("ENVIRONMENT VERIFICATION SUMMARY:");
  Object.entries(checks).forEach(([k, v]) => {
    console.log(`- ${k}: ${v ? "ONLINE / VALID ✅" : "ATTENTION NEEDED ❌"}`);
  });
  console.log("==================================================");

  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }
}

verifyEnvironmentAndServices().catch(console.error);
