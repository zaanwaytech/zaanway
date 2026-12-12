import mongoose from "mongoose";
import {
  sendWhatsAppText,
  sendWhatsAppButtons,
  sendWhatsAppList,
  sendWhatsAppImage,
  sendWhatsAppProductCarousel
} from "@/lib/whatsapp";
import { TurfSlot } from "@/models/TurfSlot";
import { Doctor } from "@/models/Doctor";
import { Business } from "@/models/Business";
import { ProductCategory } from "@/models/ProductCategory";
import { Product } from "@/models/Product";
import { Booking } from "@/models/Booking";
import { FlowVersion } from "@/models/FlowVersion";
import { DynamicCollection } from "@/models/DynamicCollection";
import { DynamicCollectionItem } from "@/models/DynamicCollectionItem";
import { ConversationSession } from "@/models/ConversationSession";
import { FlowExecutionLog } from "@/models/FlowExecutionLog";
import { IFlowStep, IFlowBranch, IFlowCondition, IFlowValidation } from "@/models/FlowDefinition";
import { executeFlowAction } from "@/lib/flow-actions";
import { ensureDefaultFlowForBusiness } from "@/lib/flow-migration";

export interface FlowExecutionInput {
  incomingText: string;
  buttonId?: string;
  senderPhone: string;
  contactName: string;
  business: any;
  conversation: any;
}

export interface FlowExecutionResult {
  handled: boolean;
  replyType: "text" | "buttons" | "list" | "booking" | "handoff" | "image";
  replyText?: string;
}

/**
 * Interpolate {{variable.path}} placeholders using session variables.
 */
const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function resolveCurrentWeekDate(dayInput: string): string {
  const s = (dayInput || "").trim().toLowerCase();
  const now = new Date();
  if (!s || s === "today") return now.toISOString().split("T")[0];
  if (s === "tomorrow") {
    const t = new Date(now.getTime() + 86400000);
    return t.toISOString().split("T")[0];
  }
  const targetIdx = WEEKDAYS.findIndex((d) => d.startsWith(s) || s.includes(d));
  if (targetIdx !== -1) {
    const diff = (targetIdx - now.getDay() + 7) % 7;
    const target = new Date(now.getTime() + diff * 86400000);
    return target.toISOString().split("T")[0];
  }
  return dayInput.trim();
}

export function interpolateVariables(template: string, variables: Record<string, any>): string {
  if (!template) return "";
  return template.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
    const trimmed = key.trim();
    const val = variables[trimmed];
    return val !== undefined && val !== null ? String(val) : "";
  });
}

/**
 * Validate customer input against step validation rules.
 */
export function parseNumericInput(val: string): number {
  const s = (val || "").trim();
  const fracMatch = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fracMatch) {
    const den = Number(fracMatch[2]);
    return den !== 0 ? Number(fracMatch[1]) / den : NaN;
  }
  const mixedMatch = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixedMatch) {
    const den = Number(mixedMatch[3]);
    return den !== 0 ? Number(mixedMatch[1]) + Number(mixedMatch[2]) / den : NaN;
  }
  return Number(s);
}

export function validateInput(input: string, validation?: IFlowValidation): { valid: boolean; error?: string } {
  if (!validation) return { valid: true };
  const val = (input || "").trim();

  if (validation.required && !val) {
    return { valid: false, error: validation.retryMessage || "This field is required. Please try again." };
  }
  if (!val) return { valid: true };

  if (validation.minLength && val.length < validation.minLength) {
    return { valid: false, error: validation.retryMessage || `Please enter at least ${validation.minLength} characters.` };
  }
  if (validation.maxLength && val.length > validation.maxLength) {
    return { valid: false, error: validation.retryMessage || `Please enter at most ${validation.maxLength} characters.` };
  }
  if (validation.type === "number" && isNaN(parseNumericInput(val))) {
    return { valid: false, error: validation.retryMessage || "Please enter a valid number." };
  }
  if (validation.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    return { valid: false, error: validation.retryMessage || "Please enter a valid email address." };
  }
  if (validation.type === "phone" && !/^\+?[0-9\s-]{7,15}$/.test(val)) {
    return { valid: false, error: validation.retryMessage || "Please enter a valid phone number." };
  }
  if (validation.pattern) {
    try {
      const regex = new RegExp(validation.pattern);
      if (!regex.test(val)) {
        return { valid: false, error: validation.retryMessage || "Invalid format. Please try again." };
      }
    } catch {
      // ignore invalid regex
    }
  }
  return { valid: true };
}

