import { siteConfig } from "@/data/config";

export const hasEmail = Boolean(process.env.RESEND_API_KEY);

/** Emails a contact message to the site owner through Resend. */
export async function sendMessageEmail({ name, email, message }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || siteConfig.email],
      reply_to: email,
      subject: `Portfolio message from ${name.replace(/\s+/g, " ")}`,
      text: `${message}\n\n${name}\n${email}`,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Resend responded with ${res.status}: ${await res.text()}`);
}
