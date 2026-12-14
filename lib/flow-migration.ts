import mongoose from "mongoose";
import { FlowDefinition, IFlowStep, IFlowSettings } from "@/models/FlowDefinition";
import { FlowVersion } from "@/models/FlowVersion";

export async function ensureDefaultFlowForBusiness(business: any) {
  const businessId = business._id;
  let flow = await FlowDefinition.findOne({ businessId, isActive: true });
  if (flow && flow.publishedVersionId) {
    const version = await FlowVersion.findById(flow.publishedVersionId);
    if (version) return { flow, version };
  }

  const cat = (business.category || "general").toLowerCase();
  const welcome =
    business.automations?.welcomeMessage ||
    `Welcome to ${business.name || "our business"}! How can we help you today?`;
  const fallback =
    business.automations?.fallbackMessage ||
    `Thanks for your message! Type 'hi' or 'menu' to view options.`;

  let steps: IFlowStep[] = [];
  const flowChatOpts = business.automations?.flowChat?.initialOptions;

  if (Array.isArray(flowChatOpts) && flowChatOpts.length > 0) {
    const buttons = flowChatOpts.slice(0, 3).map((opt: any, idx: number) => ({
      id: opt.id || `opt_${idx + 1}`,
      label: String(opt.label || opt.title || `Option ${idx + 1}`).slice(0, 20),
      nextStepId: `step_opt_${idx + 1}`
    }));

    steps.push({
      id: "step_greeting",
      name: "Greeting Menu",
      enabled: true,
      messageType: "buttons",
      messageText: welcome,
      buttons
    });

    flowChatOpts.slice(0, 3).forEach((opt: any, idx: number) => {
      steps.push({
        id: `step_opt_${idx + 1}`,
        name: String(opt.label || opt.title || `Option ${idx + 1}`),
        enabled: true,
        messageType: "text",
        messageText:
          opt.replyText ||
          opt.reply ||
          opt.message ||
          `You selected ${opt.label || opt.title || "this option"}.`
      });
    });
  } else if (cat.includes("turf") || cat.includes("sport")) {
    steps = [
      {
        id: "step_greeting",
        name: "Greeting Menu",
        enabled: true,
        messageType: "buttons",
        messageText: welcome,
        buttons: [
          { id: "btn_book", label: "Book a Match", nextStepId: "step_select_slot" },
          { id: "btn_pricing", label: "Pitch Pricing", nextStepId: "step_pricing" },
          { id: "btn_location", label: "Arena Location", nextStepId: "step_location" }
        ]
      },
      {
        id: "step_select_slot",
        name: "Select Available Slot",
        enabled: true,
        messageType: "collection_list",
        messageText: `Select your match slot at ${business.name || "our arena"}:`,
        listButtonText: "Choose Pitch Slot",
        listSectionTitle: "Available Arena Slots",
        collectionSlug: "turf_slots",
        collectVariable: "selection.slotId",
        defaultNextStepId: "step_confirm_booking"
      },
      {
        id: "step_confirm_booking",
        name: "Confirm or Cancel Booking",
        enabled: true,
        messageType: "buttons",
        messageText:
          `You selected *{{selection.item}}*.\nWould you like to confirm this booking?`,
        buttons: [
          { id: "btn_confirm", label: "Confirm Booking", nextStepId: "step_booking_success" },
          { id: "btn_cancel", label: "Cancel", nextStepId: "step_booking_cancelled" }
        ]
      },
      {
        id: "step_booking_success",
        name: "Booking Confirmed",
        enabled: true,
        messageType: "text",
        messageText:
          `⚽ *Turf Match Slot Confirmed!* 🎟️\n\n*Booking Ref:* #{{booking.ref}}\n*Pitch:* {{booking.pitch}}\n*Timing:* {{booking.time}}\n\nWe have reserved floodlights and ball. You will receive a reminder 30 minutes before your match!`,
        actions: [{ type: "create_booking", config: {} }]
      },
      {
        id: "step_booking_cancelled",
        name: "Booking Cancelled",
        enabled: true,
        messageType: "text",
        messageText: "Booking cancelled. Type 'hi' anytime to start again."
      },
      {
        id: "step_pricing",
        name: "Pitch Pricing",
        enabled: true,
        messageType: "text",
        messageText: `Contact ${business.name || "us"} or click 'Book a Match' to view live slot rates.`
      },
      {
        id: "step_location",
        name: "Arena Location",
        enabled: true,
        messageType: "text",
        messageText: `📍 *Visit Us:*\n${business.settings?.address || business.name || "Main Arena"}`
      }
    ];
  } else {
    steps = [
      {
        id: "step_greeting",
        name: "Greeting Menu",
        enabled: true,
        messageType: "buttons",
        messageText: welcome,
        buttons: [
          { id: "btn_services", label: "Our Services", nextStepId: "step_services" },
          { id: "btn_contact", label: "Contact Us", nextStepId: "step_contact" }
        ]
      },
      {
        id: "step_services",
        name: "Services Info",
        enabled: true,
        messageType: "text",
        messageText: `Thank you for your interest in ${business.name || "our services"}. Reply 'hi' to return to the main menu.`
      },
      {
        id: "step_contact",
        name: "Contact & Handoff",
        enabled: true,
        messageType: "text",
        messageText: `Thank you! Our team will reach out to you shortly.`,
        actions: [{ type: "handoff_human", config: {} }]
      }
    ];
  }

  const settings: IFlowSettings = {
    entryStepId: "step_greeting",
    triggerKeywords: ["hi", "hello", "hey", "start", "menu", "restart", "help"],
    fallbackMessage: fallback,
    sessionTimeoutMinutes: 60
  };

  if (!flow) {
    flow = await FlowDefinition.create({
      businessId: new mongoose.Types.ObjectId(businessId),
      name: `${business.name || "Business"} Main Flow`,
      isActive: true,
      draftSteps: steps,
      draftSettings: settings,
      publishedVersionNumber: 1
    });
  }

  const version = await FlowVersion.create({
    flowId: flow._id,
    businessId: new mongoose.Types.ObjectId(businessId),
    versionNumber: flow.publishedVersionNumber || 1,
    steps: flow.draftSteps.length ? flow.draftSteps : steps,
    settings: flow.draftSettings || settings,
    publishedBy: "system_migration",
    publishedAt: new Date()
  });

  flow.publishedVersionId = version._id;
  flow.publishedVersionNumber = version.versionNumber;
  await flow.save();

  return { flow, version };
}

/**
 * Re-syncs legacy business.automations changes (from /api/automations) into
 * FlowDefinition + a newly published FlowVersion so the webhook immediately
 * executes the updated flow instead of a stale FlowVersion.
 */
export async function syncAutomationsToPublishedFlow(business: any, publishedBy = "dashboard") {
  const businessId = new mongoose.Types.ObjectId(business._id);
  const existingFlow = await FlowDefinition.findOne({ businessId, isActive: true });
  const nextVersionNumber = (existingFlow?.publishedVersionNumber || 0) + 1;

  // Clear publishedVersionId temporarily so ensureDefaultFlowForBusiness rebuilds steps from business.automations
  if (existingFlow) {
    existingFlow.publishedVersionId = undefined;
    existingFlow.draftSteps = [];
    existingFlow.publishedVersionNumber = nextVersionNumber;
    await existingFlow.save();
  }

  const { flow, version } = await ensureDefaultFlowForBusiness(business);
  if (version.publishedBy !== publishedBy) {
    version.publishedBy = publishedBy;
    await version.save();
  }
  return { flow, version };
}
