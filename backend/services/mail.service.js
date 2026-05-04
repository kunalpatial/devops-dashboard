const nodemailer = require("nodemailer");

let cachedTransport;

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_FROM?.trim());
}

function getTransport() {
  if (!smtpConfigured()) return null;
  if (cachedTransport) return cachedTransport;

  const host = process.env.SMTP_HOST.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    process.env.SMTP_SECURE === "true" || String(port) === "465";
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  cachedTransport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });

  return cachedTransport;
}

/**
 * @returns {Promise<boolean>} true if send attempted and mail layer accepted
 */
async function sendMail({ to, subject, text, html }) {
  const transport = getTransport();
  const from = process.env.SMTP_FROM?.trim();
  if (!transport || !from) {
    console.warn("[mail] SMTP_HOST / SMTP_FROM missing — email not sent");
    return false;
  }

  await transport.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
  return true;
}

async function sendPasswordResetEmail({ to, resetUrl }) {
  const subject = "Reset your PulseDev password";
  const text = [
    "We received a request to reset your PulseDev password.",
    "",
    `Open this link within 1 hour: ${resetUrl}`,
    "",
    "If you did not request this, you can ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,Segoe UI,sans-serif;line-height:1.5;color:#e2e8f0;background:#0f172a;padding:24px;border-radius:12px;max-width:520px;">
      <h1 style="margin:0 0 12px;font-size:18px;color:#f8fafc;">Reset your password</h1>
      <p style="margin:0 0 16px;color:#94a3b8;">We received a request to reset your PulseDev password. This link expires in one hour.</p>
      <p style="margin:0 0 20px;">
        <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(90deg,#38bdf8,#818cf8);color:#020617;font-weight:600;padding:10px 18px;border-radius:8px;text-decoration:none;">
          Reset password
        </a>
      </p>
      <p style="margin:0;font-size:12px;color:#64748b;">If the button does not work, paste this URL into your browser:<br/><span style="word-break:break-all;color:#94a3b8;">${resetUrl}</span></p>
    </div>
  `;

  try {
    await sendMail({ to, subject, text, html });
    return true;
  } catch (err) {
    console.error("[mail] send failed:", err.message);
    return false;
  }
}

module.exports = {
  smtpConfigured,
  sendMail,
  sendPasswordResetEmail,
};
