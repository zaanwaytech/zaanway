import { IBusiness } from "@/models/Business";
import { IConversation } from "@/models/Conversation";
import { Product, IProduct, PricingType } from "@/models/Product";
import { ProductCategory } from "@/models/ProductCategory";
import { Order } from "@/models/Order";
import {
  sendWhatsAppText,
  sendWhatsAppButtons,
  sendWhatsAppList,
  sendWhatsAppProductCarousel
} from "@/lib/whatsapp";

export interface EcommerceFlowInput {
  incomingText: string;
  buttonId?: string;
  messageId?: string;
  senderPhone: string;
  contactName: string;
  business: IBusiness;
  conversation: IConversation;
}

export function getUnitLabel(pricingType: PricingType, customLabel?: string): string {
  switch (pricingType) {
    case "per_kg":
      return "KG";
    case "per_unit":
      return "unit";
    case "per_quantity":
      return "qty";
    case "custom":
      return customLabel?.trim() || "unit";
    case "fixed":
    default:
      return "item";
  }
}

export function formatPriceRate(price: number, pricingType: PricingType, customLabel?: string): string {
  const formatted = `₹${price.toLocaleString("en-IN")}`;
  switch (pricingType) {
    case "per_kg":
      return `${formatted}/kg`;
    case "per_unit":
      return `${formatted}/unit`;
    case "per_quantity":
      return `${formatted}/qty`;
    case "custom":
      return customLabel ? `${formatted}/${customLabel}` : formatted;
    case "fixed":
    default:
      return formatted;
  }
}

export function parseQuantityInput(raw: string): number | null {
  const cleaned = (raw || "").trim().toLowerCase();
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*(?:kg|kgs|kilogram|kilograms|g|gm|pcs|pc|piece|pieces|unit|units|qty|nos|no)?$/i);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (Number.isNaN(val) || val <= 0 || val > 10000) return null;
  return val;
}

export function calculateOrderTotal(unitPrice: number, quantity: number): number {
  return Math.round(unitPrice * quantity * 100) / 100;
}

function getDefaultQuantityPrompt(product: IProduct): string {
  if (product.quantityPrompt?.trim()) return product.quantityPrompt.trim();
  switch (product.pricingType) {
    case "per_kg":
      return `Great choice! *${product.name}* (${formatPriceRate(product.price, product.pricingType, product.customPricingLabel)})\n\nHow many KG would you like? (e.g. 1, 2kg, 1.5 kg)`;
    case "per_unit":
      return `Great choice! *${product.name}* (${formatPriceRate(product.price, product.pricingType, product.customPricingLabel)})\n\nHow many units would you like? (e.g. 1, 2, 5)`;
    case "per_quantity":
    case "custom":
      return `Great choice! *${product.name}* (${formatPriceRate(product.price, product.pricingType, product.customPricingLabel)})\n\nPlease enter the quantity you would like:`;
    case "fixed":
    default:
      return `Great choice! *${product.name}* (${formatPriceRate(product.price, product.pricingType)})\n\nHow many would you like to order? (e.g. 1, 2)`;
  }
}

async function generateUniqueOrderId(businessId: any): Promise<string> {
  const count = await Order.countDocuments({ businessId });
  return `#FV${10001 + count}`;
}