/**
 * Evaluate a single condition against session variables.
 */
function evaluateCondition(cond: IFlowCondition, variables: Record<string, any>): boolean {
  const actual = variables[cond.variable];
  const expected = cond.value;

  switch (cond.operator) {
    case "exists":
    case "is_not_empty":
      return actual !== undefined && actual !== null && String(actual).trim() !== "";
    case "is_empty":
      return actual === undefined || actual === null || String(actual).trim() === "";
    case "eq":
      return String(actual ?? "").toLowerCase() === String(expected ?? "").toLowerCase();
    case "neq":
      return String(actual ?? "").toLowerCase() !== String(expected ?? "").toLowerCase();
    case "contains":
      return String(actual ?? "").toLowerCase().includes(String(expected ?? "").toLowerCase());
    case "not_contains":
      return !String(actual ?? "").toLowerCase().includes(String(expected ?? "").toLowerCase());
    case "gt":
      return Number(actual) > Number(expected);
    case "lt":
      return Number(actual) < Number(expected);
    case "gte":
      return Number(actual) >= Number(expected);
    case "lte":
      return Number(actual) <= Number(expected);
    default:
      return false;
  }
}

/**
 * Evaluate branches in order and return the first matching nextStepId.
 */
export function evaluateBranches(branches: IFlowBranch[] | undefined, variables: Record<string, any>): string | undefined {
  if (!branches || branches.length === 0) return undefined;
  for (const branch of branches) {
    if (!branch.conditions || branch.conditions.length === 0) {
      return branch.nextStepId;
    }
    const results = branch.conditions.map((c) => evaluateCondition(c, variables));
    const matched = branch.logic === "OR" ? results.some(Boolean) : results.every(Boolean);
    if (matched) return branch.nextStepId;
  }
  return undefined;
}

/**
 * Resolve dynamic collection rows for a collection_list step.
 */
