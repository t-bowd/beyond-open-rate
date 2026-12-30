import { contactEmail } from "./contact-email";
import { followUps, platformOptions } from "./quiz/strategy-session";

const BREVO_API = "https://api.brevo.com/v3/smtp/email";
const FROM_LEADS = { name: "Beyond Marketing", email: "leads@ops.beyondopenrate.com.au" };
const FROM_HELLO = { name: "Beyond Marketing", email: "hello@again.beyondopenrate.com.au" };
const REPLY_TO = { name: "Tim", email: contactEmail() };
const NOTIFY_TO = contactEmail();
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
};

export async function sendLeadConfirmation(lead: ConfirmLeadInput): Promise<void> {
  const firstName = lead.name?.split(" ")[0] ?? null;
  const greeting = firstName ? `Hi ${escapeHtml(firstName)},` : "Hi there,";

  const subject = "Thanks for getting in touch. Let's find a time to talk";

  // Many email apps ignore web fonts, so the fallbacks have to look right too
  const display = "font-family:'League Gothic',Impact,'Arial Narrow','AvenirNextCondensed-Bold','sans-serif-condensed',sans-serif;font-weight:400;text-transform:uppercase;";
  const sans = "font-family:'Hanken Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif;";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>We'll be in touch</title>
  <!--[if !mso]><!-->
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600&amp;family=League+Gothic&amp;display=swap" rel="stylesheet">
  <!--<![endif]-->
  <style>
    :root { color-scheme: light only; supported-color-schemes: light only; }
    @media (max-width: 480px) {
      .pad { padding-left: 24px !important; padding-right: 24px !important; }
      .h1 { font-size: 54px !important; line-height: 52px !important; }
      .first a { font-size: 24px !important; line-height: 24px !important; padding-left: 26px !important; padding-right: 26px !important; }
    }
  </style>
</head>
<body class="page" style="margin:0;padding:0;background-color:#ffffff;">
  <table class="page" width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" bgcolor="#ffffff" style="background-color:#ffffff;">
    <tr>
      <td align="center">
        <!--[if mso]><table width="600" cellpadding="0" cellspacing="0" role="presentation"><tr><td><![endif]-->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="max-width:600px;">
          <tr>
            <td class="pad" bgcolor="#6300D4" style="background-color:#6300D4;padding:28px 40px 44px;">
              <a href="${SITE}" style="text-decoration:none;color:#ffffff;">
                <table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>
                  <td valign="bottom" style="vertical-align:bottom;padding-right:3px;line-height:0;font-size:0;"><div style="width:5px;height:9px;background-color:#ffffff;border-radius:3px;line-height:0;font-size:0;">&nbsp;</div></td><td valign="bottom" style="vertical-align:bottom;padding-right:3px;line-height:0;font-size:0;"><div style="width:5px;height:14px;background-color:#ffffff;border-radius:3px;line-height:0;font-size:0;">&nbsp;</div></td><td valign="bottom" style="vertical-align:bottom;padding-right:3px;line-height:0;font-size:0;"><div style="width:5px;height:19px;background-color:#ffffff;border-radius:3px;line-height:0;font-size:0;">&nbsp;</div></td><td valign="bottom" style="vertical-align:bottom;padding-right:3px;line-height:0;font-size:0;"><div style="width:5px;height:25px;background-color:#ffffff;border-radius:3px;line-height:0;font-size:0;">&nbsp;</div></td>
                  <td valign="bottom" style="padding-left:7px;${sans}font-size:19px;line-height:22px;font-weight:600;color:#ffffff;">Beyond&nbsp;Marketing</td>
                </tr></table>
              </a>
              <h1 class="h1" style="margin:44px 0 0;${display}font-size:80px;line-height:76px;letter-spacing:.008em;color:#ffffff;">Let's find <br>a time to talk.</h1>
            </td>
          </tr>
          <tr>
            <td class="pad body" bgcolor="#ffffff" style="background-color:#ffffff;padding:36px 40px 40px;">
              <p class="ink" style="margin:0 0 28px;${sans}font-size:18px;line-height:27px;color:#000000;">${greeting} thanks for telling us about your business. Pick a time that suits you for your free strategy session. We'll read your answers before the call, so we can get straight to what matters.</p>
              <table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>
                <td class="first" bgcolor="#D6E265" style="background-color:#D6E265;border-radius:99px;mso-padding-alt:15px 30px 13px;">
                  <a href="${BOOKING_URL}" style="display:inline-block;padding:15px 30px 13px;${display}font-size:27px;line-height:27px;letter-spacing:.02em;color:#000000;text-decoration:none;"><span style="color:#000000;">Book your free session</span></a>
                </td>
              </tr></table>
              <p class="ink" style="margin:28px 0 36px;${sans}font-size:18px;line-height:27px;color:#000000;">Prefer to chat first? Reply to this email and we'll get back to you.</p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>
                <td class="panel" bgcolor="#F1E8FD" style="background-color:#F1E8FD;padding:28px;">
                  <h2 class="ink" style="margin:0 0 10px;${display}font-size:36px;line-height:36px;letter-spacing:.008em;color:#000000;">While you wait</h2>
                  <p class="ink" style="margin:0 0 20px;${sans}font-size:17px;line-height:25px;color:#000000;">Practical reading on SEO, social, landing pages and email, and how each one connects to revenue.</p>
                  <table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>
                <td class="second" bgcolor="#000000" style="background-color:#000000;border-radius:99px;mso-padding-alt:15px 30px 13px;">
                  <a href="${SITE}/blog" style="display:inline-block;padding:15px 30px 13px;${display}font-size:22px;line-height:22px;letter-spacing:.02em;color:#ffffff;text-decoration:none;"><span style="color:#ffffff;">Read the blog</span></a>
                </td>
              </tr></table>
                </td>
              </tr></table>
              <p class="ink" style="margin:32px 0 0;${sans}font-size:16px;line-height:24px;color:#000000;">Anything to add before we talk? Reply to this email. It comes straight to us.</p>
            </td>
          </tr>
          <tr>
            <td class="pad" bgcolor="#000000" style="background-color:#000000;padding:24px 40px 26px;">
              <p style="margin:0 0 4px;${sans}font-size:14px;line-height:21px;color:#ffffff;">Beyond Marketing · <a href="${SITE}" style="color:#ffffff;text-decoration:underline;">beyondmarketing.com.au</a></p>
              <p style="margin:0;${sans}font-size:14px;line-height:21px;color:#ffffff;">You received this because you submitted an enquiry on our website.</p>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;

  await sendEmail({ to: lead.email, from: FROM_HELLO, subject, htmlContent: html });
}
