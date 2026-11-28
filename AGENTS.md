# Repository guide

## Stack

- Node.js server using Express 4 and body-parser.
- Browser UI is static HTML, CSS, and vanilla JavaScript in `public/`.
- Application data is stored in `data/db.json` through synchronous file reads and writes in `lib/store.js`.
- There is no build step or database service in the current project.

## Module map

- `server.js`: creates the Express app, serves `public/`, mounts API routers, and serves printable invoice HTML.
- `routes/products.js`: product catalog and active coupon endpoints.
- `routes/orders.js`: order listing, lookup, placement, and cancellation endpoints.
- `routes/customers.js`: customer directory and khata settlement endpoints.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/store.js`: reads and writes `data/db.json` and appends audit entries.
- `lib/orders.js`: creates, finds, lists, and cancels orders.
- `lib/inventory.js`: sellable stock, availability checks, stock changes, and inventory summary.
- `lib/pricing.js`: subtotal, coupon discount, and order tax totals.
- `lib/coupons.js`: coupon normalization, validation, and discount calculation.
- `lib/tax.js`: HSN GST rate selection and CGST/SGST split.
- `lib/ledger.js`: customer khata balances, order debits/reversals, and settlements.
- `lib/invoice.js`: invoice figures and printable invoice HTML.
- `lib/reports.js`: dashboard summary and GST reconciliation.
- `lib/dates.js`: Indian date formatting, date-key normalization, and fiscal year calculation.
- `config.js`: server port, shop details, tax slabs, inventory defaults, and coupon definitions.
- `public/index.html`, `public/js/app.js`, `public/css/style.css`: browser UI markup, behavior, and styling.

## Commands

- `npm start` — start the Express server (`node server.js`), using `PORT` if set or port 3000 otherwise.
- `npm test` — currently a placeholder that exits with an error because no test suite is configured.

## Change and test rules

- Write characterization tests before changing behavior.
- Change only the module the ticket is about.
- Tests must never read, write, or otherwise touch `data/db.json`; use isolated test data.
- Add no dependencies.
