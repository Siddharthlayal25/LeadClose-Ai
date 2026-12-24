# LeadClose-AI

**Close every visitor before they close the tab.**

LeadClose-AI is a multi-user SaaS starter for creating AI sales assistants, publishing customer-facing chat links, saving conversations, and organizing qualified leads in a private workspace.

> This is a substantial MVP foundation, not a finished commercial product. You must connect your own Supabase project and Groq key, run the SQL migration, test authentication and chat, and deploy it before inviting real customers.

## Included in this project

- Public marketing site with an animated sales-chat preview.
- Email/password sign-up and login through Supabase Auth.
- Optional Google login, enabled only after configuring Google OAuth in Supabase.
- A 14-day inactivity cookie for protected workspace routes. Every dashboard request refreshes the inactivity window; after 14 days with no protected-route activity, the user is sent to login again.
- Automatic workspace creation using a database trigger.
- Private dashboard, AI agent builder, conversation list and transcript pages, leads CRM, analytics summary, settings, and feedback page.
- Public `/agent/[agentId]` chat page; visitors do not need a LeadClose-AI account to talk to a published business agent.
- Groq chat API with JSON response mode, brief-grounded answers, basic lead extraction, and persistent database messages.
- CSV export for captured leads.
- Feedback is private by default. The marketing page contains no fake testimonials, fake ratings, or invented user counts.
- Cloudflare Workers deployment configuration using the OpenNext adapter.
- Supabase Postgres schema with row-level security policies.

## Architecture

- **Frontend and server:** Next.js 15 App Router, React, TypeScript, Tailwind CSS.
- **Authentication and database:** Supabase Auth + Supabase Postgres with Row Level Security (RLS).
- **AI provider:** Groq Chat Completions API. Default model: `openai/gpt-oss-20b`.
- **Hosting:** Cloudflare Workers via `@opennextjs/cloudflare`.

Supabase is intentionally used for the managed database and authentication. Cloudflare runs the Next.js application and server routes. This keeps auth/database setup approachable while preserving a Cloudflare deployment target.

For the step-by-step Windows/Cursor walkthrough, start with [`START-HERE-Hinglish.md`](./START-HERE-Hinglish.md).

## 1. Requirements

- Node.js 20.9 or newer (Node.js 22 LTS recommended).
- npm.
- A Supabase project.
- A Groq API key.
- A Cloudflare account for deployment.

## 2. Install locally

Extract the ZIP, open the `LeadClose-AI` folder in Cursor, then run:

```bash
npm install
```

Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_MODEL=openai/gpt-oss-20b
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=false
```

**Never commit `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, or `GROQ_API_KEY` to GitHub.** The service role key bypasses RLS and must remain server-only.

## 3. Set up Supabase

1. Create a Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste and run `supabase/migrations/0001_initial_schema.sql`.
4. In **Authentication → URL Configuration**, set the Site URL to your local URL while testing (`http://localhost:3000`) and add your eventual production URL to Redirect URLs.
5. For a quick first test, email/password sign-up can return a session only if your Supabase email-confirmation settings permit it. For public production, keep email verification enabled and configure SMTP.
6. Copy the Project URL, publishable/anon key, and service role key into `.env.local`.

The SQL migration creates a workspace automatically for each new Supabase Auth user. The application uses RLS for user-owned workspace, agent, conversation, lead, and feedback reads. Anonymous clients cannot query the agents table directly; public agent pages and chat are served by server routes. The public chat API uses the service role key only on the server after checking that the requested agent is published and that the visitor's conversation token matches.

## 4. Add a Groq API key

Create a Groq API key and put it in `GROQ_API_KEY` in `.env.local`. Do not expose it in browser code or use a `NEXT_PUBLIC_` prefix. The default model is `openai/gpt-oss-20b`; you can set another currently available Groq model with `GROQ_MODEL`.

## 5. Run the app

```bash
npm run dev
```

Open `http://localhost:3000`.

Suggested test flow:

1. Create an account at `/signup`.
2. Confirm the email if Supabase requires it, then log in.
3. Create an agent with real business details in `/dashboard/agents/new`.
4. Open its public link from the Agents page.
5. Send a test message. Share a name and email only as test data you control.
6. Check Conversations and Leads in the dashboard.
7. Submit feedback from `/dashboard/feedback`.

