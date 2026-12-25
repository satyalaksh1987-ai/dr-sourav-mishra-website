DR. SOURAV MISHRA WEBSITE — READER TOOLS UPGRADE

This package preserves the existing homepage, author portrait, AdSense script, biography, essay pages, privacy policy, terms, favicon and SEO files. It adds:
- Smart article search (works immediately, no API key)
- Digital publication library with article and PDF links (works immediately)
- Interactive Sociology Corner quiz (works immediately)
- AI reading assistant (requires GEMINI_API_KEY)
- Newsletter subscription form (requires BREVO_API_KEY and BREVO_LIST_ID)

FOLDER LAYOUT
- Root files (`index.html`, `styles.css`, `script.js`) and root-level assets: static website files.
- api/       Vercel serverless endpoints.
- vercel.json and wrangler.toml contain hosting configuration.

CONFIGURE THE AI ASSISTANT
1. Create an API key in Google AI Studio: https://aistudio.google.com/apikey
2. In the hosting platform's server-side environment variables, set GEMINI_API_KEY to that key.
3. Optionally set GEMINI_MODEL to a model available to your Google AI Studio project. The default is gemini-2.5-flash. The integration uses Google's generateContent API.
4. Never paste the key into index.html or script.js.

CONFIGURE THE NEWSLETTER
1. Create a free Brevo account: https://www.brevo.com/
2. Create a contact list for the Reading Letter.
3. Create an API key in Brevo.
4. Set BREVO_API_KEY and BREVO_LIST_ID as server-side environment variables in your hosting platform.
5. Verify the sender/domain in Brevo before sending campaigns. The website form adds a consenting subscriber to the chosen list; it does not send campaigns automatically.

VERCEL
This repository currently keeps index.html, styles.css, script.js and public assets at the repository root, with api/ at the repository root for Vercel serverless functions. Confirm the Vercel project's Root Directory is blank (repository root) before deployment. Set GEMINI_API_KEY and, if using the newsletter, BREVO_API_KEY and BREVO_LIST_ID in Project Settings > Environment Variables, then redeploy.

CLOUDFLARE PAGES — PARALLEL MIGRATION
A separate migration branch, cloudflare-pages-migration-2026-12, contains Cloudflare Pages Function adapters:
- functions/api/chat.js serves POST /api/chat and uses the GEMINI_API_KEY and optional GEMINI_MODEL runtime variables.
- functions/api/subscribe.js serves POST /api/subscribe and uses BREVO_API_KEY and BREVO_LIST_ID.
- _routes.json limits Function invocation to /api/* so ordinary HTML, images, stylesheets and PDFs remain static assets.
- wrangler.toml sets the Pages build output directory to the repository root.

Create a NEW Cloudflare Pages project and connect it to this GitHub repository. Do not add a custom domain during the first test.
Recommended Pages settings:
- Project name: dr-sourav-mishra-site (or another available name)
- Production branch: main
- Root directory: blank / repository root
- Build command: exit 0
- Build output directory: .
- Preview branch: cloudflare-pages-migration-2026-12 (the branch containing the Cloudflare Functions)

The migration branch should initially deploy as a preview because main remains the production branch. This lets you test the Pages URL without touching the existing Vercel website or DNS. Cloudflare's Git integration supports branch preview deployments.

In Cloudflare Pages > Settings > Variables and Secrets, add these values for the Preview environment first:
- GEMINI_API_KEY (secret; required for the AI reading assistant)
- GEMINI_MODEL (plain text; optional; defaults to gemini-2.5-flash)
- BREVO_API_KEY (secret; required for newsletter subscriptions)
- BREVO_LIST_ID (plain text; required for newsletter subscriptions)

If/when the migration branch becomes the production branch, add the same values to the Production environment before changing the production branch. Never commit API keys to GitHub, wrangler.toml, or browser-side JavaScript. Do not send API keys in chat.

Test the preview URL before any production cutover:
1. Confirm the homepage, article pages, PDFs, CSS, JS, ads.txt and sitemap return successfully.
2. Confirm /api/chat returns a clear configuration message when GEMINI_API_KEY is absent, and a real response after the secret is configured.
3. Test /api/subscribe with an invalid address, no consent, a honeypot value and a consenting test address. Use a test address you control and verify it appears in the intended Brevo list.
4. Confirm the AI assistant and newsletter UI show useful success/error messages.
5. Check the Cloudflare preview URL on mobile and desktop.

Only after these tests pass should you merge the migration work into the chosen production branch, configure the custom domain in Cloudflare Pages, and update DNS. Keep the existing Vercel deployment and its DNS records available until the Cloudflare custom domain has passed HTTPS, redirect, canonical URL, sitemap, ads.txt and page checks. Do not delete the Vercel project as part of the initial migration.

Cloudflare Pages Functions use the Workers Free request allowance. Current Cloudflare documentation describes a 100,000 daily Workers Free request limit; Function requests count toward this allowance. Static asset requests are free and unlimited when routing is configured to invoke Functions only on /api/*. Monitor usage and confirm current account quotas before launch.

IMPORTANT HOSTING NOTE
The connected Vercel team is currently on the Hobby plan. Vercel's published plan guidance says Hobby is for personal, non-commercial use. Because this site uses AdSense and is intended to earn income, review Vercel's terms before continuing to run it commercially on Hobby. Cloudflare Pages is a possible lower-cost alternative: its Free plan documents custom-domain support and Pages Functions, with Functions subject to the Workers Free request quota. Review Cloudflare's current service terms and quotas before moving. Changing the custom domain requires a deliberate DNS/hosting change. This package is prepared for both Vercel and Cloudflare; it does not change DNS or publish anything automatically.

PRIVACY
The newsletter form includes an explicit consent checkbox and links to the site's Privacy Policy. Update that policy to identify Brevo as the email service provider and explain the newsletter data-retention and unsubscribe process before collecting real subscribers.

The AI assistant is educational and may make mistakes. It is not a substitute for professional advice. Do not send sensitive personal information to it.
