import "server-only";

// Sends email through Resend's REST API (https://resend.com/docs/api-reference/emails/send-email)
// with fetch, so no SDK is needed. Server-only: the API key never reaches the
// browser.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY        secret API key from resend.com (never NEXT_PUBLIC_)
//   EVERMORY_FROM_EMAIL   sender on a domain verified in Resend, e.g. orders@evermory.my
//   EVERMORY_ORDER_EMAIL  where booking requests go, e.g. evermory.my@gmail.com

export interface EmailConfig {
  apiKey: string;
  from: string;
  orderTo: string;
}

/** The email settings, or null with the names of whatever is missing. */
export function emailConfig(): { config: EmailConfig; missing: [] } | { config: null; missing: string[] } {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const fromAddress = process.env.EVERMORY_FROM_EMAIL?.trim() ?? "";
  const orderTo = process.env.EVERMORY_ORDER_EMAIL?.trim() ?? "";
  const missing = [!apiKey && "RESEND_API_KEY", !fromAddress && "EVERMORY_FROM_EMAIL", !orderTo && "EVERMORY_ORDER_EMAIL"].filter(Boolean) as string[];
  if (missing.length) return { config: null, missing };
  // "Evermory <orders@evermory.my>" unless a display name is already set.
  const from = fromAddress.includes("<") ? fromAddress : `Evermory <${fromAddress}>`;
  return { config: { apiKey, from, orderTo }, missing: [] };
}

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  attachments?: { filename: string; content: string }[]; // base64 content
  idempotencyKey: string;
}

export type SendResult = { ok: true; id: string } | { ok: false; status: number; code: string; message: string };

/**
 * Local testing only: RESEND_API_URL can point at a mock server in
 * development. Production always talks to Resend.
 */
function apiUrl() {
  const override = process.env.NODE_ENV !== "production" ? process.env.RESEND_API_URL : undefined;
  return override || "https://api.resend.com/emails";
}

export async function sendEmail(config: EmailConfig, email: OutgoingEmail): Promise<SendResult> {
  let res: Response;
  try {
    res = await fetch(apiUrl(), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": email.idempotencyKey,
      },
      body: JSON.stringify({
        from: config.from,
        to: [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.attachments?.length ? { attachments: email.attachments } : {}),
      }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch (error) {
    return { ok: false, status: 0, code: error instanceof Error ? error.name : "network_error", message: "Could not reach the email service" };
  }

  const data = (await res.json().catch(() => null)) as { id?: string; name?: string; message?: string } | null;
  if (res.ok && data?.id) return { ok: true, id: data.id };
  return { ok: false, status: res.status, code: data?.name ?? "unknown_error", message: data?.message ?? res.statusText };
}
