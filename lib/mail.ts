import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  pool: true,
  maxConnections: 2,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export type MailAttachment = { filename: string; content: Buffer; contentType: string };

function toText(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h\d|div|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function sendMail(
  to: string | string[],
  subject: string,
  html: string,
  attachments?: MailAttachment[]
) {
  await transporter.sendMail({
    from: `"Remindly" <${process.env.EMAIL_USER}>`,
    replyTo: process.env.EMAIL_USER,
    to,
    subject,
    html,
    text: toText(html),
    attachments,
  });
}
