# Saikō Swag — Final Assessment

Saikō Swag is a streetwear store concept created for Fundamentals of Web Technologies. Visitors browse, search and filter clothing, use the local shopping cart, switch between three themes, and send questions. Products and contact requests now live in PostgreSQL. A local admin page manages products and reads submissions. The original Midterm website and team are retained; no framework is used.

## Team

| Member | Midterm 2 responsibility (from original README) | Suggested final defense role — confirm with team |
|---|---|---|
| Ruslan | Burger menu, product details modal | Admin page and product routes |
| Miras | Catalog cards, search, filter, sorting | PostgreSQL, catalog fetch and schema |
| Adal | Persistent themes, form validation | Contact form, server validation and messages |

The final role column is a proposed split, not a record of actual commits. Update it to match who wrote, tested and can explain each final feature before submission. Each member must make their own genuine commits in the existing repository.

## Fixes

Instructor feedback was not supplied with the ZIP. This table records issues found in the provided project; compare it with the actual Midterm 1 and 2 feedback and add any missing items before submission.

| Feedback / issue found | What changed | File(s) |
|---|---|---|
| Catalog still read local JS/JSON instead of server | Removed duplicate data source; fetch from PostgreSQL API, loading/error/retry | public/js/catalog.js, server.js |
| Contact form only displayed a demo success message | Sends validated JSON; saves request; displays success or failure | public/js/contacts.js, server.js |
| Green T-shirt photo labeled as a bag | Corrected District product name, category and description | database/seed.sql, database/upgrade_from_midterm.sql |
| Product photos and fonts depended on external URLs; images had misleading extensions | Original product photos now local, AVIF images converted to PNG, local fonts and image fallback | public/products/, public/fonts/, public/js/cart.js |
| Homepage category links ignored query parameter; collection count hardcoded | Read URL category/search and fetch live count | public/js/catalog.js, public/js/common.js |
| Cart button gave limited feedback | Open cart on add, display quantity and total; preserve localStorage | public/js/catalog.js, public/js/cart.js |
| Contact map depended on remote CDN and tiles | Local showroom card with existing 2GIS link, so page works offline | public/contacts.html, public/design.css |

## How to run (Windows / pgAdmin)

1. Install Node.js LTS (20+ recommended) and PostgreSQL with pgAdmin. Start PostgreSQL. Keep the password you chose during installation.
2. Open pgAdmin, connect to your local PostgreSQL server, then **Databases → Create → Database**. Name it `saiko_swag`. If it already exists, use it.
3. Select the **saiko_swag** database → Query Tool. Open `database/schema.sql` and run (F5); then open `database/seed.sql` and run. If you used the old seed before, also run `database/upgrade_from_midterm.sql` to update the original photos and District label without deleting requests.
4. Open the project folder in VS Code. In a PowerShell terminal:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

   Edit the new `.env`: replace `your_local_password` with your own PostgreSQL password. Change PGUSER/PGPORT if your settings differ. Do not commit this file.
5. Run:

   ```powershell
   npm start
   ```

6. Open **http://localhost:3000**. Catalog: **http://localhost:3000/catalog.html**. Admin: **http://localhost:3000/admin.html** (not in the public menu).
7. Optional: in a second terminal, run `npm test`. The smoke test exercises all five API routes and removes only the temporary rows it creates. Use a local test database, not production.
8. For a persistence check, add a product and submit a message, stop the Node server with Ctrl+C, run `npm start` again, and refresh catalog and admin. Both rows should remain.

Linux/macOS use `cp .env.example .env` instead of Copy-Item.

**Important:** GitHub Pages is static hosting and cannot run Node.js/PostgreSQL. The assessment requires the local running application. Submit the existing GitHub repository link 48 hours before the defense; keep `.env` and `node_modules/` out of Git. Replace old root-level pages/scripts with the new structure rather than keeping stale copies. Use the PDF in `docs/presentation.pdf`. Admin has no login by assignment design, and the server binds to localhost; do not expose the local admin or submissions publicly.

## API

| Method | Route | Purpose | Status |
|---|---|---|---|
| GET | /api/products | Get available products as array | 200 |
| POST | /api/products | Validate and add a product | 201 / 400 |
| DELETE | /api/products/:id | Delete product by id | 204 / 404 |
| POST | /api/messages | Validate and save a message | 201 / 400 |
| GET | /api/messages | Get visitor submissions as array | 200 |

Every error returns a short JSON response. A 204 response has no body by HTTP convention. Unexpected failures log to the terminal and return 500. SQL queries containing user input use PostgreSQL parameters ($1, $2, ...). The cart is a client-only feature (no checkout or payment). Forms store messages locally; they do not send email.

## Database

| Table | Field | Type / rule |
|---|---|---|
| items | id | SERIAL, primary key |
| items | name | VARCHAR(100), NOT NULL, nonempty |
| items | category | VARCHAR(30), NOT NULL, one of four categories |
| items | description | TEXT, NOT NULL |
| items | price | INTEGER, NOT NULL, CHECK > 0 |
| items | image | TEXT, NOT NULL, image path |
| items | available | BOOLEAN, NOT NULL, default TRUE |
| requests | id | SERIAL, primary key |
| requests | name | VARCHAR(100), NOT NULL, at least 2 characters |
| requests | email | VARCHAR(254), NOT NULL, nonempty |
| requests | topic | VARCHAR(100), NOT NULL, one of four topics |
| requests | message | TEXT, NOT NULL, CHECK length 10–500 |
| requests | created_at | TIMESTAMP, NOT NULL, default NOW() |

The tables are independent: a visitor can ask about the shop without selecting a product. Seed includes ten named clothing products, with representative photos reused for some color/style variants. To add a product, choose an appropriate photo in admin. Never put real credentials into the seed or settings example.

## Structure

```
public/              HTML, CSS, vanilla JS, images and fonts
  admin.html         local admin
database/schema.sql  create tables
database/seed.sql    initial products
database/upgrade_from_midterm.sql  optional original database update
docs/presentation.pdf  five-minute pitch slides
docs/defense.md      demo plan and sample Q&A
tests/smoke.js       real API regression test
server.js            Express routes, validation and static hosting
db.js                PostgreSQL connection pool
.env.example         example settings, no real password
```

## Assets

Existing project photos originated from Unsplash. Local copies in `public/products/` retain the six original Unsplash photo IDs: 1551028719-00167b16eac5, 1521572163474-6864f9cf17ab, 1618354691373-d851c5c3a990, 1548883354-7622d03aca27, 1523381210434-271e8be1f52b, 1521369909029-2afed882baee. Hero artwork and other original pictures were kept from the uploaded project. Manrope and Space Grotesk are distributed with accompanying OFL licenses.
