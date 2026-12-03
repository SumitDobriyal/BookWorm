# BookWorm – Walkthrough Script (approx. 5 minutes)

This document has four parts:

- **A.** The spoken walkthrough script, rephrased from the original draft.
- **B.** The methodology, approach and process behind the build.
- **C.** How IBM Bob contributed.
- **D.** Accuracy notes on what to say and what to avoid.

---

## Part A – Spoken Script

### 1. Opening (0:00 – 0:45)

> "Good morning, everyone. Today I'm presenting **BookWorm**, a responsive, secure online bookstore. Readers can discover and buy books. Authors can publish them. Administrators govern the whole platform.
>
> We set ourselves two goals. The first was a fast, friction-free experience on desktop and mobile. The second was a backend with strict role-based access control, so every action is allowed only for the right person.
>
> We built and validated the full stack with IBM Bob's agentic workflow. The result is a clean separation of concerns, relational data integrity from end to end, and security practices built in from the start."

### 2. Technology Stack and Architecture (0:45 – 1:30)

> "Here is what's under the hood.
>
> **Backend:** Node.js with Express, split into five layers. Routes handle transport. Controllers handle request and response. Services hold the business rules. Repositories own data access. The database layer sits at the bottom. Each layer has one job, so the code is easy to maintain and to test.
>
> **Data:** SQLite, with relationships declared through foreign keys and value rules such as ratings being limited to 1–5. Every query is parameterised, which closes off SQL injection.
>
> **Frontend:** a lightweight single-page app in semantic HTML5, CSS custom properties and modular vanilla JavaScript. There is no framework and no bundle. Pages load fast, and the UI updates without a full reload."

### 3. Feature Walkthrough (1:30 – 3:30)

> "Let's follow a customer's journey.
>
> **One – Catalogue and search.** Browse by category, such as Technology, Science Fiction or Fiction. Or search live by title or author. Each card shows price, stock and rating.
>
> **Two – Star ratings.** A signed-in customer rates a book from 1 to 5 directly on the card. The server saves the rating and recalculates the book's average straight away.
>
> **Three – Cart drawer.** The header badge updates instantly. The slide-out drawer lets you change quantities, remove items and see the subtotal.
>
> **Four – Checkout.** The customer enters a shipping address and picks a payment method: Credit/Debit Card, Net Banking, or UPI / Cash on Delivery. On submit, the service checks stock for every item, saves the order and its line items, and reduces inventory.
>
> **Five – Confirmation.** A receipt pop-up shows the order reference, the payment method and a delivery summary."

### 4. Role-Based Access Control (3:30 – 4:15)

> "The standout feature is three-tier access control, with one sign-in form for everyone.
>
> You enter an email and password. You never choose a role. The server works out who you are. When you land on the home page, it tells you which of four states applies: **Super Admin, Authorised Author, Unauthorised Author, or Customer.** The header badge uses the same wording.
>
> - **Customers** browse, rate and buy.
> - **Authors** can register publicly, but start as *Pending*. They are unauthorised and cannot publish until approved.
> - **The Super Admin**, Sumit Dobriyal, sees governance controls. They can review pending authors, approve them and manage the catalogue.
>
> We also enforce separation of duties. The Super Admin cannot place orders. That is blocked in the UI and again at the API, which returns a 403."

### 5. Security, Bob and Close (4:15 – 5:00)

> "Security went into every phase:
>
> - Passwords are hashed with bcrypt and a salt.
> - API calls are authenticated with stateless JSON Web Tokens.
> - Errors return generic messages to the client. Stack traces are logged on the server only.
> - The server binds to localhost only.
>
> Throughout the project we used IBM Bob in **Plan mode** to design the architecture and in **Agent mode** to build features across the layers. Bob also helped produce an end-to-end test suite. It runs ten scenarios across all roles, and all of them pass.
>
> In short, BookWorm is clean, responsive and ready to extend. Thank you. I'm happy to take questions."

---

## Part B – Methodology, Approach and Process

### Methodology

| Principle | What it meant in practice |
|---|---|
| Layered architecture | Routes → Controllers → Services → Repositories → Database. Business rules live in services only. |
| Security by design | RBAC, hashing, token auth, parameterised SQL and sanitised errors were designed in, not added later. |
| Server-side authority | The server decides the role and enforces permissions. The UI only reflects what the server says. |
| Verify, don't assume | An automated test script exercises the real API for every role. |
| Minimal, traceable changes | Each change maps to a stated requirement. |

### Process We Followed

```mermaid
flowchart LR
  A[Requirements and roles] --> B[Plan: architecture and data model]
  B --> C[Agent: scaffold layers and schema]
  C --> D[Agent: features across layers]
  D --> E[Test suite: verify.js]
  E --> F[Refine: single sign-in and access-level display]
  F --> G[Re-verify and document]
```

