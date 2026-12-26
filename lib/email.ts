import { followUps, platformOptions } from "./quiz/strategy-session";

const BREVO_API = "https://api.brevo.com/v3/smtp/email";
const FROM_LEADS = { name: "Beyond Marketing", email: "leads@ops.beyondopenrate.com.au" };
const FROM_HELLO = { name: "Beyond Marketing", email: "hello@again.beyondopenrate.com.au" };
const REPLY_TO = { name: "Tim Bowman", email: "hello@beyondmarketing.com.au" };
const NOTIFY_TO = "hello@beyondmarketing.com.au";
const SITE = "https://www.beyondmarketing.com.au";
const BOOKING_URL = "https://calendar.app.google/yxkWyUQ25sPHVnZX7";

// ── Brevo send helper ─────────────────────────────────────────────────────────

async function sendEmail({
  to,
  from,
  subject,
  htmlContent,
}: {
  to: string;
  from: { name: string; email: string };
  subject: string;
  htmlContent: string;
}): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY env var is missing");

  const res = await fetch(BREVO_API, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: from,
      to: [{ email: to }],
      replyTo: REPLY_TO,
      subject,
      htmlContent,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Brevo send failed (${res.status}): ${text}`);
  }
}

// ── Brevo automation trigger ──────────────────────────────────────────────────

export type NurtureInput = {
  email: string;
  firstName?: string | null;
  auditScore?: number;
  auditTopIssue?: string;
  auditCompletedDate: string; // "YYYY-MM-DD"
};

/**
 * 1. Upserts the Brevo contact with audit attributes so the automation
 *    templates can personalise using {{ contact.audit_score }} etc.
 * 2. Fires the `audit_completed` event to start the POST_AUDIT_NURTURE_V1
 *    automation workflow in Brevo.
 */
export async function triggerBrevoNurture(input: NurtureInput): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY env var is missing");

  const headers = {
    accept: "application/json",
    "api-key": apiKey,
    "content-type": "application/json",
  };

  // Step 1, upsert the contact with custom attributes
  const contactRes = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers,
    body: JSON.stringify({
      email: input.email,
      updateEnabled: true,
      attributes: {
        ...(input.firstName ? { FIRSTNAME: input.firstName } : {}),
        ...(input.auditScore !== undefined ? { audit_score: input.auditScore } : {}),
        ...(input.auditTopIssue ? { audit_top_issue: input.auditTopIssue } : {}),
        audit_completed_date: input.auditCompletedDate,
      },
    }),
  });

  if (!contactRes.ok) {
    const text = await contactRes.text().catch(() => "");
    throw new Error(`Brevo contact upsert failed (${contactRes.status}): ${text}`);
  }

  // Step 2, fire the automation trigger event
  const eventRes = await fetch("https://api.brevo.com/v3/events", {
    method: "POST",
    headers,
    body: JSON.stringify({
      event_name: "audit_completed",
      event_date: new Date().toISOString(),
      identifiers: { email_id: input.email },
      event_properties: {
        audit_score: input.auditScore,
        audit_top_issue: input.auditTopIssue,
        audit_completed_date: input.auditCompletedDate,
      },
    }),
  });

  if (!eventRes.ok) {
    const text = await eventRes.text().catch(() => "");
    throw new Error(`Brevo event trigger failed (${eventRes.status}): ${text}`);
  }
}

// ── Notification email to Tim ─────────────────────────────────────────────────

export type NotifyLeadInput = {
  id: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  website?: string | null;
  company?: string | null;
  company_size?: string | null;
  message?: string | null;
  source: string;
  payload?: Record<string, unknown>;
};

function row(label: string, value: string | null | undefined) {
  if (!value) return "";
  return `
    <tr>
      <td style="padding:8px 16px 8px 0;font-size:13px;font-weight:600;color:#666;white-space:nowrap;vertical-align:top;">${label}</td>
      <td style="padding:8px 0;font-size:14px;color:#111;vertical-align:top;">${value}</td>
    </tr>`;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const followUpLabels: Record<string, string> = {
  seoExperience: "SEO so far",
  postingFrequency: "Posts on social",
  adSpend: "Monthly ad spend",
  trafficSource: "Landing page traffic",
  platform: "Email platform",
};

function strategySection(payload: Record<string, unknown> | undefined): string {
  if (!payload || Object.keys(payload).length === 0) return "";

  const fmt = (n: unknown) => {
    const num = Number(n);
    if (isNaN(num)) return String(n ?? "—");
    if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `$${Math.round(num / 1_000)}k`;
    return `$${num}`;
  };

  // Leads from before the services question only have a platform
  const platform = platformOptions.find((o) => o.value === payload.platform)?.label ?? String(payload.platform ?? "—");
  const serviceFields: [string, string][] = Array.isArray(payload.services)
    ? [
        ["Wants help with", payload.services.join(", ")],
        ...followUps
          .filter((f) => payload[f.field])
          .map((f): [string, string] => [followUpLabels[f.field], f.field === "platform" ? platform : String(payload[f.field])]),
      ]
    : [["Platform", platform]];

  const fields: [string, string][] = [
    ...serviceFields,
    ["Budget", String(payload.budget ?? "—")],
    ["Current revenue", fmt(payload.currentRevenue)],
    ["Target revenue", fmt(payload.targetRevenue)],
    ["Timeline", String(payload.timeline ?? "—")],
  ];

  return `
    <div style="margin-top:24px;background:#f5f0ff;border:1px solid #d8b4fe;border-radius:8px;padding:20px;">
      <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#6A00CC;text-transform:uppercase;letter-spacing:0.5px;">Strategy Session Answers</p>
      <table cellpadding="0" cellspacing="0" style="width:100%;border-top:1px solid #e9d5ff;">
        ${fields.map(([label, val]) => `
        <tr>
          <td style="padding:8px 12px 8px 0;font-size:12px;color:#555;vertical-align:top;width:40%;border-bottom:1px solid #f3e8ff;">${label}</td>
          <td style="padding:8px 0;font-size:12px;font-weight:600;color:#111;vertical-align:top;border-bottom:1px solid #f3e8ff;">${escapeHtml(val)}</td>
        </tr>`).join("")}
      </table>
      ${payload.obstacle ? `
      <div style="margin-top:14px;background:#fff;border:1px solid #e9d5ff;border-radius:6px;padding:12px 14px;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#6A00CC;text-transform:uppercase;letter-spacing:0.5px;">#1 obstacle</p>
        <p style="margin:0;font-size:13px;color:#111;line-height:1.55;">${escapeHtml(String(payload.obstacle))}</p>
      </div>` : ""}
    </div>`;
}

function auditSection(payload: Record<string, unknown> | undefined): string {
  if (!payload || Object.keys(payload).length === 0) return "";

  const score = payload.score as number | undefined;
  const maxScore = payload.maxScore as number | undefined;
  const tier = payload.tier as string | undefined;
  const answers = payload.answers as Record<string, unknown> | undefined;

  let html = `
    <div style="margin-top:24px;background:#f5f0ff;border:1px solid #d8b4fe;border-radius:8px;padding:20px;">
      <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#6A00CC;text-transform:uppercase;letter-spacing:0.5px;">Email Audit Results</p>`;

  if (score !== undefined && maxScore !== undefined) {
    const pct = Math.round((score / maxScore) * 100);
    html += `<p style="margin:0 0 8px;font-size:22px;font-weight:700;color:#111;">${score}/${maxScore} <span style="font-size:15px;color:#666;">(${pct}%, ${tier ?? ""})</span></p>`;
  }

  if (answers && typeof answers === "object") {
    html += `<table cellpadding="0" cellspacing="0" style="margin-top:12px;width:100%;border-top:1px solid #e9d5ff;">`;
    for (const [q, a] of Object.entries(answers)) {
      html += `
        <tr>
          <td style="padding:8px 12px 8px 0;font-size:12px;color:#555;vertical-align:top;width:55%;border-bottom:1px solid #f3e8ff;">${q}</td>
          <td style="padding:8px 0;font-size:12px;font-weight:600;color:#111;vertical-align:top;border-bottom:1px solid #f3e8ff;">${String(a)}</td>
        </tr>`;
    }
    html += `</table>`;
  }

  html += `</div>`;
  return html;
}

