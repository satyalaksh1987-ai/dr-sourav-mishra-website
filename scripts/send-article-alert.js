const { execFileSync } = require("node:child_process");

const apiKey = process.env.BREVO_API_KEY;
const listId = Number(process.env.BREVO_LIST_ID);
const senderEmail = process.env.BREVO_SENDER_EMAIL;
const senderName = "Dr. Sourav Mishra";

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function decodeEntities(value) {
  return String(value || "")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function meta(html, key, attr = "property") {
  // The metadata keys used here are fixed Open Graph/HTML names.
  const re = new RegExp('<meta\\b[^>]*\\b' + attr + '="' + key + '"[^>]*\\bcontent="([^"]*)"[^>]*>', "i");
  const re = new RegExp('<meta\\\\b[^>]*\\\\b' + attr + '="' + escaped + '"[^>]*\\\\bcontent="([^"]*)"[^>]*>', "i");
  const match = html.match(re);
  return match ? decodeEntities(match[1]) : "";
}
function titleFrom(html) {
  return decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "")
    .replace(/<[^>]+>/g, "").trim();
}

async function brevo(path, body) {
  const response = await fetch("https://api.brevo.com/v3" + path, {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(body)
  });
  const text = await response.text();
  if (!response.ok) throw new Error("Brevo " + response.status + ": " + text.slice(0, 1200));
  return text ? JSON.parse(text) : {};
}

async function main() {
  const before = process.env.GITHUB_EVENT_BEFORE || "";
  const after = process.env.GITHUB_SHA || "";
  if (!before || !after || /^0+$/.test(before)) {
    console.log("Initial push or missing commit range; no article alerts sent.");
    return;
  }

  const changed = execFileSync("git", ["diff", "--diff-filter=A", "--name-only", before, after, "--", "*.html"], { encoding: "utf8" })
    .split("\n").map(s => s.trim()).filter(Boolean)
    .filter(path => !path.includes("/") && path.toLowerCase().endsWith(".html"));

  const articles = [];
  for (const path of changed) {
    const html = execFileSync("git", ["show", after + ":" + path], { encoding: "utf8", maxBuffer: 5 * 1024 * 1024 });
    if (!/<meta\s+property=["']og:type["']\s+content=["']article["']/i.test(html) &&
        !/<meta\s+content=["']article["']\s+property=["']og:type["']/i.test(html)) continue;

    const canonical = (html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i) || [])[1]
      || "https://mydrsouravmishra.in/" + path;
    if (!canonical.startsWith("https://mydrsouravmishra.in/")) {
      console.log("Skipping article with unexpected canonical URL: " + path);
      continue;
    }

    const ogTitle = meta(html, "og:title") || titleFrom(html) || path.replace(/\.html$/i, "");
    const description = meta(html, "og:description") || meta(html, "description", "name");
    articles.push({ title: ogTitle, description, url: canonical });
  }

  if (!articles.length) {
    console.log("No newly added article pages detected. No email sent.");
    return;
  }
  if (!apiKey || !Number.isInteger(listId) || listId <= 0 || !senderEmail) {
    throw new Error("Missing BREVO_API_KEY, BREVO_LIST_ID, or BREVO_SENDER_EMAIL configuration.");
  }

  const items = articles.map(article => `
    <tr><td style="padding:22px 0;border-bottom:1px solid #e8e0d2">
      <h2 style="font:600 22px Georgia,serif;line-height:1.3;margin:0 0 9px;color:#292923">${escapeHtml(article.title)}</h2>
      ${article.description ? `<p style="font:15px/1.7 Arial,sans-serif;color:#625d53;margin:0 0 14px">${escapeHtml(article.description)}</p>` : ""}
      <a href="${escapeHtml(article.url)}" style="display:inline-block;color:#725a31;font:600 13px Arial,sans-serif;text-decoration:underline">Read the article →</a>
    </td></tr>`).join("");

  const htmlContent = `<!doctype html><html><body style="margin:0;background:#f5f0e6;padding:28px 12px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:auto;background:#fffdf8;border:1px solid #e7dece">
      <tr><td style="padding:30px 30px 18px;background:#242522;color:#f5f0e6">
        <div style="font:11px Arial,sans-serif;letter-spacing:2px;color:#d8c39b">DR. SOURAV MISHRA</div>
        <h1 style="font:normal 30px/1.2 Georgia,serif;margin:18px 0 8px">A new reading from my website</h1>
        <p style="font:14px/1.6 Arial,sans-serif;color:#e4dac8;margin:0">New writing and reflections, delivered when they are published.</p>
      </td></tr>
      <tr><td style="padding:8px 30px 24px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${items}</table></td></tr>
      <tr><td style="padding:20px 30px;background:#f5f0e6;color:#6a6255;font:12px/1.7 Arial,sans-serif">
        You are receiving this email because you subscribed to publication updates at
        <a href="https://mydrsouravmishra.in" style="color:#725a31">mydrsouravmishra.in</a>.
        You can unsubscribe using the link provided by Brevo in this email.
      </td></tr>
    </table></body></html>`;

  const campaign = await brevo("/emailCampaigns", {
    name: "Website article alert " + after.slice(0, 7),
    subject: articles.length === 1 ? "New writing: " + articles[0].title : "New writing on my website",
    sender: { name: senderName, email: senderEmail },
    replyTo: senderEmail,
    recipients: { listIds: [listId] },
    type: "classic",
    tag: "website-article-alert",
    htmlContent
  });

  if (!campaign.id) throw new Error("Brevo created no campaign ID; refusing to report a send.");
  await brevo("/emailCampaigns/" + campaign.id + "/sendNow", {});
  console.log("Sent article alert campaign " + campaign.id + " for " + articles.length + " new article(s).");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
