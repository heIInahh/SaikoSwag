# Local verification

The finished project was tested against an actual temporary PostgreSQL server and Express, not a hardcoded catalog or a database mock.

- Database schema and seed: 10 products loaded.
- All five API routes: GET lists, POST 201, invalid POST 400, DELETE 204, repeated DELETE 404.
- Private settings and SQL files are not served by Express.
- Browser: catalog search/reset, product modal, cart addition, all theme transitions and theme persistence, invalid/valid contact submission, request appears in admin, product creation appears in catalog, deletion removes the product.
- Responsive: all five pages tested at 375 CSS pixels; no horizontal overflow. Browser console and page errors: none in the tested flows.
- Persistence: an added product and a saved message were checked after stopping and restarting the Node server. Both remained in PostgreSQL.
- The seeded product photos were inspected to verify that they match the clothing category.

The included npm test runs the API checks using your local database. Browser and restart checks were performed in the temporary verification environment. No test database contents or credentials are included in this repository. Verify your own setup before the defense.