export async function executeEcommerceFlow(input: EcommerceFlowInput): Promise<{ handled: boolean; nextStep: string }> {
  const { incomingText, buttonId, messageId, senderPhone, contactName, business, conversation } = input;
  const normalized = (incomingText || "").toLowerCase().trim();
  const rawBtn = buttonId || "";
  const businessId = business._id;
  const creds = { businessId: businessId.toString(), conversationId: conversation._id.toString() };

  const session: Record<string, any> = conversation.sessionState || { step: "idle" };
  const currentStep = session.step || "idle";

  const isReset = ["hi", "hello", "hey", "start", "menu", "restart", "help"].includes(normalized);

  // 1. Greeting / Root
  if (isReset || currentStep === "idle") {
    const flowChat = business.automations?.flowChat;
    const rawWelcome = business.automations?.welcomeMessage || "";
    const isLegacyDefault = rawWelcome.includes("Type *'doctor'* for Clinic appointments");
    const welcome =
      flowChat?.greetingMessage?.trim() ||
      (!isLegacyDefault && rawWelcome.trim() ? rawWelcome.trim() : "") ||
      `Welcome to ${business.name}! 🛍️\n\nWhat would you like to do?`;

    await sendWhatsAppButtons(
      senderPhone,
      welcome,
      [
        { id: "ecom_browse_categories", title: "Browse Categories" },
        { id: "ecom_all_products", title: "View Products" }
      ],
      creds
    );

    conversation.sessionState = { step: "ecom_root" };
    await conversation.save();
    return { handled: true, nextStep: "ecom_root" };
  }

  // 2. Cancel or Back
  if (rawBtn === "ecom_cancel_order" || normalized === "cancel") {
    await sendWhatsAppText(
      senderPhone,
      "Your order has been cancelled. Type *'hi'* anytime to browse again!",
      creds
    );
    conversation.sessionState = { step: "idle" };
    await conversation.save();
    return { handled: true, nextStep: "idle" };
  }

  if (rawBtn === "ecom_back" || normalized === "back") {
    const categories = await ProductCategory.find({ businessId, isActive: true }).sort({ sortOrder: 1 }).lean();
    if (categories.length > 0) {
      await sendWhatsAppList(
        senderPhone,
        "Please choose a category:",
        "Categories",
        [
          {
            title: "Product Categories",
            rows: categories.slice(0, 10).map((c: any) => ({
              id: `ecom_cat_${c._id}`,
              title: c.name.slice(0, 24),
              description: (c.description || "View products").slice(0, 72)
            }))
          }
        ],
        creds
      );
      conversation.sessionState = { step: "ecom_select_category" };
      await conversation.save();
      return { handled: true, nextStep: "ecom_select_category" };
    }
  }

  // 3. Browse Categories
  if (rawBtn === "ecom_browse_categories" || normalized.includes("categor")) {
    const categories = await ProductCategory.find({ businessId, isActive: true }).sort({ sortOrder: 1 }).lean();
    if (categories.length === 0) {
      // Fallback to all active products if no categories created
      const products = await Product.find({ businessId, isActive: true, inStock: true }).sort({ sortOrder: 1 }).lean();
      if (products.length === 0) {
        await sendWhatsAppText(senderPhone, "No products are available at the moment. Please check back later!", creds);
        return { handled: true, nextStep: "ecom_root" };
      }
      await sendWhatsAppProductCarousel(
        senderPhone,
        `Here are our available products at *${business.name}*:`,
        products.slice(0, 10).map((p: any) => ({
          id: `ecom_prod_${p._id}`,
          title: p.name,
          description: `${formatPriceRate(p.price, p.pricingType, p.customPricingLabel)}${p.description ? ` - ${p.description}` : ""}`,
          imageUrl: p.images?.[0]?.url || "",
          buttonTitle: "Select"
        })),
        creds
      );
      conversation.sessionState = { step: "ecom_select_product" };
      await conversation.save();
      return { handled: true, nextStep: "ecom_select_product" };
    }

    await sendWhatsAppList(
      senderPhone,
      `Please select a category from *${business.name}*:`,
      "View Categories",
      [
        {
          title: "Categories",
          rows: categories.slice(0, 10).map((c: any) => ({
            id: `ecom_cat_${c._id}`,
            title: c.name.slice(0, 24),
            description: (c.description || "Browse items").slice(0, 72)
          }))
        }
      ],
      creds
    );
    conversation.sessionState = { step: "ecom_select_category" };
    await conversation.save();
    return { handled: true, nextStep: "ecom_select_category" };
  }

  // 4. View All Products or Category Selected
  if (rawBtn === "ecom_all_products" || rawBtn.startsWith("ecom_cat_")) {
    const filter: Record<string, any> = { businessId, isActive: true, inStock: true };
    let categoryName = "";
    if (rawBtn.startsWith("ecom_cat_")) {
      const catId = rawBtn.replace("ecom_cat_", "");
      filter.categoryId = catId;
      const catDoc = await ProductCategory.findOne({ _id: catId, businessId }).lean();
      categoryName = (catDoc as any)?.name || "";
    }

    const products = await Product.find(filter).sort({ sortOrder: 1 }).lean();
    if (products.length === 0) {
      await sendWhatsAppText(
        senderPhone,
        `No active products found${categoryName ? ` in *${categoryName}*` : ""}. Type *'hi'* to go back.`,
        creds
      );
      return { handled: true, nextStep: "ecom_select_category" };
    }

    await sendWhatsAppProductCarousel(
      senderPhone,
      categoryName ? `*${categoryName}* — Select a product:` : `Our Products at *${business.name}*:`,
      products.slice(0, 10).map((p: any) => ({
        id: `ecom_prod_${p._id}`,
        title: p.name,
        description: `${formatPriceRate(p.price, p.pricingType, p.customPricingLabel)}${p.description ? ` — ${p.description}` : ""}`,
        imageUrl: p.images?.[0]?.url || "",
        buttonTitle: "Order"
      })),
      creds
    );

    conversation.sessionState = { step: "ecom_select_product", categoryName };
    await conversation.save();
    return { handled: true, nextStep: "ecom_select_product" };
  }

  // 5. Product Selected
  if (rawBtn.startsWith("ecom_prod_")) {
    const prodId = rawBtn.replace("ecom_prod_", "");
    const product = (await Product.findOne({ _id: prodId, businessId, isActive: true, inStock: true }).lean()) as IProduct | null;

    if (!product) {
      await sendWhatsAppText(
        senderPhone,
        "Sorry, this product is currently unavailable. Type *'hi'* to browse other products.",
        creds
      );
      conversation.sessionState = { step: "idle" };
      await conversation.save();
      return { handled: true, nextStep: "idle" };
    }

    const options = product.options || [];
    if (options.length > 0) {
      const firstOpt = options[0];
      await sendWhatsAppList(
        senderPhone,
        `You selected *${product.name}* (${formatPriceRate(product.price, product.pricingType, product.customPricingLabel)}).\n\nPlease choose *${firstOpt.name}*:`,
        `Choose ${firstOpt.name}`,
        [
          {
            title: firstOpt.name.slice(0, 24),
            rows: firstOpt.values.slice(0, 10).map((val) => ({
              id: `ecom_opt_0_${val}`,
              title: val.slice(0, 24)
            }))
          }
        ],
        creds
      );

      conversation.sessionState = {
        step: "ecom_select_option",
        productId: product._id.toString(),
        categoryName: session.categoryName || "",
        optionIndex: 0,
        selectedOptions: {}
      };
      await conversation.save();
      return { handled: true, nextStep: "ecom_select_option" };
    }

    await sendWhatsAppText(senderPhone, getDefaultQuantityPrompt(product), creds);
    conversation.sessionState = {
      step: "ecom_enter_quantity",
      productId: product._id.toString(),
      categoryName: session.categoryName || "",
      selectedOptions: {}
    };
    await conversation.save();
    return { handled: true, nextStep: "ecom_enter_quantity" };
  }

  // 6. Product Option Selection
  if (currentStep === "ecom_select_option") {
    const product = (await Product.findOne({ _id: session.productId, businessId, isActive: true }).lean()) as IProduct | null;
    if (!product) {
      await sendWhatsAppText(senderPhone, "Product is no longer available. Type *'hi'* to restart.", creds);
      conversation.sessionState = { step: "idle" };
      await conversation.save();
      return { handled: true, nextStep: "idle" };
    }

    const options = product.options || [];
    const idx = Number(session.optionIndex || 0);
    const currentOpt = options[idx];
    const chosenVal = rawBtn.startsWith(`ecom_opt_${idx}_`)
      ? rawBtn.replace(`ecom_opt_${idx}_`, "")
      : incomingText.trim();

    const selectedOptions = { ...(session.selectedOptions || {}), [currentOpt.name]: chosenVal };
    const nextIdx = idx + 1;

    if (nextIdx < options.length) {
      const nextOpt = options[nextIdx];
      await sendWhatsAppList(
        senderPhone,
        `Please choose *${nextOpt.name}*:`,
        `Choose ${nextOpt.name}`,
        [
          {
            title: nextOpt.name.slice(0, 24),
            rows: nextOpt.values.slice(0, 10).map((val) => ({
              id: `ecom_opt_${nextIdx}_${val}`,
              title: val.slice(0, 24)
            }))
          }
        ],
        creds
      );
      conversation.sessionState = {
        ...session,
        step: "ecom_select_option",
        optionIndex: nextIdx,
        selectedOptions
      };
      await conversation.save();
      return { handled: true, nextStep: "ecom_select_option" };
    }

    await sendWhatsAppText(senderPhone, getDefaultQuantityPrompt(product), creds);
    conversation.sessionState = {
      ...session,
      step: "ecom_enter_quantity",
      selectedOptions
    };
    await conversation.save();
    return { handled: true, nextStep: "ecom_enter_quantity" };
  }

  // 7. Quantity Input & Dynamic Price Calculation
  if (currentStep === "ecom_enter_quantity") {
    const qty = parseQuantityInput(incomingText);
    if (qty === null) {
      await sendWhatsAppText(
        senderPhone,
        "Please enter a valid numeric quantity (for example: *2* or *2kg*). Type *'cancel'* to stop.",
        creds
      );
      return { handled: true, nextStep: "ecom_enter_quantity" };
    }

    const product = (await Product.findOne({ _id: session.productId, businessId, isActive: true }).lean()) as IProduct | null;
    if (!product) {
      await sendWhatsAppText(senderPhone, "Product is no longer available. Type *'hi'* to restart.", creds);
      conversation.sessionState = { step: "idle" };
      await conversation.save();
      return { handled: true, nextStep: "idle" };
    }

    const unitLabel = getUnitLabel(product.pricingType, product.customPricingLabel);
    const total = calculateOrderTotal(product.price, qty);
    const rateStr = formatPriceRate(product.price, product.pricingType, product.customPricingLabel);
    const optLines = Object.entries(session.selectedOptions || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");

    const summary =
      `*Your Order Summary:*\n\n` +
      `Product: ${product.name}\n` +
      (optLines ? `${optLines}\n` : "") +
      `Quantity: ${qty} ${unitLabel}\n` +
      `Rate: ${rateStr}\n` +
      `Total: ₹${total.toLocaleString("en-IN")}\n\n` +
      `Would you like to confirm your booking?`;

    await sendWhatsAppButtons(
      senderPhone,
      summary,
      [
        { id: "ecom_confirm_order", title: "Confirm Booking" },
        { id: "ecom_cancel_order", title: "Cancel" }
      ],
      creds
    );

    conversation.sessionState = {
      ...session,
      step: "ecom_confirm",
      quantity: qty,
      unitLabel,
      unitPrice: product.price,
      totalAmount: total,
      productName: product.name
    };
    await conversation.save();
    return { handled: true, nextStep: "ecom_confirm" };
  }

  // 8. Order Confirmation
  if (currentStep === "ecom_confirm" && (rawBtn === "ecom_confirm_order" || normalized === "confirm" || normalized === "yes")) {
    // Idempotency guard against duplicate webhook events
    if (messageId) {
      const existingOrder = await Order.findOne({ businessId, webhookMessageId: messageId }).lean();
      if (existingOrder) {
        return { handled: true, nextStep: "idle" };
      }
    }

    const orderId = await generateUniqueOrderId(businessId);
    const order = await Order.create({
      businessId,
      orderId,
      customerPhone: senderPhone,
      customerName: contactName || "Customer",
      productId: session.productId,
      productName: session.productName,
      categoryName: session.categoryName || "",
      quantity: session.quantity,
      unitLabel: session.unitLabel || "unit",
      unitPrice: session.unitPrice,
      totalAmount: session.totalAmount,
      selectedOptions: session.selectedOptions || {},
      status: "confirmed",
      webhookMessageId: messageId || undefined
    });

    const confirmMsg =
      `🎉 Your order has been successfully placed!\n\n` +
      `Order ID: ${order.orderId}\n` +
      `Product: ${order.productName}\n` +
      `Quantity: ${order.quantity} ${order.unitLabel}\n` +
      `Total: ₹${order.totalAmount.toLocaleString("en-IN")}\n\n` +
      `Thank you for ordering with us!`;

    await sendWhatsAppText(senderPhone, confirmMsg, creds);

    // Notify business owner if emergencyPhone or business phone is configured (and differs from sender)
    const ownerPhone = business.settings?.emergencyPhone || business.phone;
    if (ownerPhone && ownerPhone.replace(/\D/g, "") !== senderPhone.replace(/\D/g, "")) {
      await sendWhatsAppText(
        ownerPhone,
        `🔔 New Order ${order.orderId}!\nCustomer: ${order.customerName} (+${senderPhone})\nProduct: ${order.productName}\nQty: ${order.quantity} ${order.unitLabel}\nTotal: ₹${order.totalAmount.toLocaleString("en-IN")}`,
        { businessId: businessId.toString() }
      ).catch(() => null);
    }

    conversation.sessionState = { step: "idle" };
    await conversation.save();
    return { handled: true, nextStep: "idle" };
  }

  // Fallback
  await sendWhatsAppText(
    senderPhone,
    business.automations?.fallbackMessage || "Please select an option or type *'hi'* to start over.",
    creds
  );
  return { handled: true, nextStep: currentStep };
}
