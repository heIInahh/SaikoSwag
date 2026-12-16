# Saikō Swag — Midterm 2

Original streetwear website with vanilla JavaScript. Open `index.html` or serve the folder using `python -m http.server 8000` and open `http://localhost:8000`. The local server enables the JSON fetch bonus.

## Midterm 2 features

Feature owners as shown in the team README.

| Owner | Feature | Page | Script |
|---|---|---|---|
| Ruslan | R1 Burger menu | All | common.js |
| Ruslan | Extra: product modal | Catalog | catalog.js |
| Miras | R3 Cards from data, search and filter | Catalog | data.js / catalog.js |
| Miras | Extra: sorting | Catalog | catalog.js |
| Adal | R2 Persistent theme | All | common.js |
| Adal | R4 Form validation | Contacts | contacts.js |

Bonus: `fetch` with `async/await` loads `data/items.json`, with loading/error states and an offline copy in `data.js`.

The supplied contact page had no form, so a demo contact form was added. Two sample products were added to the original six. Product labels match their photos. Some product images use external URLs and require internet access. The form does not send data to a server.

Before submission: use the original GitHub repository, assign the actual owners, each member makes at least three genuine JS commits, update GitHub Pages, and verify lecturer feedback.

## GitHub Pages
Upload the contents of this folder, including `js/`, `data/` and `.nojekyll`, to the publishing branch. In Settings → Pages select the branch and `/ (root)`. Open the published Pages URL, not the HTML file preview on github.com. The theme button cycles Dark → Light → Vice City → Dark. The catalog uses relative paths and keeps a local data fallback.

## Shopping cart (additional feature)
- `js/cart.js` runs on all four pages and saves item IDs, names, prices, images and quantities in `localStorage` (`saiko-cart`).
- Add products from the catalog or product modal. Open the cart from the header, change quantities, remove items, clear the cart, and see totals in KZT. The cart uses all three themes and works on GitHub Pages.
- This is a frontend demo; no payment, database connection or order submission is implemented. The contact link opens the existing contact page.
- Assign a real feature owner before submission. The existing six Midterm 2 feature assignments are unchanged.

## Visual refresh
`design.css` contains the visual refresh for all four pages. Dark uses charcoal and lime; Light uses warm paper and cobalt; Vice City uses sunset colors. Home category links set catalog filters using URLSearchParams. The same eight products, JSON fallback, contact validation and local cart remain. Three product photos still require external network access. No backend or payment is included.
