# Defense notes — 5 minutes

Use simple English. This is a proposed speaker split. Confirm roles with the team, and change them to reflect actual work. All three members must explain their own code.

## Before defense
- Start PostgreSQL, open the database in pgAdmin and make sure ten products are present.
- Run npm start; open homepage, contacts, admin and catalog in separate tabs.
- Use test data only (for example, demo@example.com).
- Check the actual instructor feedback and update the README Fixes table.
- Make sure the team has genuine commits in the original GitHub repository.

## Pitch

**0:00–0:30 — Ruslan / slide 1**
"Our project is Saikō Swag, a streetwear store. Users can view products, filter them, add them to a cart and contact the store. We kept our Midterm website and connected it to a real server and database."

**0:30–1:15 — Miras / slide 2**
Open catalog. "The ten products come from PostgreSQL, not a JavaScript array. Search and filters still work." Search for Transit, reset, open one product.

**1:15–2:00 — Adal / slide 2**
Open contacts. Submit an empty form. "The browser shows validation errors." Enter name Demo Visitor, demo@example.com, topic Other, message 'I want to ask about this collection.' Submit. "The request was saved. The server also validates it."

**2:00–3:00 — Ruslan / slide 2**
Open admin, show the new request. Add 'Футболка Demo' with description 'Белый / плотный хлопок', price 19900 and white T-shirt photo. Open catalog and search Demo. "The new card comes from the same database." Delete the demo product after the demonstration if needed.

**3:00–3:45 — Miras / slides 3–4**
"The browser sends HTTP requests using fetch. Express handles them. The pg package sends SQL to PostgreSQL. We have two tables: items for products and requests for contact messages. SERIAL gives unique IDs. NOT NULL and CHECK protect the data."

**3:45–4:30 — Adal / slides 5–6**
"These are our five API routes. GET reads, POST creates and DELETE removes a product. Invalid POST data gets status 400. We use SQL parameters and keep credentials in .env. We fixed the static data source, contact submission and a wrong picture label."

**4:30–5:00 — Ruslan / slide 6**
"The hardest part was connecting the frontend, server and database. We learned to validate input on both sides, create API routes and save real data. Thank you."

## Short Q&A

| Question | Answer |
|---|---|
| What is fetch? | A browser function that sends an HTTP request. |
| What does await do? | It waits for the promise to finish inside an async function. |
| Why response.ok? | It checks whether the server returned a successful HTTP status. |
| req.body vs req.params vs req.query? | body is submitted JSON; params is part of the URL like :id; query is URL search parameters. |
| What happens if the name is empty? | The client shows an error; if sent directly, the server returns 400. |
| Why $1 in SQL? | It separates values from SQL text and helps prevent SQL injection. |
| What is PRIMARY KEY? | A unique identifier of a database row. |
| Why CHECK price > 0? | It prevents invalid negative or zero prices in the database. |
| Why .env? | It holds local credentials; .gitignore excludes it from Git. |
| Is the cart saved in PostgreSQL? | No. It is in browser localStorage. Products and requests are stored in PostgreSQL. |
| What is status 204? | Successful deletion; no response body. |
| Does PostgreSQL survive restart? | Yes. The server reads the saved database rows after restart. |
| What happens if the server stops? | An open catalog page shows a loading failure when it tries to fetch; the form shows an error on submission. |
| Why no admin login? | The assignment does not require it. The server is local only, not a public store. |
| Why not GitHub Pages? | It hosts static files only; our Node.js server and PostgreSQL need a runtime. |

## Files to know
- server.js: five routes, validation, error handling, placeholders.
- db.js: pg connection pool; uses local settings.
- database/schema.sql: tables; database/seed.sql: initial rows.
- public/js/catalog.js: GET, filter/sort, DOM rendering and modal.
- public/js/contacts.js: browser checks, POST, response status.
- public/js/admin.js: read lists, add and delete products.
- public/js/common.js: burger menu and theme; cart.js: localStorage.
