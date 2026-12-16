# Compliance mockup evaluation

How this pass was captured. The scores are in [result-report.md](result-report.md).

`evaluate.mjs` reads `PORTAL_BASE_URL` from `.env`, clicks Compliance in the sidebar, then walks every Compliance tab, nested tab, detail view, and launch action. Screenshots go to `snapshots/`. The list of what was opened is `manifest.json`.

```
cd UX_eval
npm install
npx playwright install chromium
npm run evaluate
```

Re-run that when the prototype changes, then update `result-report.md`. The capture does not assign L0–L6 by itself.