export async function sendLeadNotification(lead: NotifyLeadInput): Promise<void> {
  const subject = `New lead: ${lead.name ?? lead.email}${lead.source === "tool:email-audit" ? " (completed audit)" : ""}`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 20px;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;">
          <tr>
            <td style="background:#6A00CC;padding:20px 32px;border-radius:8px 8px 0 0;">
              <p style="margin:0;font-size:13px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:1px;">Beyond Marketing, New Lead</p>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;padding:32px;border-radius:0 0 8px 8px;">
              <h1 style="margin:0 0 24px;font-size:22px;font-weight:700;color:#111;">${lead.name ?? lead.email}</h1>

              <table cellpadding="0" cellspacing="0" style="border-top:1px solid #eee;width:100%;">
                ${row("Email", `<a href="mailto:${lead.email}" style="color:#6A00CC;">${lead.email}</a>`)}
                ${row("Name", lead.name)}
                ${row("Phone", lead.phone)}
                ${row("Company", lead.company)}
                ${row("Company size", lead.company_size)}
                ${row("Website", lead.website ? `<a href="${lead.website}" style="color:#6A00CC;">${lead.website}</a>` : null)}
                ${row("Source", lead.source)}
                ${row("Lead ID", lead.id)}
              </table>

              ${lead.message ? `
              <div style="margin-top:20px;background:#f9f9f9;border-left:3px solid #6A00CC;padding:16px;border-radius:0 6px 6px 0;">
                <p style="margin:0 0 8px;font-size:12px;font-weight:600;color:#666;text-transform:uppercase;">Message</p>
                <p style="margin:0;font-size:14px;color:#111;line-height:1.6;">${lead.message.replace(/\n/g, "<br>")}</p>
              </div>` : ""}

              ${lead.source === "strategy-session" ? strategySection(lead.payload) : auditSection(lead.payload)}

              <div style="margin-top:24px;text-align:center;">
                <a href="mailto:${lead.email}" style="display:inline-block;background:#6A00CC;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:6px;">Reply to ${lead.name?.split(" ")[0] ?? "lead"} →</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await sendEmail({ to: NOTIFY_TO, from: FROM_LEADS, subject, htmlContent: html });
}

