# Loom Walkthrough Script — Debales AI (5–8 mins)

---

## [0:00 – 0:40] Intro

> "Hey, this is my submission for the Debales AI Full Stack Internship Assignment.
> I've built a multi-tenant AI Sales Assistant — think of it like each company
> getting their own private AI chatbot with a config-driven admin dashboard.
> Let me walk you through the whole thing."

- Show the GitHub repo briefly
- Show the folder structure on screen

---

## [0:40 – 1:30] Architecture — 4 Layer Design

Open `lib/access/index.ts` and explain:

> "I followed the strict 4-layer architecture the assignment required."

Point at each folder:

| Layer | Folder | Role |
|---|---|---|
| Access | `lib/access/` | Pure rules, zero DB calls |
| Services | `lib/services/` | Business logic + MongoDB |
| Routes | `app/api/` | Thin handlers with Zod validation |
| Hooks + UI | `hooks/` + `components/` | TanStack Query, no direct DB |

> "Every request flows top to bottom. The UI never touches the database directly."

---

## [1:30 – 2:30] Login + Multi-tenant + Authorization

Go to `http://localhost:3002`

> "There are two demo users — Admin and Member. They belong to different projects.
> Watch what happens when I log in as each."

**Demo steps:**
1. Login as **Member** → lands on `acme-corp`, sees only their own chats, no Admin link in sidebar
2. Logout → Login as **Admin** → sees Admin Dashboard link in sidebar
3. While logged in as Member, manually visit `/acme-corp/admin` → show **403 Forbidden**

> "Authorization is enforced on the server, not just hidden in the UI."

---

## [2:30 – 3:30] Chat Feature — AI + Steps + Markdown

Open a chat as Admin. Type:

```
What are our recent Shopify orders?
```

**Point out:**
- Step indicators animate: "Analyzing… Fetching Shopify data… Generating response…"
- AI replies with Shopify data rendered as proper markdown (bold, lists)

> "The AI gets context from MongoDB — the last 6 messages, live project stats,
> and the Shopify/CRM mock data all stored in the database."

Briefly open `lib/services/messageService.ts`:

> "Here's where it all comes together — we fetch history, stats, integration data,
> then call OpenAI GPT-4o-mini. The service layer controls when AI gets called."

---

## [3:30 – 4:15] Integration Toggles

Go to Admin Dashboard → **Integration Controls** section.

> "Each project has Shopify and CRM integrations stored in MongoDB.
> I can toggle them on or off from here."

**Demo steps:**
1. Toggle **Shopify OFF** → go to chat → ask about Shopify orders → AI says no data available
2. Toggle **Shopify ON** → ask again → AI responds with order data

> "The toggle hits a PATCH API, updates MongoDB, and the next AI message reflects the change instantly."

---

## [4:15 – 6:00] ⭐ Config-Driven Admin Dashboard (Most Important Part)

> "This is the core feature the assignment is testing. The entire admin dashboard —
> titles, sections, widgets — is stored in MongoDB. No code change needed to update it."

**Step 1** — Show the dashboard live at `/acme-corp/admin`:
- Point out the title, stat cards, data tables, integration toggles

**Step 2** — Open **MongoDB Atlas** in the browser:
- Go to `dashboardconfigs` collection → open the document for acme-corp

**Step 3** — Live edit the document:
```json
"title": "LIVE DEMO — Config Changed!"
```
Also delete one widget from a section to show widget-level control.

**Step 4** — Go back to browser, refresh the admin page.

> "See — the title changed, the widget is gone. Zero code change. This is exactly
> what config-driven means."

Briefly open `components/admin/DashboardRenderer.tsx`:

> "This component reads whatever MongoDB returns and dynamically maps widget
> types like 'stat', 'table', 'integration' to their React components."

---

## [6:00 – 6:45] Unit Tests + Bonus Features

Run in terminal:

```bash
npm test
```

> "I wrote unit tests for the pure access rules — these run with zero DB
> connection, pure logic only. 8 tests, all passing."

Also mention:
- `data-testid` attributes on all major UI regions
- Markdown rendering for AI responses
- Rate-limit error handling with friendly fallback messages

---

## [6:45 – 7:30] Wrap Up

Show the README quickly:

> "README covers setup, env vars, seed steps, the full architecture, and a
> step-by-step guide to prove the config-driven dashboard."

Final line:

> "To summarize — multi-tenant model, server-side authorization, strict layered API,
> real OpenAI integration, and a MongoDB-driven admin dashboard — all built with
> Next.js 15, TypeScript, TanStack Query, and Zod. Thanks for reviewing."

---

## Key Phrases to Say Naturally

- *"Enforced on the server, not just hidden in the UI"*
- *"The dashboard layout lives in MongoDB, not in code"*
- *"Every layer has one job"*
- *"Refreshing the page after editing MongoDB proves it's config-driven"*

---

> **Note:** The live MongoDB edit at [4:15] is the most important moment.
> Make sure the title change and widget removal are clearly visible on screen.