async function loadCollectionRows(
  step: IFlowStep,
  businessId: string,
  variables: Record<string, any>
): Promise<Array<{ id: string; title: string; description?: string; meta?: any }>> {
  const slug = step.collectionSlug || "";
  if (slug === "ecommerce_categories") {
    const cats = await ProductCategory.find({ businessId: new mongoose.Types.ObjectId(businessId), isActive: true }).lean();
    return cats.slice(0, 10).map((c: any) => ({
      id: `col_${c._id}`,
      title: String(c.name || "Category").slice(0, 24),
      description: String(c.description || "Browse items").slice(0, 72),
      meta: { item: c.name, categoryId: c._id.toString() }
    }));
  }

  if (slug === "ecommerce_products") {
    const query: any = { businessId: new mongoose.Types.ObjectId(businessId), isActive: true };
    const filterCat = variables["selection.categoryId"] || variables["selection.item"] || variables["selection.lastButton"];
    if (filterCat && mongoose.isValidObjectId(String(filterCat))) {
      query.categoryId = new mongoose.Types.ObjectId(String(filterCat));
    }
    const products = await Product.find(query).lean();
    return products.slice(0, 10).map((p: any) => ({
      id: `col_${p._id}`,
      title: String(p.name || "Product").slice(0, 24),
      description: `₹${p.price || 0}${p.description ? ` · ${p.description}` : ""}`.slice(0, 72),
      meta: { item: p.name, price: p.price || 0, productId: p._id.toString(), imageUrl: p.images?.[0]?.url || p.imageUrl || p.image }
    }));
  }

  if (slug === "turf_slots") {
    const query: any = { businessId: new mongoose.Types.ObjectId(businessId), isActive: true };
    const filterKey =
      step.collectionFilterVariable ||
      (variables["pitch"]
        ? "pitch"
        : variables["selection.pitch"]
        ? "selection.pitch"
        : variables["selection.lastButton"]
        ? "selection.lastButton"
        : "");
    if (filterKey && variables[filterKey]) {
      const field = step.collectionFilterField || "pitchName";
      query[field] = { $regex: new RegExp(String(variables[filterKey]), "i") };
    }
    const slots = await TurfSlot.find(query).lean();
    return slots.slice(0, 10).map((s: any) => ({
      id: `col_${s._id}`,
      title: `${s.pitchName} (${s.slotTime})`.slice(0, 24),
      description: `${s.label || "Slot"} · ₹${s.price}`.slice(0, 72),
      meta: { item: `${s.pitchName} (${s.slotTime})`, price: s.price, slotId: s._id.toString(), pitch: s.pitchName, slotTime: s.slotTime }
    }));
  }

  if (slug === "clinic_doctors") {
    const query: any = { businessId: new mongoose.Types.ObjectId(businessId), isActive: true };
    const dept = variables["selection.department"] || variables["selection.lastButton"];
    if (dept) {
      query.specialty = { $regex: new RegExp(String(dept), "i") };
    }
    const doctors = await Doctor.find(query).lean();
    const rawDayInput = String(variables["booking.date"] || variables["selection.day"] || "").trim().toLowerCase();
    const parsedWeekday = /^\d{4}-\d{2}-\d{2}$/.test(rawDayInput)
      ? WEEKDAYS[new Date(`${rawDayInput}T00:00:00`).getDay()]
      : rawDayInput;
    const filteredDocs = parsedWeekday
      ? doctors.filter((d: any) => {
          if (!Array.isArray(d.availableDays) || d.availableDays.length === 0) return true;
          return d.availableDays.some((day: string) => parsedWeekday.includes(day.toLowerCase()) || day.toLowerCase().includes(parsedWeekday));
        })
      : doctors;
    return filteredDocs.slice(0, 10).map((d: any) => ({
      id: `col_${d._id}`,
      title: String(d.name || "Doctor").slice(0, 24),
      description: `${d.specialty || "Specialist"} · ${d.timings || ""} · ₹${d.fee || 0}`.trim().slice(0, 72),
      meta: { item: d.name, price: d.fee, doctorId: d._id.toString() }
    }));
  }

  if (slug === "clinic_doctor_slots") {
    const docId = variables["selection.doctorId"];
    if (!docId || !mongoose.isValidObjectId(String(docId))) return [];
    const doc = await Doctor.findOne({ _id: docId, businessId: new mongoose.Types.ObjectId(businessId) }).lean() as any;
    if (!doc) return [];
    const dateStr = variables["booking.date"] || new Date().toISOString().split("T")[0];
    const booked = await Booking.find({
      businessId: new mongoose.Types.ObjectId(businessId),
      bookingDate: dateStr,
      status: "confirmed"
    }).select("timeSlot").lean();
    const bookedSet = new Set(booked.map((b: any) => String(b.timeSlot)));
    const rawSlots: string[] = Array.isArray(doc.timeSlots) ? doc.timeSlots : [];
    const available = rawSlots.filter((s) => !bookedSet.has(s));
    return available.slice(0, 10).map((s, idx) => ({
      id: `col_slot_${idx}_${s}`,
      title: s.slice(0, 24),
      description: `Available (${dateStr}) · ${doc.name}`.slice(0, 72),
      meta: { item: s, slotTime: s }
    }));
  }

  if (slug === "industry_items" || slug === "industry_item" || slug === "courses") {
    const biz = await Business.findById(businessId).select("automations.industryItems").lean() as any;
    const rawItems = biz?.automations?.industryItems || [];
    const filterVal = step.collectionFilterVariable ? String(variables[step.collectionFilterVariable] || "").toLowerCase().trim() : "";
    const items = filterVal
      ? rawItems.filter((it: any) =>
          `${it.title || ""} ${it.subtitle || ""} ${it.detail || ""}`.toLowerCase().includes(filterVal)
        )
      : rawItems;
    return items.slice(0, 10).map((it: any, idx: number) => ({
      id: `col_${it.id || idx}`,
      title: String(it.title || it.name || "Item").slice(0, 24),
      description: `${it.subtitle || it.detail || ""} ${it.price ? `· ₹${it.price}` : ""}`.trim().slice(0, 72),
      meta: { item: it.title || it.name, price: it.price }
    }));
  }

  const collection = await DynamicCollection.findOne({
    businessId: new mongoose.Types.ObjectId(businessId),
    slug,
    isActive: true
  }).lean() as any;

  if (!collection) return [];

  const items = await DynamicCollectionItem.find({
    businessId: new mongoose.Types.ObjectId(businessId),
    collectionId: collection._id,
    isActive: true
  })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  const filtered = items.filter((item: any) => {
    if (step.collectionFilterField && step.collectionFilterVariable && variables[step.collectionFilterVariable]) {
      const val = String(item.data?.[step.collectionFilterField] ?? "").toLowerCase();
      const target = String(variables[step.collectionFilterVariable]).toLowerCase();
      return val.includes(target);
    }
    return true;
  });

  const titleKey = step.collectionTitleField || "name";
  const descKey = step.collectionDescField || "description";

  return filtered.slice(0, 10).map((item: any) => ({
    id: `col_${item._id}`,
    title: String(item.data?.[titleKey] || "Option").slice(0, 24),
    description: item.data?.[descKey] ? String(item.data[descKey]).slice(0, 72) : undefined,
    meta: { item: item.data?.[titleKey], price: item.data?.price, itemId: item._id.toString(), data: item.data }
  }));
}

