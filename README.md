# Debales AI — Multi-tenant AI Sales Assistant

A full-stack multi-tenant AI assistant with a MongoDB config-driven admin dashboard.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15 (App Router) · React · TypeScript · Tailwind CSS |
| State | TanStack Query (React Query v5) |
| Validation | Zod |
| Database | MongoDB Atlas + Mongoose |
| AI | OpenAI GPT-4o-mini |
| Auth | Cookie-based session (demo: seed users, no passwords) |

---

## Architecture

```
Access Layer  (lib/access/)       — pure functions, zero DB calls
    ↓
Services      (lib/services/)     — business logic + DB access
    ↓
Route Handlers (app/api/)         — thin: Zod validate → call service → return JSON
    ↓
TanStack Hooks (hooks/)           — client-side useQuery / useMutation
    ↓
UI Components  (components/)      — React, no direct DB calls
```

### Multi-tenant Model

```
Project (tenant boundary, identified by slug)
  ├── members[]  { userId, role: admin | member }
  ├── integrations { shopify, crm }  ← toggled per project
  └── ProductInstance  (namespace + productType)
       └── Conversations  (scoped to project + productInstance)
            └── Messages   (user | assistant, with AI step trace)

DashboardConfig  (one per project, drives admin UI layout)
```

---

## Environment Variables

Create `.env.local` in the project root:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/debales-ai
OPENAI_API_KEY=your_openai_api_key
SESSION_SECRET=any_random_string
NEXT_PUBLIC_APP_URL=http://localhost:3002
```

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure .env.local (see above)

# 3. Seed the database
npx tsx scripts/seed.ts

# 4. Start the dev server
npm run dev

# 5. Open http://localhost:3002
```

---

## Seed Script

`scripts/seed.ts` creates:

| Collection | Records |
|---|---|
| users | admin@demo.com (admin), member@demo.com (member) |
| projects | acme-corp (Shopify + CRM enabled), beta-inc (CRM only) |
| productinstances | one per project |
| conversations | 1 sample conversation in acme-corp |
| messages | sample Q&A pair |
| **dashboardconfigs** | **one per project — drives the admin UI** |

---

## Config-driven Admin Dashboard

**This is the key feature.** The admin dashboard at `/{slug}/admin` reads from the `dashboardconfigs` collection in MongoDB and renders sections + widgets dynamically.

### How it works

1. MongoDB stores a `DashboardConfig` document per project:
```json
{
  "projectId": "...",
  "title": "Acme Corp — Sales Dashboard",
  "sections": [
    {
      "id": "overview",
      "title": "Overview",
      "order": 1,
      "widgets": [
        { "type": "stat", "label": "Total Conversations", "dataKey": "totalConversations" },
        { "type": "stat", "label": "Total Messages", "dataKey": "totalMessages" }
      ]
    }
  ]
}
```

2. `GET /api/projects/:slug/admin/dashboard` reads this config
3. `DashboardRenderer.tsx` maps each widget's `type` → React component:
   - `"stat"` → `<StatCard />`
   - `"table"` → `<TableWidget />`
   - `"integration"` → `<IntegrationToggle />`

### Prove it: change MongoDB → see UI change

**Step 1:** Log in as admin, visit `/acme-corp/admin`. Note the sections.

**Step 2:** In MongoDB Atlas, edit the dashboardconfigs document:
```js
db.dashboardconfigs.updateOne(
  { /* find by projectId */ },
  {
    $set: {
      "title": "CHANGED TITLE — Config Driven!",
      "sections.0.widgets": [
        { "type": "stat", "label": "My Custom Metric", "dataKey": "totalMessages" }
      ]
    }
  }
)
```

**Step 3:** Refresh the admin page — title and widgets update instantly, no code deploy needed.

---

## Demo Users

| Email | Role | Projects |
|---|---|---|
| admin@demo.com | admin | acme-corp, beta-inc |
| member@demo.com | member | acme-corp only |

- Admin can access `/{slug}/admin` dashboard
- Member gets 403 Forbidden on admin routes

---

## Integrations (Simulated)

Two mock integrations stored per project in MongoDB:

| Integration | Type | Mock data |
|---|---|---|
| Shopify | Order management | Recent orders, revenue |
| CRM | Lead management | Leads, pipeline stages |

When enabled, the AI receives mock data as context and uses it in responses.
Toggle via the admin dashboard Integration Controls section.

---

## Assumptions & Mocked Items

- **Auth**: No real auth. Users seeded; login selects user by email (no password needed for demo).
- **AI**: Uses real OpenAI GPT-4o-mini API. Rate-limit errors return a friendly fallback message.
- **Integrations**: Shopify and CRM use hardcoded mock data. Real integrations would call external APIs.
- **Sessions**: userId stored in a plain HTTP-only cookie. Production would use iron-session or JWT.

---

## Running Tests

```bash
npm test
```

Tests cover pure access-rule functions in `__tests__/access.test.ts`.
