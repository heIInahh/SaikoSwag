# Saikō Swag — Midterm 2

Original streetwear website with vanilla JavaScript. Open `index.html` or serve the folder using `python -m http.server 8000` and open `http://localhost:8000`. The local server enables the JSON fetch bonus.

## Midterm 2 features

Proposed split for a team of three (replace placeholders with actual names before submission).

| Owner | Feature | Page | Script |
|---|---|---|---|
| Member 1 | R1 Burger menu | All | common.js |
| Member 1 | Extra: product modal | Catalog | catalog.js |
| Member 2 | R3 Cards from data, search and filter | Catalog | data.js / catalog.js |
| Member 2 | Extra: sorting | Catalog | catalog.js |
| Member 3 | R2 Persistent theme | All | common.js |
| Member 3 | R4 Form validation | Contacts | contacts.js |

Bonus: `fetch` with `async/await` loads `data/items.json`, with loading/error states and an offline copy in `data.js`.

The supplied contact page had no form, so a demo contact form was added. Two sample products were added to the original six. Product labels match their photos. Some product images use external URLs and require internet access. The form does not send data to a server.

Before submission: use the original GitHub repository, assign the actual owners, each member makes at least three genuine JS commits, update GitHub Pages, and verify lecturer feedback.

## GitHub Pages
Upload the contents of this folder, including `js/`, `data/` and `.nojekyll`, to the publishing branch. In Settings → Pages select the branch and `/ (root)`. Open the published Pages URL, not the HTML file preview on github.com. The theme button cycles Dark → Light → Vice City → Dark. The catalog uses relative paths and keeps a local data fallback.
