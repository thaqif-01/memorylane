import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

// Sends the booking emails. Server-only: no password or key ever reaches the
// browser. Two ways to send, chosen by which variables are set:
//
// 1. Gmail (used whenever GMAIL_USER or GMAIL_APP_PASSWORD is set)
//    Sends through Gmail's SMTP server as your Gmail address.
//      GMAIL_USER            the Gmail address, e.g. evermory.my@gmail.com
//      GMAIL_APP_PASSWORD    a Google App Password (Google Account → Security →
//                            2-Step Verification → App passwords). Not your
//                            normal Gmail password. SECRET.
//      EVERMORY_ORDER_EMAIL  optional: where booking requests go (default: GMAIL_USER)
//    Gmail allows about 500 emails a day per account.
//
// 2. Resend (https://resend.com/docs/api-reference/emails/send-email)
//      RESEND_API_KEY        secret API key from resend.com
//      EVERMORY_FROM_EMAIL   sender on a domain verified in Resend
//      EVERMORY_ORDER_EMAIL  where booking requests go
//
// None of these may ever be prefixed with NEXT_PUBLIC_.

export type EmailConfig =
  | { provider: "gmail"; user: string; appPassword: string; from: string; orderTo: string }
  | { provider: "resend"; apiKey: string; from: string; orderTo: string };

/** "Evermory <orders@example.com>" unless a display name is already set. */
const withName = (address: string) => (address.includes("<") ? address : `Evermory <${address}>`);

/** The email settings, or null with the names of whatever is missing. */
export function emailConfig(): { config: EmailConfig; missing: [] } | { config: null; missing: string[] } {
  const env = (name: string) => process.env[name]?.trim() ?? "";
  const orderTo = env("EVERMORY_ORDER_EMAIL");

  const user = env("GMAIL_USER");
  // Google shows App Passwords in groups of four ("abcd efgh ijkl mnop").
  const appPassword = env("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  if (user || appPassword) {
    const missing = [!user && "GMAIL_USER", !appPassword && "GMAIL_APP_PASSWORD"].filter(Boolean) as string[];
    if (missing.length) return { config: null, missing };
    // Gmail only sends as the signed-in address, so that is always the sender.
    return { config: { provider: "gmail", user, appPassword, from: withName(user), orderTo: orderTo || user }, missing: [] };
  }

  const apiKey = env("RESEND_API_KEY");
  const fromAddress = env("EVERMORY_FROM_EMAIL");
  const missing = [!apiKey && "RESEND_API_KEY", !fromAddress && "EVERMORY_FROM_EMAIL", !orderTo && "EVERMORY_ORDER_EMAIL"].filter(Boolean) as string[];
  if (missing.length) return { config: null, missing };
  return { config: { provider: "resend", apiKey, from: withName(fromAddress), orderTo }, missing: [] };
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

export function sendEmail(config: EmailConfig, email: OutgoingEmail): Promise<SendResult> {
  return config.provider === "gmail" ? sendWithGmail(config, email) : sendWithResend(config, email);
}

// --- Gmail (SMTP) -------------------------------------------------------------

let transport: { key: string; transporter: Transporter } | null = null;

/**
 * One SMTP connection setup per server instance. Local testing only:
 * GMAIL_SMTP_HOST and GMAIL_SMTP_PORT can point at a mock server in
 * development (plain, no TLS). Production always talks to Gmail over TLS.
 */
function gmailTransport(config: Extract<EmailConfig, { provider: "gmail" }>): Transporter {
  const key = `${config.user}:${config.appPassword}`;
  if (transport?.key === key) return transport.transporter;
  const mockHost = process.env.NODE_ENV !== "production" ? process.env.GMAIL_SMTP_HOST : undefined;
  const transporter = nodemailer.createTransport({
    ...(mockHost
      ? { host: mockHost, port: Number(process.env.GMAIL_SMTP_PORT) || 2525, secure: false, ignoreTLS: true }
      : { host: "smtp.gmail.com", port: 465, secure: true }),
    auth: { user: config.user, pass: config.appPassword },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 30_000,
  });
  transport = { key, transporter };
  return transporter;
}

async function sendWithGmail(config: Extract<EmailConfig, { provider: "gmail" }>, email: OutgoingEmail): Promise<SendResult> {
  try {
    const info = await gmailTransport(config).sendMail({
      from: config.from,
      to: email.to,
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      attachments: email.attachments?.map((a) => ({ filename: a.filename, content: a.content, encoding: "base64" })),
    });
    if (info.rejected?.length) return { ok: false, status: 550, code: "rejected", message: "Gmail rejected the recipient" };
    return { ok: true, id: info.messageId };
  } catch (error) {
    // Only Gmail's status and error code: never the message or its recipients.
    const e = error as { code?: string; responseCode?: number; response?: string };
    const message =
      e.code === "EAUTH"
        ? "Gmail refused the sign-in: check GMAIL_USER and GMAIL_APP_PASSWORD"
        : (e.response?.replace(/\S+@\S+/g, "<address>") ?? "Could not reach Gmail");
    return { ok: false, status: e.responseCode ?? 0, code: e.code ?? "smtp_error", message };
  }
}

// --- Resend (REST API) --------------------------------------------------------

/**
 * Local testing only: RESEND_API_URL can point at a mock server in
 * development. Production always talks to Resend.
 */
function apiUrl() {
  const override = process.env.NODE_ENV !== "production" ? process.env.RESEND_API_URL : undefined;
  return override || "https://api.resend.com/emails";
}

async function sendWithResend(config: Extract<EmailConfig, { provider: "resend" }>, email: OutgoingEmail): Promise<SendResult> {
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
