/* POST /api/enquiry: emails a website form to the company inbox through Resend.
   Runs on Cloudflare Pages. The key is a secret named RESEND_API_KEY in the Pages project
   settings; never put it in this file or anywhere in the repository.
   Any answer other than success makes the website send the form through Web3Forms instead. */
const TO = "info@viscoteengineering.co.ke";
const FROM = "VisCote' Engineering Solutions Limited <website@viscoteengineering.co.ke>";
const SITE = "https://viscoteengineering.co.ke";
const HOSTS = /^(www\.)?viscoteengineering\.co\.ke$|(^|\.)viscote-engineering-cpi\.pages\.dev$|^(localhost|127\.0\.0\.1)$/;
const LABELS = { name: "Name", company: "Company", phone: "Phone", email: "Email", service: "Service", location: "Location", message: "Message" };
const TYPES = { quote: "New quote request", callback: "New callback request" };

const reply = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const button = (href, text, colour) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:11px 18px;border-radius:6px;background:${colour};color:#ffffff;font-weight:bold;text-decoration:none">${text}</a>`;

export function buildEmail(v, type) {
  const title = TYPES[type] || "New website enquiry";
  const subject = title + (v.service ? `: ${v.service}` : "") + ` (${v.name})`;
  const digits = v.phone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? `254${digits.slice(1)}` : digits; // local Kenyan numbers start with 0
  const rows = Object.keys(LABELS).filter((k) => v[k]);
  const html = `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#eef1f6;font-family:Arial,Helvetica,sans-serif;color:#0c1e3a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden">
<tr><td style="padding:22px 28px"><img src="${SITE}/assets/img/logo-full.png" width="150" alt="VisCote' Engineering Solutions Limited" style="display:block;border:0"></td></tr>
<tr><td style="height:5px;line-height:5px;font-size:0;background:#1d2bd8;border-bottom:4px solid #9b1c1f">&nbsp;</td></tr>
<tr><td style="padding:26px 28px 6px"><h1 style="margin:0 0 6px;font-size:22px">${title}</h1><p style="margin:0;color:#55617a;font-size:14px">Sent from viscoteengineering.co.ke</p></td></tr>
<tr><td style="padding:14px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:1.5">
${rows.map((k) => `<tr><td valign="top" style="width:90px;padding:10px 12px 10px 0;border-bottom:1px solid #e4e8f0;color:#55617a">${LABELS[k]}</td><td style="padding:10px 0;border-bottom:1px solid #e4e8f0;word-break:break-word">${esc(v[k]).replace(/\n/g, "<br>")}</td></tr>`).join("\n")}
</table></td></tr>
<tr><td style="padding:12px 28px 24px;font-size:14px">${button(`https://wa.me/${intl}`, "WhatsApp", "#128c4a")}${button(`tel:+${intl}`, "Call", "#0c1e3a")}${v.email ? button(`mailto:${v.email}`, "Email", "#1d2bd8") : ""}</td></tr>
</table></body></html>`;
  const text = `${title}\n\n${rows.map((k) => `${LABELS[k]}: ${v[k]}`).join("\n")}\n\nSent from viscoteengineering.co.ke`;
  return { from: FROM, to: [TO], subject, html, text, ...(v.email ? { reply_to: v.email } : {}) };
}

export async function onRequestPost({ request, env }) {
  let host = "";
  try { host = new URL(request.headers.get("Origin")).hostname; } catch { /* no usable Origin */ }
  if (!HOSTS.test(host)) return reply(403, { success: false });
  if (Number(request.headers.get("Content-Length")) > 20000) return reply(413, { success: false });
  if (!env.RESEND_API_KEY) return reply(503, { success: false });

  let form;
  try { form = await request.formData(); } catch { return reply(400, { success: false }); }
  if (form.get("botcheck")) return reply(400, { success: false });
  const v = {};
  for (const k of Object.keys(LABELS)) {
    const raw = String(form.get(k) || "");
    v[k] = k === "message" ? raw.replace(/\r\n?/g, "\n").trim().slice(0, 5000) : raw.replace(/\s+/g, " ").trim().slice(0, 120);
  }
  if (!v.name || v.phone.replace(/\D/g, "").length < 7) return reply(400, { success: false });
  if (v.email && !/^[^\s@<>"',;?&]+@[^\s@<>"',;?&]+\.[^\s@<>"',;?&]+$/.test(v.email)) return reply(400, { success: false });

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify(buildEmail(v, form.get("form_type"))),
    });
    if (r.ok) return reply(200, { success: true });
    console.error("Resend refused the email:", r.status, await r.text());
  } catch (err) { console.error("Resend could not be reached:", err.message); }
  return reply(502, { success: false });
}
