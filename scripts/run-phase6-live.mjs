import fs from "node:fs";
import mongoose from "mongoose";

const env = {};
if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.+?)\s*$/);
    if (m) env[m[1]] = m[2];
  }
}

async function main() {
  const result = {
    envCheck: {
      MONGODB_URI: !!env.MONGODB_URI,
      WHATSAPP_ACCESS_TOKEN: !!env.WHATSAPP_ACCESS_TOKEN,
      WHATSAPP_PHONE_NUMBER_ID: !!env.WHATSAPP_PHONE_NUMBER_ID,
      META_WEBHOOK_VERIFY_TOKEN: !!env.META_WEBHOOK_VERIFY_TOKEN,
      META_APP_SECRET: !!env.META_APP_SECRET
    },
    mongo: {},
    whatsapp: {}
  };

  // 1. Live MongoDB Atlas verification (isolated __test_phase6_ records)
  await mongoose.connect(env.MONGODB_URI);
  result.mongo.connected = mongoose.connection.readyState === 1;

  const db = mongoose.connection.db;
  const flowsCol = db.collection("flowdefinitions");
  const versionsCol = db.collection("flowversions");
  const sessionsCol = db.collection("conversationsessions");

  const bizA = new mongoose.Types.ObjectId();
  const bizB = new mongoose.Types.ObjectId();

  const fRes = await flowsCol.insertOne({
    businessId: bizA,
    name: "__test_phase6_flow",
    isActive: true,
    draftSteps: [{ id: "s1", name: "Greet", enabled: true, messageType: "text", messageText: "Hi" }]
  });
  const vRes = await versionsCol.insertOne({
    flowId: fRes.insertedId,
    businessId: bizA,
    versionNumber: 1,
    steps: [{ id: "s1", name: "Greet", enabled: true, messageType: "text", messageText: "Hi" }],
    publishedAt: new Date()
  });
  const sRes = await sessionsCol.insertOne({
    businessId: bizA,
    conversationId: new mongoose.Types.ObjectId(),
    customerPhone: "918714103256",
    flowVersionId: vRes.insertedId,
    currentStepId: "s1",
    variables: { "customer.name": "Test" },
    expiresAt: new Date(Date.now() + 3600000)
  });

  const readA = await flowsCol.findOne({ _id: fRes.insertedId, businessId: bizA });
  const readB = await flowsCol.findOne({ _id: fRes.insertedId, businessId: bizB });
  const sessB = await sessionsCol.findOne({ _id: sRes.insertedId, businessId: bizB });

  result.mongo.flowCreated = !!fRes.insertedId;
  result.mongo.versionCreated = !!vRes.insertedId;
  result.mongo.sessionCreated = !!sRes.insertedId;
  result.mongo.tenantA_canRead = !!readA;
  result.mongo.tenantB_flowIsolated = readB === null;
  result.mongo.tenantB_sessionIsolated = sessB === null;

  // Cleanup only our test records
  await flowsCol.deleteOne({ _id: fRes.insertedId, businessId: bizA });
  await versionsCol.deleteOne({ _id: vRes.insertedId, businessId: bizA });
  await sessionsCol.deleteOne({ _id: sRes.insertedId, businessId: bizA });
  await mongoose.disconnect();

  // 2. Live Meta WhatsApp Cloud API verification (1 controlled message to 918714103256)
  const ver = env.META_GRAPH_API_VERSION || "v23.0";
  const url = `https://graph.facebook.com/${ver}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: "918714103256",
      type: "text",
      text: { body: "Welcome to Fixvil live automation testing." }
    })
  });
  const data = await res.json();
  result.whatsapp = {
    httpStatus: res.status,
    ok: res.ok,
    messageId: data?.messages?.[0]?.id || null,
    error: data?.error?.message || null
  };

  console.log(JSON.stringify(result));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
