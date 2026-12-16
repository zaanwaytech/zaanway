import { Business } from "@/models/Business";
import { Contact } from "@/models/Contact";
import { Conversation } from "@/models/Conversation";
import { SafetyAuditLog } from "@/models/SafetyAuditLog";

export interface SafetyGateInput {
  businessId: string;
  recipientPhone: string;
  messageType: "text" | "buttons" | "list" | "image" | "carousel" | "template";
  messageCategory?: "service" | "transactional" | "reminder" | "order" | "marketing";
  automationSource?: string;
  idempotencyKey?: string;
  enforce24hWindow?: boolean;
}

export interface SafetyGateResult {
  allowed: boolean;
  reason?: string;
  code?:
    | "BUSINESS_NOT_FOUND"
    | "MISSING_CREDENTIALS"
    | "ACCOUNT_PAUSED_OR_RESTRICTED"
    | "INVALID_RECIPIENT"
    | "CONTACT_OPTED_OUT"
    | "OUTSIDE_24H_WINDOW"
    | "DUPLICATE_IDEMPOTENCY_KEY";
}

const OPT_OUT_KEYWORDS = ["stop", "unsubscribe", "opt out", "opt-out", "stop messages"];

export function isOptOutMessage(text: string): boolean {
  const normalized = (text || "").trim().toLowerCase();
  return OPT_OUT_KEYWORDS.includes(normalized);
}

const RESTRICTED_STATUSES = new Set(["RESTRICTED", "PAUSED", "DISCONNECTED"]);
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

async function recordDecision(
  input: SafetyGateInput,
  allowed: boolean,
  consentDecision: "allowed" | "blocked" | "not_applicable",
  windowDecision: "within_24h" | "template_required" | "template_ok" | "not_checked",
  reason = ""
) {
  try {
    await SafetyAuditLog.create({
      businessId: input.businessId,
      recipient: input.recipientPhone || "unknown",
      messageCategory: input.messageCategory || "service",
      automationSource: input.automationSource || "api",
      consentDecision,
      windowDecision,
      safetyGateDecision: allowed ? "allowed" : "blocked",
      reason,
      idempotencyKey: input.idempotencyKey || undefined
    });
    if (!allowed && input.businessId) {
      await Business.findByIdAndUpdate(input.businessId, {
        $inc: { blockedMessagesCount: 1 }
      });
    }
  } catch (err) {
    console.warn("SafetyAuditLog write warning:", err);
  }
}

export async function evaluateSafetyGate(input: SafetyGateInput): Promise<SafetyGateResult> {
  if (!input.businessId) {
    return { allowed: false, code: "BUSINESS_NOT_FOUND", reason: "Missing businessId." };
  }

  const business = await Business.findById(input.businessId).lean() as any;
  if (!business) {
    return { allowed: false, code: "BUSINESS_NOT_FOUND", reason: "Business not found." };
  }

  if (!business.phoneNumberId || (!business.accessToken && !business.encryptedAccessToken)) {
    const reason = "WhatsApp credentials are missing or disconnected for this business.";
    await recordDecision(input, false, "not_applicable", "not_checked", reason);
    return { allowed: false, code: "MISSING_CREDENTIALS", reason };
  }

  if (business.sendingPaused || RESTRICTED_STATUSES.has(business.accountHealthStatus)) {
    const reason =
      business.sendingPauseReason ||
      "Sending paused because the connected WhatsApp account reported a restriction.";
    await recordDecision(input, false, "not_applicable", "not_checked", reason);
    return { allowed: false, code: "ACCOUNT_PAUSED_OR_RESTRICTED", reason };
  }

  const digits = String(input.recipientPhone || "").replace(/\D/g, "");
  if (digits.length < 8) {
    const reason = "Invalid recipient WhatsApp phone number.";
    await recordDecision(input, false, "not_applicable", "not_checked", reason);
    return { allowed: false, code: "INVALID_RECIPIENT", reason };
  }

  if (input.idempotencyKey) {
    const dup = await SafetyAuditLog.findOne({
      businessId: input.businessId,
      idempotencyKey: input.idempotencyKey,
      safetyGateDecision: "allowed"
    }).lean();
    if (dup) {
      const reason = "Duplicate message blocked by idempotency key.";
      await recordDecision(input, false, "not_applicable", "not_checked", reason);
      return { allowed: false, code: "DUPLICATE_IDEMPOTENCY_KEY", reason };
    }
  }

  const contact = await Contact.findOne({
    businessId: input.businessId,
    phone: digits
  }).lean() as any;

  if (contact?.optedOut || contact?.consentStatus === "opted_out") {
    const reason = "Message blocked because this contact has opted out.";
    await recordDecision(input, false, "blocked", "not_checked", reason);
    return { allowed: false, code: "CONTACT_OPTED_OUT", reason };
  }

  let windowDecision: "within_24h" | "template_required" | "template_ok" | "not_checked" = "not_checked";
  if (input.messageType === "template") {
    windowDecision = "template_ok";
  } else if (input.enforce24hWindow !== false) {
    const conv = await Conversation.findOne({
      businessId: input.businessId,
      customerPhone: digits
    })
      .select("lastMessageTime")
      .lean() as any;

    const lastTime = conv?.lastMessageTime ? new Date(conv.lastMessageTime).getTime() : 0;
    if (!lastTime || Date.now() - lastTime > TWENTY_FOUR_HOURS_MS) {
      const reason = "An approved WhatsApp template is required outside the customer service window.";
      await recordDecision(input, false, "allowed", "template_required", reason);
      return { allowed: false, code: "OUTSIDE_24H_WINDOW", reason };
    }
    windowDecision = "within_24h";
  }

  await recordDecision(input, true, "allowed", windowDecision, "");
  return { allowed: true };
}
