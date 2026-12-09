import mongoose from "mongoose";
import { Booking } from "@/models/Booking";
import { TurfSlot } from "@/models/TurfSlot";
import { Order } from "@/models/Order";
import { Conversation } from "@/models/Conversation";
import { IFlowActionConfig } from "@/models/FlowDefinition";

export interface ActionContext {
  businessId: string;
  business: any;
  customerPhone: string;
  contactName: string;
  conversationId: string;
  variables: Record<string, any>;
}

export interface ActionResult {
  success: boolean;
  updatedVariables?: Record<string, any>;
  error?: string;
  handoff?: boolean;
}

function parseSlotDateTime(dateStr: string, slotTimeStr: string): { slotDate: Date; reminderDate: Date } {
  try {
    const startTimePart = slotTimeStr.split("-")[0].trim();
    const match = startTimePart.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const ampm = match[3]?.toUpperCase();
      if (ampm === "PM" && hours < 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;

      const [year, month, day] = dateStr.split("-").map(Number);
      const slotDate = new Date(year, month - 1, day, hours, minutes, 0);
      const reminderDate = new Date(slotDate.getTime() - 30 * 60 * 1000);
      return { slotDate, reminderDate };
    }
  } catch (e) {
    console.warn("Slot date parse error:", e);
  }
  const slotDate = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const reminderDate = new Date(slotDate.getTime() - 30 * 60 * 1000);
  return { slotDate, reminderDate };
}

export async function executeFlowAction(
  action: IFlowActionConfig,
  ctx: ActionContext
): Promise<ActionResult> {
  const { type, config = {} } = action;
  const vars = { ...ctx.variables };

  switch (type) {
    case "save_variable": {
      if (config.key && config.value !== undefined) {
        vars[config.key] = config.value;
      }
      return { success: true, updatedVariables: vars };
    }

    case "check_availability": {
      const dateStr = vars[config.dateVar || "booking.date"] || new Date().toISOString().split("T")[0];
      const timeSlot = vars[config.timeVar || "booking.time"] || vars["selection.slotTime"] || "";
      const pitchName = vars[config.pitchVar || "selection.pitch"] || "";

      const query: any = {
        businessId: new mongoose.Types.ObjectId(ctx.businessId),
        bookingDate: dateStr,
        status: "confirmed"
      };
      if (timeSlot) query.timeSlot = timeSlot;
      if (pitchName) query.pitchName = pitchName;

      const existing = await Booking.findOne(query).lean();
      vars["availability.isAvailable"] = !existing;
      return { success: true, updatedVariables: vars };
    }

    case "create_booking": {
      const dateStr = vars[config.dateVar || "booking.date"] || new Date().toISOString().split("T")[0];
      const slotId = vars["selection.slotId"];
      let pitchName = vars[config.pitchVar || "selection.pitch"] || "Standard";
      let timeSlot = vars[config.timeVar || "booking.time"] || vars["selection.slotTime"] || "10:00 AM";

      if (slotId && mongoose.isValidObjectId(slotId)) {
        const slot = await TurfSlot.findOne({ _id: slotId, businessId: ctx.businessId }).lean() as any;
        if (slot) {
          pitchName = slot.pitchName;
          timeSlot = slot.slotTime;
        }
      }

      // Prevent double booking
      const duplicate = await Booking.findOne({
        businessId: new mongoose.Types.ObjectId(ctx.businessId),
        bookingDate: dateStr,
        timeSlot,
        pitchName,
        status: "confirmed"
      }).lean();

      if (duplicate) {
        vars["booking.failed"] = true;
        vars["booking.error"] = "This slot is already booked for the selected date.";
        return {
          success: false,
          updatedVariables: vars,
          error: "Slot already booked"
        };
      }

      const { slotDate, reminderDate } = parseSlotDateTime(dateStr, timeSlot);
      const bookingRef = `BK-${Math.floor(1000 + Math.random() * 9000)}`;

      await Booking.create({
        businessId: new mongoose.Types.ObjectId(ctx.businessId),
        category: ctx.business?.category || "general",
        bookingRef,
        customerPhone: ctx.customerPhone,
        customerName: vars["customer.name"] || ctx.contactName || "Customer",
        pitchName,
        turfSlot: `${pitchName} - ${timeSlot}`,
        bookingDate: dateStr,
        timeSlot,
        slotStartDateTime: slotDate,
        reminderTime: reminderDate,
        status: "confirmed"
      });

      vars["booking.ref"] = bookingRef;
      vars["booking.date"] = dateStr;
      vars["booking.time"] = timeSlot;
      vars["booking.pitch"] = pitchName;
      vars["booking.failed"] = false;
      return { success: true, updatedVariables: vars };
    }

    case "cancel_booking": {
      const ref = vars["booking.ref"];
      if (ref) {
        await Booking.updateOne(
          { businessId: new mongoose.Types.ObjectId(ctx.businessId), bookingRef: ref },
          { $set: { status: "cancelled" } }
        );
      }
      vars["booking.status"] = "cancelled";
      return { success: true, updatedVariables: vars };
    }

    case "add_to_order": {
      const items = Array.isArray(vars["order.items"]) ? [...vars["order.items"]] : [];
      const itemName = vars["selection.item"] || config.itemName || "Item";
      const price = Number(vars["selection.price"] || config.price || 0);
      const qty = Number(vars["order.quantity"] || config.quantity || 1);
      items.push({ name: itemName, price, quantity: qty });
      vars["order.items"] = items;
      return { success: true, updatedVariables: vars };
    }

    case "calculate_total": {
      const items = Array.isArray(vars["order.items"]) ? vars["order.items"] : [];
      const total = items.reduce((sum: number, it: any) => sum + Number(it.price || 0) * Number(it.quantity || 1), 0);
      vars["order.total"] = total;
      return { success: true, updatedVariables: vars };
    }

    case "create_order": {
      const items = Array.isArray(vars["order.items"]) ? vars["order.items"] : [];
      const total = Number(vars["order.total"] || 0);
      const orderRef = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
      await Order.create({
        businessId: new mongoose.Types.ObjectId(ctx.businessId),
        orderNumber: orderRef,
        customerPhone: ctx.customerPhone,
        customerName: vars["customer.name"] || ctx.contactName || "Customer",
        items,
        totalAmount: total,
        status: "pending"
      });
      vars["order.ref"] = orderRef;
      return { success: true, updatedVariables: vars };
    }

    case "handoff_human": {
      await Conversation.updateOne(
        { _id: ctx.conversationId, businessId: ctx.businessId },
        { $set: { status: "waiting" } }
      );
      return { success: true, updatedVariables: vars, handoff: true };
    }

    case "send_notification":
    default:
      return { success: true, updatedVariables: vars };
  }
}
