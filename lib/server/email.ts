// Sends emails through Resend (resend.com). Used by the withdrawal function and
// the order confirmation.
//
// Environment variables (Vercel):
//   RESEND_API_KEY   required, from resend.com → API Keys
//   RESEND_FROM      optional, default "Adama Soaps <info@adamasoaps.com>"
//                    (adamasoaps.com must be verified in Resend → Domains)
//   RESEND_API_URL   optional, only for local testing

const RESEND_API_URL = process.env.RESEND_API_URL || "https://api.resend.com/emails";
const FROM = process.env.RESEND_FROM || "Adama Soaps <info@adamasoaps.com>";

export interface EmailAttachment {
  filename: string;
  content: Uint8Array;
}

export interface Email {
  to: string;
  subject: string;
  text: string;
  replyTo: string;
  attachments?: EmailAttachment[];
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function textToHtml(text: string) {
  return `<div style="font-family:Georgia,serif;font-size:15px;line-height:1.6;color:#29291F;white-space:pre-wrap">${escapeHtml(text)}</div>`;
}

export async function sendEmail({ to, subject, text, replyTo, attachments }: Email) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");
  const res = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: replyTo,
      subject,
      text,
      html: textToHtml(text),
      ...(attachments?.length
        ? {
            attachments: attachments.map((a) => ({
              filename: a.filename,
              content: Buffer.from(a.content).toString("base64"),
            })),
          }
        : {}),
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}