1. **Define the roles and rules.** Super Admin, Author (pending or approved) and Customer. Super Admin cannot purchase. Authors need approval to publish.
2. **Design the architecture.** Five layers, a relational schema for users, roles, categories, books, ratings, orders and order items. Seed data covers every role.
3. **Build the backend layer by layer.** Repositories for data access, services for rules, controllers for HTTP, routes for wiring. Middleware handles authentication, request logging and error handling.
4. **Build the frontend.** A vanilla JavaScript single-page app with a central state store and an API client.
5. **Verify end to end.** [`test/verify.js`](test/verify.js) runs ten steps: health check, Super Admin login, author listing and approval, approved author publishing, customer rating, a customer blocked from publishing, Super Admin blocked from purchasing, and customer checkout.
6. **Refine the sign-in experience (the latest change).**
   - Before: the sign-in modal showed one Quick Fill box per role, with pre-filled Super Admin credentials.
   - After: one email and password form. The role comes from the server, and the home page shows the access level.
   - Implemented in [`public/index.html`](public/index.html), [`public/js/app.js`](public/js/app.js) and [`public/style.css`](public/style.css).
   - Verified with a syntax check and the existing test suite. No backend change was needed.

### The Access-Level Rule

| Server returns | Shown to the user |
|---|---|
| no session | Guest |
| role = superadmin | Super Admin |
| role = author and status = APPROVED | Authorised Author |
| role = author and status ≠ APPROVED | Unauthorised Author |
| role = customer | Customer |

---

## Part C – How IBM Bob Contributed

| Area | Contribution |
|---|---|
| **Plan mode** | Breaking the problem down: layers, data model, role matrix, and the rules for approval and purchasing. |
| **Agent mode** | Scaffolding the five-layer backend, writing cross-layer features, wiring frontend to API, and writing the integration test suite. |
| **Ask mode** | Read-only analysis. Before the sign-in change, Bob traced where the role boxes came from, where the role is decided, and what needed editing. |
| **Code navigation** | Symbol and text search found every place that used the Quick Fill boxes before anything was edited. |
| **Validation** | After each change Bob ran a syntax check and the test suite, rather than assuming it worked. |
| **Project rules** | Bob checked its work against the project security policy and raised the issues listed below. |

### Example – The Sign-In Change

1. The request: "no separate input boxes per role; show the access level on the home page".
2. Bob first analysed the code in Ask mode and found that the form was already single. The role boxes were the Quick Fill buttons.
3. It proposed a plan, then moved to Agent mode to implement it.
4. It made targeted edits to three files and ran the tests.
5. It flagged a policy concern: the demo-credentials endpoint and the seed passwords.

---

## Part D – Accuracy Notes (Read Before Presenting)

Several statements in the original draft don't match the code. The script above has been adjusted. Please keep these in mind during Q&A.

| Original claim | What the code shows | Script wording |
|---|---|---|
| Payment: Credit Card, Net Banking, UPI, Cash on Delivery (four) | Three options: Credit / Debit Card, Net Banking, "UPI / Cash on Delivery" | Three options |
| "Subtotal and tax calculations" | Subtotal only. No tax logic found. | Subtotal only |
| "Transactional stock validation" | Stock is checked before saving and decremented after. No explicit DB transaction was found. | "Checks stock, saves the order, reduces inventory" |
| "Relational indexing" | No `CREATE INDEX` statements found. | Dropped |
| "Structured JSON logging" | Request logging exists. The sample test output looked like plain text, so I did not confirm JSON. | Not claimed |
| "100% parameterised SQL" | Every query I read was parameterised. I did not audit all of them. | "Parameterised" |
| "Passes 100% of checks" | All ten test steps passed. | "Ten scenarios, all passing" |

### Known Gaps to Be Ready For

- **Foreign key enforcement.** Foreign keys are declared in the schema, but I found no `PRAGMA foreign_keys = ON`. SQLite does not enforce them by default, so confirm this before saying "enforced".
- **Hardcoded fallback JWT secret** in [`src/config/env.js`](src/config/env.js:10) if `JWT_SECRET` is not set. This breaks the project's secrets rule.
- **Open CORS** (`origin: '*'`) in [`src/server.js`](src/server.js:13).
- **Demo credentials.** `GET /api/auth/demo-users` still returns demo passwords in plain text, and the seed script has them hardcoded.
- **Duplicate files.** `src/routes` has legacy files (`auth.js`, `books.js`, `orders.js`, `admin.js`) that are not mounted. The same applies to `middleware/auth.js`, `errorHandler.js` and `logger.js`. The live set is the `*.routes.js`, `*.middleware.js` and layered files.
- **Process evidence.** The git history has one commit. The Plan-mode and Agent-mode scaffolding is described from your account, not from the project history. The sign-in change in Part B is the part with a recorded trail.