/**
 * Send a step's WhatsApp message respecting Meta API limits.
 */
async function dispatchStepMessage(
  step: IFlowStep,
  senderPhone: string,
  businessId: string,
  conversationId: string,
  variables: Record<string, any>
): Promise<{ replyType: FlowExecutionResult["replyType"]; replyText: string }> {
  const text = interpolateVariables(step.messageText, variables) || "Please select an option:";
  const ctx = { businessId, conversationId };

  if (step.messageType === "image" && step.mediaUrl) {
    const caption = interpolateVariables(step.mediaCaption || step.messageText, variables);
    await sendWhatsAppImage(senderPhone, step.mediaUrl, caption, ctx);
    return { replyType: "image", replyText: caption };
  }

  if (step.messageType === "buttons" && step.buttons && step.buttons.length > 0) {
    // Meta allows max 3 reply buttons; if > 3, convert to list automatically
    if (step.buttons.length <= 3) {
      await sendWhatsAppButtons(
        senderPhone,
        text,
        step.buttons.map((b) => ({ id: b.id, title: b.label.slice(0, 20) })),
        ctx
      );
      return { replyType: "buttons", replyText: text };
    } else {
      await sendWhatsAppList(
        senderPhone,
        text,
        step.listButtonText || "Select Option",
        [
          {
            title: step.listSectionTitle || "Options",
            rows: step.buttons.slice(0, 10).map((b) => ({
              id: b.id,
              title: b.label.slice(0, 24),
              description: b.description?.slice(0, 72)
            }))
          }
        ],
        ctx
      );
      return { replyType: "list", replyText: text };
    }
  }

  if (step.messageType === "list" && step.buttons && step.buttons.length > 0) {
    await sendWhatsAppList(
      senderPhone,
      text,
      step.listButtonText || "Choose Option",
      [
        {
          title: step.listSectionTitle || "Available Options",
          rows: step.buttons.slice(0, 10).map((b) => ({
            id: b.id,
            title: b.label.slice(0, 24),
            description: b.description?.slice(0, 72)
          }))
        }
      ],
      ctx
    );
    return { replyType: "list", replyText: text };
  }

  if (step.messageType === "collection_list") {
    const rows = await loadCollectionRows(step, businessId, variables);
    if (rows.length === 0) {
      const emptyMsg = step.fallbackMessage || "No options are currently available. Type 'hi' to restart.";
      await sendWhatsAppText(senderPhone, emptyMsg, ctx);
      return { replyType: "text", replyText: emptyMsg };
    }
    const imageCards = rows
      .filter((r) => r.meta?.imageUrl)
      .map((r) => {
        const rawImg = String(r.meta.imageUrl).trim();
        const fullImgUrl = rawImg.startsWith("/")
          ? `${(process.env.NEXT_PUBLIC_APP_URL || "https://www.fixvil.com").replace(/\/$/, "")}${rawImg}`
          : rawImg;
        return {
          id: r.id,
          title: r.title,
          description: r.description || "",
          imageUrl: fullImgUrl,
          buttonLabel: "Select"
        };
      });

    if (imageCards.length > 0) {
      await sendWhatsAppProductCarousel(senderPhone, text, imageCards, ctx);
      return { replyType: "list", replyText: text };
    }
    await sendWhatsAppList(
      senderPhone,
      text,
      step.listButtonText || "Select",
      [{ title: step.listSectionTitle || "Options", rows: rows.map(({ id, title, description }) => ({ id, title, description })) }],
      ctx
    );
    return { replyType: "list", replyText: text };
  }

  await sendWhatsAppText(senderPhone, text, ctx);
  return { replyType: "text", replyText: text };
}

/**
 * Universal, Database-Driven Multi-Tenant Flow Engine.
 */
