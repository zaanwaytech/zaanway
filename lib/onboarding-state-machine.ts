export type OnboardingMachineState =
  | "IDLE"
  | "SIGNUP_OPEN"
  | "WAITING_FOR_AUTH_CODE"
  | "WAITING_FOR_META_RESULT"
  | "READY_TO_COMPLETE"
  | "BACKEND_COMPLETING"
  | "SUCCESS"
  | "CANCELLED"
  | "ERROR"
  | "RECOVERABLE_FAILURE";

export type OnboardingConnectionType =
  | "STANDARD_CLOUD_API"
  | "WHATSAPP_BUSINESS_APP_COEXISTENCE";

export interface OnboardingSessionContext {
  correlationId: string;
  state: OnboardingMachineState;
  connectionType: OnboardingConnectionType;
  finishEventReceived: boolean;
  authCodeReceived: boolean;
  cancelEventReceived: boolean;
  errorEventReceived: boolean;
  metaCode?: string;
  accessToken?: string;
  phoneNumberId?: string;
  wabaId?: string;
  phoneNumber?: string;
  errorMessage?: string;
}

export function createOnboardingSession(
  correlationId: string,
  connectionType: OnboardingConnectionType
): OnboardingSessionContext {
  return {
    correlationId,
    state: "SIGNUP_OPEN",
    connectionType,
    finishEventReceived: false,
    authCodeReceived: false,
    cancelEventReceived: false,
    errorEventReceived: false,
  };
}

export function isAllowedMetaOrigin(origin: string): boolean {
  if (!origin) return false;
  return origin.includes("facebook.com") || origin.includes("meta.com");
}

export function parseMetaMessageData(raw: unknown): Record<string, any> | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }
  return typeof raw === "object" ? (raw as Record<string, any>) : null;
}

export function applyMetaFinishEvent(
  ctx: OnboardingSessionContext,
  correlationId: string,
  payload: { phoneNumberId?: string; wabaId?: string; phoneNumber?: string }
): OnboardingSessionContext {
  if (ctx.correlationId !== correlationId) return ctx;
  if (ctx.state === "SUCCESS" || ctx.state === "CANCELLED" || ctx.state === "BACKEND_COMPLETING") {
    return ctx;
  }

  const next: OnboardingSessionContext = {
    ...ctx,
    finishEventReceived: true,
    phoneNumberId: payload.phoneNumberId || ctx.phoneNumberId,
    wabaId: payload.wabaId || ctx.wabaId,
    phoneNumber: payload.phoneNumber || ctx.phoneNumber,
  };

  next.state = next.authCodeReceived ? "READY_TO_COMPLETE" : "WAITING_FOR_AUTH_CODE";
  return next;
}

export function applyAuthCodeCallback(
  ctx: OnboardingSessionContext,
  correlationId: string,
  payload: { metaCode?: string; accessToken?: string }
): OnboardingSessionContext {
  if (ctx.correlationId !== correlationId) return ctx;
  if (ctx.state === "SUCCESS" || ctx.state === "CANCELLED" || ctx.state === "BACKEND_COMPLETING") {
    return ctx;
  }

  if (!payload.metaCode && !payload.accessToken) {
    return ctx;
  }

  const next: OnboardingSessionContext = {
    ...ctx,
    authCodeReceived: true,
    metaCode: payload.metaCode || ctx.metaCode,
    accessToken: payload.accessToken || ctx.accessToken,
  };

  next.state = next.finishEventReceived ? "READY_TO_COMPLETE" : "WAITING_FOR_META_RESULT";
  return next;
}

export function applyMetaCancelEvent(
  ctx: OnboardingSessionContext,
  correlationId: string
): OnboardingSessionContext {
  if (ctx.correlationId !== correlationId) return ctx;
  if (ctx.state === "SUCCESS" || ctx.state === "BACKEND_COMPLETING") return ctx;
  return {
    ...ctx,
    cancelEventReceived: true,
    state: "CANCELLED",
    errorMessage: "WhatsApp connection was cancelled.",
  };
}

export function applyMetaErrorEvent(
  ctx: OnboardingSessionContext,
  correlationId: string,
  errorMessage?: string
): OnboardingSessionContext {
  if (ctx.correlationId !== correlationId) return ctx;
  if (ctx.state === "SUCCESS" || ctx.state === "BACKEND_COMPLETING") return ctx;
  return {
    ...ctx,
    errorEventReceived: true,
    state: "ERROR",
    errorMessage:
      errorMessage || "Meta reported an error during WhatsApp onboarding. Please try again.",
  };
}

export function applyPopupGraceTimeout(
  ctx: OnboardingSessionContext,
  correlationId: string
): OnboardingSessionContext {
  if (ctx.correlationId !== correlationId) return ctx;
  if (
    ctx.state === "SUCCESS" ||
    ctx.state === "CANCELLED" ||
    ctx.state === "ERROR" ||
    ctx.state === "BACKEND_COMPLETING" ||
    ctx.state === "READY_TO_COMPLETE"
  ) {
    return ctx;
  }

  if (ctx.finishEventReceived && !ctx.authCodeReceived) {
    return {
      ...ctx,
      state: "RECOVERABLE_FAILURE",
      errorMessage:
        "Meta onboarding completed, but the authorization code was not received. Please click 'Connect WhatsApp with Meta' to retry.",
    };
  }

  return {
    ...ctx,
    state: "RECOVERABLE_FAILURE",
    errorMessage:
      "Meta signup window closed before completion could be confirmed. Please try again.",
  };
}
