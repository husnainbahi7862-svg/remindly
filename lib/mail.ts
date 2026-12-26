import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  pool: true,
  maxConnections: 2,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export async function sendMail(to: string | string[], subject: string, html: string) {
  await transporter.sendMail({
    from: `"Remindly" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
}
