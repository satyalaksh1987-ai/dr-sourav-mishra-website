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

CLOUDFLARE PAGES
A wrangler.toml file is present, but this repository does not currently include Cloudflare Pages Functions under functions/api/. The AI assistant and newsletter endpoints are implemented for Vercel under api/. Do not switch the live domain to Cloudflare Pages until equivalent Cloudflare endpoint adapters have been added and tested.

IMPORTANT HOSTING NOTE
The connected Vercel team is currently on the Hobby plan. Vercel's published plan guidance says Hobby is for personal, non-commercial use. Because this site uses AdSense and is intended to earn income, review Vercel's terms before continuing to run it commercially on Hobby. Cloudflare Pages is a possible lower-cost alternative: its Free plan documents custom-domain support and Pages Functions, with Functions subject to the Workers Free request quota. Review Cloudflare's current service terms and quotas before moving. Changing the custom domain requires a deliberate DNS/hosting change. This package is prepared for both Vercel and Cloudflare; it does not change DNS or publish anything automatically.

PRIVACY
The newsletter form includes an explicit consent checkbox and links to the site's Privacy Policy. Update that policy to identify Brevo as the email service provider and explain the newsletter data-retention and unsubscribe process before collecting real subscribers.

The AI assistant is educational and may make mistakes. It is not a substitute for professional advice. Do not send sensitive personal information to it.