## 6. Deploy to Cloudflare Workers

This project uses the OpenNext adapter because it is a Next.js 15 project. Cloudflare's current documentation recommends vinext for new Cloudflare Next.js projects and documents OpenNext as a path for existing apps. If you choose to keep this Next.js 15 project, use the OpenNext path below and verify the current adapter compatibility before production deployment.

1. Create a Cloudflare account and install dependencies locally.
2. Run `npx wrangler login`.
3. Build the OpenNext Worker bundle:

```bash
npm run cf:build
```

4. Preview it locally through the Worker runtime:

```bash
npm run cf:preview
```

5. Configure the Worker runtime secrets. Keep private credentials in encrypted Worker secrets:

```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put GROQ_API_KEY
```

For the public Supabase project URL and anon/publishable key, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Cloudflare build environment **before** running `npm run cf:build`. These `NEXT_PUBLIC_` values are embedded into the browser bundle at build time. They are public values, not secrets. Also make the same values available to the Worker runtime if your deployment configuration requires them there. Set `GROQ_MODEL` as a normal Worker variable if you override the default; it is not an API credential.

6. Deploy:

```bash
npm run cf:deploy
```

The OpenNext config creates a Worker named `leadclose-ai`. Review `wrangler.jsonc` and the latest Cloudflare/OpenNext deployment guide before the first production deploy; platform CLIs and compatibility requirements evolve.

## 7. GitHub upload

- Create a private GitHub repository named `leadclose-ai`.
- Upload the extracted project contents (the contents of this folder, not the ZIP itself).
- Do not upload `.env.local` or `.dev.vars`.
- Connect the repository to the deployment workflow you choose. Configure the two `NEXT_PUBLIC_` Supabase values in the build environment, and keep only private credentials (service-role key and Groq API key) as encrypted Worker secrets. Do not upload `.env.local` to GitHub.

## Important product limitations before public launch

1. **Email delivery:** Supabase email confirmation and password-reset emails require SMTP/provider configuration for reliable production delivery.
2. **Google sign-in:** The UI button appears only when `NEXT_PUBLIC_ENABLE_GOOGLE_AUTH=true`; configure Google OAuth credentials and redirect URLs in Supabase before enabling it.
3. **14-day inactivity:** The app enforces a 14-day inactivity window for dashboard routes using a secure HTTP-only activity cookie. This is not a replacement for Supabase's own refresh-token lifecycle; both must be reviewed during security testing.
4. **AI accuracy:** The agent is instructed to rely on the business brief, but no LLM can guarantee zero hallucinations. Test with adversarial questions and keep a human follow-up path.
5. **Lead extraction:** A lead is saved when the visitor's name is explicitly echoed by the AI from visitor-provided text and an email appears in visitor messages. Review and improve extraction against real test cases.
6. **Rate limiting / abuse controls:** Add Cloudflare Turnstile or another challenge, per-agent quotas, and durable rate limits before exposing public agents broadly. This starter includes input limits but does not include a complete abuse-prevention system.
7. **Payments and entitlements:** Pricing is a display-only section. Stripe/Razorpay checkout, webhook verification, invoices, plan enforcement, and billing portal are not connected.
8. **Agency/team access:** The schema starts with one owner per workspace. Team invites, role-based permissions, client sub-workspaces, and agency seat controls are a later phase.
9. **Analytics:** Dashboard counts come from stored records. Time-series and conversion analytics are intentionally not fabricated; add event tracking and verified definitions before presenting conversion rates.
10. **Feedback:** Feedback requires a signed-in account and is private/unapproved by default. No testimonials or user totals are fabricated.
11. **Production verification:** Run dependency installation, type-check, build, browser testing, security review, and Cloudflare preview in your own environment before launch.

## Session behaviour

- Successful login creates an HTTP-only `lc_last_active` cookie for 14 days.
- Requests to the homepage while signed in route the user straight to the dashboard. Requests to protected dashboard/API routes refresh the 14-day lifetime.
- If someone returns after the cookie has expired, protected routes send them to `/login`.
- A new browser/device has no activity cookie and requires sign-in.
- Signing out clears Supabase auth and the inactivity cookie.

## License

Private starter project. Add your own license before distributing it.
