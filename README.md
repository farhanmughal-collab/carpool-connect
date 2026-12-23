# Carpool Connect — Ready-to-run Edition

A responsive, interactive carpool marketplace demo with a Node.js API and persistent local JSON data store.

## Run it (Windows / macOS / Linux)
1. Install **Node.js 18 or newer**.
2. Extract this ZIP.
3. Open the extracted `Carpool-Connect-Ready` folder in VS Code.
4. Open Terminal in that folder and run:

```bash
npm install
npm run dev
```

5. Open **http://localhost:5173**

There is intentionally **no Vite, Rollup, esbuild, SQLite native addon, or other native package** in this edition. `npm install` installs no third-party packages, so the previous Rollup `.node` Application Control block is avoided.

## Demo account
- Email: `ayesha@demo.com`
- Password: `demo123`

Other demo users: `hamza@demo.com`, `sara@demo.com` (password `demo123`).

## Included
- Responsive premium dashboard and mobile layout
- Login and registration
- Search rides by origin, destination and date
- Publish rides
- Seat requests and driver accept / decline
- Booking activity
- Community posts and likes
- Node.js JSON API; data persists in `data/db.json`
- Editable Figma handoff SVG in `design/Carpool-Connect-Figma-Board.svg`

## Notes
This is a local academic/demo MVP. Authentication is intentionally simple and is not production-grade; do not deploy it publicly with real personal data or payments. Seed ride dates are sample data and can be changed in the app's data file.
