import nodemailer from "nodemailer";

// Create a reusable SMTP transporter when credentials are configured
const createTransporter = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass },
  });
};

const sendEmail = async ({ to, subject, text }) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.log(
      `[Email Alert Skipped] SMTP_USER/SMTP_PASS not set. Would send to ${to}: "${subject}"`
    );
    return;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    console.log(`Email alert sent to ${to}: "${subject}"`);
  } catch (error) {
    // Log error but do not crash the background worker
    console.error("Failed to send email alert:", error.message);
  }
};

export const sendDownAlert = async ({ to, monitorName, url, reason, startedAt }) => {
  await sendEmail({
    to,
    subject: `[PulseWatch] DOWN: ${monitorName}`,
    text: [
      `Your monitor "${monitorName}" is DOWN.`,
      `URL: ${url}`,
      `Reason: ${reason}`,
      `Started At: ${new Date(startedAt).toLocaleString()}`,
    ].join("\n"),
  });
};

export const sendRecoveryAlert = async ({ to, monitorName, url, resolvedAt }) => {
  await sendEmail({
    to,
    subject: `[PulseWatch] RECOVERED: ${monitorName}`,
    text: [
      `Good news! Your monitor "${monitorName}" is back UP.`,
      `URL: ${url}`,
      `Resolved At: ${new Date(resolvedAt).toLocaleString()}`,
    ].join("\n"),
  });
};
