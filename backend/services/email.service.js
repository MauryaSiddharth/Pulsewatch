import nodemailer from "nodemailer";

/**
 * Returns whether SMTP credentials are present in environment variables.
 */
export const getEmailConfigStatus = () => {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user || "";

  return {
    configured: Boolean(user && pass),
    host,
    port,
    from,
  };
};

// Create a reusable SMTP transporter when credentials are configured
const createTransporter = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  const port = Number(process.env.SMTP_PORT) || 587;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user, pass },
  });
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const buildEmailHtml = ({ badge, badgeColor, title, intro, rows }) => {
  const rowsHtml = rows
    .map(([label, val]) => {
      const safeLabel = escapeHtml(label);
      const safeVal = escapeHtml(val);
      const isUrl =
        typeof val === "string" &&
        (val.startsWith("http://") || val.startsWith("https://"));

      const renderedVal = isUrl
        ? `<a href="${safeVal}" target="_blank" rel="noopener noreferrer" style="color: #93c5fd; text-decoration: underline; word-break: break-all; overflow-wrap: anywhere;">${safeVal}</a>`
        : `<span style="word-break: break-word; overflow-wrap: anywhere;">${safeVal}</span>`;

      return `
        <tr>
          <td style="padding: 10px 12px; color: #94a3b8; font-size: 13px; border-bottom: 1px solid #1e293b; width: 110px; vertical-align: top;">${safeLabel}</td>
          <td style="padding: 10px 12px; color: #f8fafc; font-size: 13px; border-bottom: 1px solid #1e293b; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-word; overflow-wrap: anywhere;">${renderedVal}</td>
        </tr>`;
    })
    .join("");

  return `
    <div style="background: #0b0d12; padding: 24px 12px; font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #f8fafc;">
      <div style="max-width: 580px; margin: 0 auto; background: #131722; border: 1px solid #262c3d; border-radius: 10px; overflow: hidden;">
        <div style="padding: 18px 22px; border-bottom: 1px solid #262c3d;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="font-size: 15px; font-weight: 700; letter-spacing: 0.05em; color: #ffffff;">PULSEWATCH</td>
              <td style="text-align: right;">
                <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; background: ${badgeColor}; color: #ffffff;">
                  ${escapeHtml(badge)}
                </span>
              </td>
            </tr>
          </table>
        </div>
        <div style="padding: 22px;">
          <h2 style="margin: 0 0 8px; font-size: 18px; color: #ffffff;">${escapeHtml(
            title
          )}</h2>
          <p style="margin: 0 0 18px; color: #cbd5e1; font-size: 14px; line-height: 1.55;">
            ${escapeHtml(intro)}
          </p>
          <table style="width: 100%; table-layout: fixed; border-collapse: collapse; background: #0d1017; border: 1px solid #1e293b; border-radius: 8px;">
            ${rowsHtml}
          </table>
        </div>
        <div style="padding: 14px 22px; background: #0d1017; color: #64748b; font-size: 12px; border-top: 1px solid #1e293b;">
          Sent automatically by PulseWatch Uptime Monitoring.
        </div>
      </div>
    </div>
  `;
};

const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = createTransporter();

  if (!transporter) {
    const message = `SMTP_USER/SMTP_PASS not configured. Skipped email to ${to}: "${subject}"`;
    console.warn(`[Email Alert Skipped] ${message}`);
    return { sent: false, error: message };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
      html,
    });
    console.log(`Email alert sent to ${to}: "${subject}" (${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    // Log error but do not crash the background worker
    const rawMsg = error?.message || "Unknown SMTP error";
    const friendlyMsg = rawMsg.includes("525") || rawMsg.includes("Unauthorized IP")
      ? `${rawMsg} — Your SMTP provider (e.g. Brevo) is blocking this machine's IP address. Disable IP restriction or allow your IP in your SMTP dashboard.`
      : rawMsg;
    console.error("Failed to send email alert:", friendlyMsg);
    return { sent: false, error: friendlyMsg };
  }
};

export const sendWarningAlert = async ({
  to,
  monitorName,
  url,
  reason,
  checkedAt,
}) => {
  const timeStr = new Date(checkedAt).toLocaleString();
  return sendEmail({
    to,
    subject: `[PulseWatch] WARNING: ${monitorName} check failed`,
    text: [
      `Warning: Your monitor "${monitorName}" failed a health check (1st failure).`,
      `If the next check also fails, an incident will be opened.`,
      `URL: ${url}`,
      `Reason: ${reason}`,
      `Checked At: ${timeStr}`,
    ].join("\n"),
    html: buildEmailHtml({
      badge: "WARNING",
      badgeColor: "#d97706",
      title: `${monitorName} failed a health check`,
      intro:
        "This is an early warning after 1 failed check. An incident will open if the next consecutive check also fails.",
      rows: [
        ["Monitor", monitorName],
        ["URL", url],
        ["Reason", reason],
        ["Checked At", timeStr],
      ],
    }),
  });
};

export const sendDownAlert = async ({
  to,
  monitorName,
  url,
  reason,
  startedAt,
}) => {
  const timeStr = new Date(startedAt).toLocaleString();
  return sendEmail({
    to,
    subject: `[PulseWatch] DOWN: ${monitorName}`,
    text: [
      `Your monitor "${monitorName}" is DOWN (2 consecutive failures).`,
      `URL: ${url}`,
      `Reason: ${reason}`,
      `Started At: ${timeStr}`,
    ].join("\n"),
    html: buildEmailHtml({
      badge: "DOWN",
      badgeColor: "#dc2626",
      title: `${monitorName} is DOWN`,
      intro:
        "An incident has been opened after 2 consecutive failed health checks.",
      rows: [
        ["Monitor", monitorName],
        ["URL", url],
        ["Reason", reason],
        ["Started At", timeStr],
      ],
    }),
  });
};

export const sendRecoveryAlert = async ({
  to,
  monitorName,
  url,
  resolvedAt,
}) => {
  const timeStr = new Date(resolvedAt).toLocaleString();
  return sendEmail({
    to,
    subject: `[PulseWatch] RECOVERED: ${monitorName}`,
    text: [
      `Good news! Your monitor "${monitorName}" is back UP.`,
      `URL: ${url}`,
      `Resolved At: ${timeStr}`,
    ].join("\n"),
    html: buildEmailHtml({
      badge: "RECOVERED",
      badgeColor: "#059669",
      title: `${monitorName} is back UP`,
      intro:
        "Your monitored endpoint responded normally and the open incident has been resolved.",
      rows: [
        ["Monitor", monitorName],
        ["URL", url],
        ["Resolved At", timeStr],
      ],
    }),
  });
};

export const sendTestEmail = async ({ to, name }) => {
  const timeStr = new Date().toLocaleString();
  return sendEmail({
    to,
    subject: "[PulseWatch] Test Email Notification",
    text: [
      `Hi ${name || "there"},`,
      `Your PulseWatch email notifications are configured and working!`,
      `Recipient: ${to}`,
      `Sent At: ${timeStr}`,
    ].join("\n"),
    html: buildEmailHtml({
      badge: "TEST",
      badgeColor: "#4f46e5",
      title: "Email notifications are working",
      intro: `Hi ${
        name || "there"
      }, this is a test notification confirming your PulseWatch SMTP setup can deliver warning, down, and recovery alerts.`,
      rows: [
        ["Recipient", to],
        ["Sent At", timeStr],
      ],
    }),
  });
};