// ── Confirmation email to the lead ────────────────────────────────────────────

export type ConfirmLeadInput = {
  email: string;
  name?: string | null;
  source: string;
  auditCompleted?: boolean;
};

export async function sendLeadConfirmation(lead: ConfirmLeadInput): Promise<void> {
  const firstName = lead.name?.split(" ")[0] ?? null;
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  const auditCompleted = lead.auditCompleted ?? lead.source === "tool:email-audit";

  const subject = "We've received your enquiry, a few things to explore while you wait";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>We'll be in touch</title>
</head>
<body style="margin:0;padding:0;background:#f0f0f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f0f0f2;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:#ffffff;padding:28px 40px 24px;border-radius:12px 12px 0 0;border-bottom:1px solid #eeeeee;" align="center">
              <a href="${SITE}" style="text-decoration:none;display:inline-flex;align-items:center;gap:12px;">
                <img src="${SITE}/favicon.png" alt="Beyond Marketing" width="32" height="32" style="display:block;width:32px;height:32px;" />
                <span style="font-size:18px;font-weight:700;color:#111111;letter-spacing:-0.4px;">Beyond&nbsp;Marketing</span>
              </a>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#ffffff;padding:40px 40px 32px;">

              <h1 style="margin:0 0 8px;font-size:26px;font-weight:700;color:#111111;letter-spacing:-0.5px;">Let's find a time to talk.</h1>
              <p style="margin:0 0 24px;font-size:16px;color:#555555;line-height:1.65;">${greeting} Thanks for reaching out. Pick a time that suits you for your free strategy session. Prefer to chat first? Just reply to this email and we'll get back to you within one business day.</p>

              <table cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 32px;">
                <tr>
                  <td style="background:#6A00CC;border-radius:8px;">
                    <a href="${BOOKING_URL}" style="display:inline-block;color:#ffffff;text-decoration:none;font-size:16px;font-weight:700;padding:16px 32px;">Book your free session →</a>
                  </td>
                </tr>
              </table>

              ${auditCompleted ? `
              <p style="margin:0 0 32px;font-size:16px;color:#555555;line-height:1.65;">In the meantime, here are a few resources worth exploring while you wait.</p>
              ` : `
              <p style="margin:0 0 32px;font-size:16px;color:#555555;line-height:1.65;">While you wait, it's worth taking our free email program audit, answer 15 questions and get an instant score across deliverability, automation, segmentation, and copy. We'll be able to reference your results when we chat.</p>
              `}

              ${!auditCompleted ? `
              <!-- Audit CTA, prominent if they haven't done it -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:20px;">
                <tr>
                  <td style="background:linear-gradient(135deg,#6A00CC,#8b2be2);border-radius:10px;padding:28px 28px 24px;">
                    <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:rgba(255,255,255,0.75);text-transform:uppercase;letter-spacing:0.8px;">Free tool</p>
                    <p style="margin:0 0 8px;font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">Score your email program</p>
                    <p style="margin:0 0 20px;font-size:14px;color:rgba(255,255,255,0.85);line-height:1.55;">15 questions. Instant score. Covers deliverability, automation, segmentation, and copy, the four things that actually drive revenue from email.</p>
                    <a href="${SITE}/tools/email-audit" style="display:inline-block;background:#ffffff;color:#6A00CC;text-decoration:none;font-size:14px;font-weight:700;padding:12px 24px;border-radius:6px;">Take the free audit →</a>
                  </td>
                </tr>
              </table>
              ` : ""}

              <!-- Blog CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:20px;">
                <tr>
                  <td style="background:#f9f9fb;border:1px solid #e5e5e8;border-radius:10px;padding:24px 28px;">
                    <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;">Resources</p>
                    <p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#111111;letter-spacing:-0.3px;">Marketing that connects to revenue</p>
                    <p style="margin:0 0 16px;font-size:14px;color:#555555;line-height:1.55;">Practical thinking on paid social, SEO, email and landing pages — and how each channel connects to revenue. No vanity metrics, no fluff.</p>
                    <a href="${SITE}/blog" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:6px;">Read the blog →</a>
                  </td>
                </tr>
              </table>

              ${auditCompleted ? `
              <!-- Audit CTA, secondary if they've done it -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:20px;">
                <tr>
                  <td style="background:#f5f0ff;border:1px solid #e9d5ff;border-radius:10px;padding:24px 28px;">
                    <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#6A00CC;text-transform:uppercase;letter-spacing:0.8px;">Our services</p>
                    <p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#111111;letter-spacing:-0.3px;">The full funnel, covered</p>
                    <p style="margin:0 0 16px;font-size:14px;color:#555555;line-height:1.55;">From email and lifecycle automation to paid social, SEO and landing pages — see what we do and how we can plug into your funnel.</p>
                    <a href="${SITE}/services" style="display:inline-block;background:#6A00CC;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:6px;">View services →</a>
                  </td>
                </tr>
              </table>
              ` : ""}

              <p style="margin:32px 0 0;font-size:14px;color:#888888;line-height:1.6;">If you have anything to add before we chat, just reply to this email, it comes straight to us.</p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f5f5f7;padding:20px 40px;border-radius:0 0 12px 12px;border-top:1px solid #e5e5e8;" align="center">
              <p style="margin:0 0 4px;font-size:12px;color:#999999;">Beyond Marketing · <a href="${SITE}" style="color:#999;text-decoration:none;">beyondmarketing.com.au</a></p>
              <p style="margin:0;font-size:12px;color:#bbbbbb;">You received this because you submitted an enquiry on our website.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;

  await sendEmail({ to: lead.email, from: FROM_HELLO, subject, htmlContent: html });
}
