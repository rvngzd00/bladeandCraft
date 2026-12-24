# Blade & Craft — Form / Character / Precision

Unofficial, noindex sales-preview website for the Riga barbershop. This is an actual React application, not an authorized website or a production-ready booking system. The proposed identity and original SVG artwork are illustrative. No real client, employee or shop photograph is represented by generated artwork.

## Run (Node 20+)
```sh
npm install
npm run dev
npm test
npm run build
```
Open the Vite URL printed in your terminal (usually http://localhost:5173). There is no backend or secret required to run the base. The package pins top-level dependencies. `package-lock.json` is intentionally absent: registry DNS failed in the creation environment; generate and commit the lockfile with npm install. Use npm ci only after that. No node_modules are included.

## What exists
- One editorial long-form homepage with anchored services, style library, comparison, advisor, craft, team handoff, location, owner preview.
- LV default, EN/RU switching; local preference; semantic controls; responsive mobile booking CTA.
- Illustrated hero with interactive 2.5D tilt (not a true rotating 3D model); GSAP scroll module included but unverified.
- Six illustrated styles, filter and detail view; two illustrated comparison states; deterministic five-question advisor; booking preferences drawer and published Altegio link, phone fallback. No fake availability or confirmations.
- Local artwork, documented sources, tests, QA captures and a continuation master prompt.

## Codex workflow
Open the extracted folder as project root. Activate Astra Web Studio if installed in your Codex environment. Paste `CODEX_MASTER_PROMPT.md` as one instruction or ask Codex to read it and `AGENTS.md` in full. Do not start a new empty project. After npm install, run build and verify actual GSAP, real asset rights and booking link before sharing the demo.

## QA scope
Node tests passed. Chromium used an offline inline adapter with local React 16 because npm and browser navigation were restricted; the tested App component, styles, data and local SVG content are the same, but this is not a Vite/React 18/GSAP test. See qa/browser-results.json and screenshots. Production readiness not claimed. Keep noindex and the unofficial banner until the owner authorizes launch.