export async function executeFlowEngine(
  input: FlowExecutionInput
): Promise<FlowExecutionResult> {
  const { incomingText, buttonId, senderPhone, contactName, business, conversation } = input;
  const normalized = (incomingText || "").toLowerCase().trim();
  const rawBtn = buttonId || "";
  const businessIdStr = business._id.toString();
  const convIdStr = conversation._id.toString();

  // 1. Check custom keyword rules first (backward compatibility)
  const customRules = business.automations?.rules || [];
  for (const rule of customRules) {
    if (rule.enabled && rule.trigger) {
      const triggers = rule.trigger.split(",").map((t: string) => t.trim().toLowerCase());
      if (triggers.some((t: string) => normalized === t || (t.length > 2 && normalized.includes(t)))) {
        await sendWhatsAppText(senderPhone, rule.replyText, {
          businessId: businessIdStr,
          conversationId: convIdStr
        });
        return { handled: true, replyType: "text", replyText: rule.replyText };
      }
    }
  }

  // 2. Load published flow (or auto-migrate existing business)
  const { flow, version } = await ensureDefaultFlowForBusiness(business);
  const steps: IFlowStep[] = version.steps || [];
  const settings = version.settings || {
    entryStepId: "step_greeting",
    triggerKeywords: ["hi", "hello", "hey", "start", "menu", "restart", "help"],
    fallbackMessage: "Thanks for your message! Type 'hi' to view options.",
    sessionTimeoutMinutes: 60
  };

  // 3. Load or create isolated ConversationSession
  const now = new Date();
  const timeoutMs = (settings.sessionTimeoutMinutes || 60) * 60 * 1000;
  let session = await ConversationSession.findOne({
    businessId: business._id,
    customerPhone: senderPhone
  });

  const isExpired = session && session.expiresAt < now;
  const isResetTrigger = (settings.triggerKeywords || ["hi", "hello", "start", "menu"]).some(
    (kw: string) => normalized === kw.toLowerCase().trim()
  );

  if (!session || isExpired || isResetTrigger) {
    const initialVars = {
      "customer.name": contactName || "Customer",
      "customer.phone": senderPhone
    };
    if (!session) {
      session = await ConversationSession.create({
        businessId: business._id,
        conversationId: conversation._id,
        customerPhone: senderPhone,
        flowVersionId: version._id,
        currentStepId: settings.entryStepId,
        variables: initialVars,
        awaitingInput: false,
        expiresAt: new Date(now.getTime() + timeoutMs),
        lastActivityAt: now
      });
    } else {
      session.flowVersionId = version._id;
      session.currentStepId = settings.entryStepId;
      session.variables = initialVars;
      session.awaitingInput = false;
      session.expiresAt = new Date(now.getTime() + timeoutMs);
      session.lastActivityAt = now;
      await session.save();
    }

    const entryStep = steps.find((s) => s.id === settings.entryStepId && s.enabled);
    if (entryStep) {
      const dispatched = await dispatchStepMessage(entryStep, senderPhone, businessIdStr, convIdStr, session.variables);
      await FlowExecutionLog.create({
        businessId: business._id,
        flowId: flow._id,
        flowVersionId: version._id,
        sessionId: session._id,
        customerPhone: senderPhone,
        stepId: entryStep.id,
        incomingInput: incomingText || rawBtn,
        status: "success"
      });
      return { handled: true, ...dispatched };
    }
  }

  // 4. Process current step response
  const currentStep = steps.find((s) => s.id === session!.currentStepId && s.enabled);
  if (!currentStep) {
    const fallback = settings.fallbackMessage;
    await sendWhatsAppText(senderPhone, fallback, { businessId: businessIdStr, conversationId: convIdStr });
    return { handled: true, replyType: "text", replyText: fallback };
  }

  const vars = { ...(session.variables || {}) };
  let nextStepId: string | undefined;

  // Handle button/list selection
  if (rawBtn) {
    if (rawBtn.startsWith("col_") && currentStep.messageType === "collection_list") {
      const selectedId = rawBtn.replace("col_", "");
      const rows = await loadCollectionRows(currentStep, businessIdStr, vars);
      const matchedRow = rows.find((r) => r.id === rawBtn);
      if (currentStep.collectVariable) {
        vars[currentStep.collectVariable] = selectedId;
      }
      if (matchedRow?.meta) {
        vars["selection.item"] = matchedRow.meta.item || matchedRow.title;
        vars["selection.price"] = matchedRow.meta.price;
        if (matchedRow.meta.slotId) vars["selection.slotId"] = matchedRow.meta.slotId;
        if (matchedRow.meta.doctorId) vars["selection.doctorId"] = matchedRow.meta.doctorId;
        if (matchedRow.meta.categoryId) vars["selection.categoryId"] = matchedRow.meta.categoryId;
        if (matchedRow.meta.pitch) vars["selection.pitch"] = matchedRow.meta.pitch;
        if (matchedRow.meta.slotTime) vars["selection.slotTime"] = matchedRow.meta.slotTime;
      }
      nextStepId = currentStep.defaultNextStepId;
    } else if (currentStep.buttons) {
      const matchedBtn = currentStep.buttons.find((b) => b.id === rawBtn);
      if (matchedBtn) {
        vars["selection.lastButton"] = matchedBtn.label;
        if (currentStep.collectVariable) {
          vars[currentStep.collectVariable] = matchedBtn.label;
        }
        nextStepId = matchedBtn.nextStepId || currentStep.defaultNextStepId;
      }
    }
  } else {
    // Text input: validate if step collects a variable
    if (currentStep.collectVariable) {
      const check = validateInput(incomingText, currentStep.validation);
      if (!check.valid) {
        await sendWhatsAppText(senderPhone, check.error!, {
          businessId: businessIdStr,
          conversationId: convIdStr
        });
        await FlowExecutionLog.create({
          businessId: business._id,
          flowId: flow._id,
          flowVersionId: version._id,
          sessionId: session._id,
          customerPhone: senderPhone,
          stepId: currentStep.id,
          incomingInput: incomingText,
          status: "validation_failed",
          error: check.error
        });
        return { handled: true, replyType: "text", replyText: check.error };
      }
      vars[currentStep.collectVariable] =
        currentStep.validation?.type === "number"
          ? parseNumericInput(incomingText)
          : currentStep.collectVariable === "booking.date"
          ? resolveCurrentWeekDate(incomingText)
          : incomingText.trim();
    }
    nextStepId = evaluateBranches(currentStep.branches, vars) || currentStep.defaultNextStepId;
  }

  // Fallback if no next step resolved
  if (!nextStepId) {
    const fallback = currentStep.fallbackMessage || settings.fallbackMessage;
    await sendWhatsAppText(senderPhone, fallback, { businessId: businessIdStr, conversationId: convIdStr });
    await FlowExecutionLog.create({
      businessId: business._id,
      flowId: flow._id,
      flowVersionId: version._id,
      sessionId: session._id,
      customerPhone: senderPhone,
      stepId: currentStep.id,
      incomingInput: incomingText || rawBtn,
      status: "fallback"
    });
    return { handled: true, replyType: "text", replyText: fallback };
  }

  // 5. Transition to next step & execute actions (with loop guard)
  const nextStep = steps.find((s) => s.id === nextStepId && s.enabled);
  if (!nextStep) {
    const fallback = settings.fallbackMessage;
    await sendWhatsAppText(senderPhone, fallback, { businessId: businessIdStr, conversationId: convIdStr });
    return { handled: true, replyType: "text", replyText: fallback };
  }

  let updatedVars = vars;
  let handoff = false;
  if (nextStep.actions && nextStep.actions.length > 0) {
    for (const action of nextStep.actions) {
      try {
        const res = await executeFlowAction(action, {
          businessId: businessIdStr,
          business,
          customerPhone: senderPhone,
          contactName,
          conversationId: convIdStr,
          variables: updatedVars
        });
        if (res.updatedVariables) updatedVars = res.updatedVariables;
        if (res.handoff) handoff = true;
      } catch (err) {
        console.error(`Action ${action.type} failed:`, err);
      }
    }
  }

  session.currentStepId = nextStep.id;
  session.variables = updatedVars;
  session.expiresAt = new Date(now.getTime() + timeoutMs);
  session.lastActivityAt = now;
  await session.save();

  const dispatched = await dispatchStepMessage(nextStep, senderPhone, businessIdStr, convIdStr, updatedVars);

  await FlowExecutionLog.create({
    businessId: business._id,
    flowId: flow._id,
    flowVersionId: version._id,
    sessionId: session._id,
    customerPhone: senderPhone,
    stepId: nextStep.id,
    incomingInput: incomingText || rawBtn,
    actionExecuted: nextStep.actions?.map((a) => a.type).join(","),
    nextStepId: nextStep.id,
    status: "success"
  });

  return {
    handled: true,
    replyType: handoff ? "handoff" : dispatched.replyType,
    replyText: dispatched.replyText
  };
}
