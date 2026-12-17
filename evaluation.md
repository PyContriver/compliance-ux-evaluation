# Compliance mockup evaluation

How this pass is captured and scored. The written scores are in [result-report.md](result-report.md). `evaluate.mjs` applies the same rules while it walks the prototype.

`evaluate.mjs` reads `PORTAL_BASE_URL` from `.env`, clicks Compliance in the sidebar, then walks every Compliance tab, nested tab, detail view, and launch action. Screenshots go to `snapshots/`. Each shot in `manifest.json` gets a `score`.

```
cd compliance-ux-evaluation
npm install
npx playwright install chromium
npm run evaluate
```

Score the URLs already listed in `manifest.json` without replacing screenshots:

```
node evaluate.mjs --score-only
```

## How a shot is scored

The level is the highest flag on that screen. A view can carry more than one level. Launch forms are L3 for the scaffolder shell and L6 for the dropdowns. Overview is L6 because of the trend chart, and its rails and pills stay L5.

Nine custom classes. A color shared by several labels counts once.

| Class | What flags it |
| --- | --- |
| Gold stat rail | The pass-rate bar |
| Green stat rail | Pass rate, rules applied, hosts remediated |
| Red stat rail | Profiles needing attention, failed checks, New, Resurfaced |
| Purple banner | Historical assessment, build mode, verification scan required |
| Purple New pill | Finding state New |
| Green status pill | Meets requirements, Completed, Active baseline, Ready, Applied successfully, Fixed |
| Orange status pill | Needs attention, Resurfaced, Baseline drift |
| Amber status pill | Needs review, Update available, Medium |
| Red severity pill | High |

Gray labels add no class: No result, Not configured, Active, Unchanged, Assessment only, and the gray impact tags. Available on Connect a profile is plain text, so that panel stays L4. The Replace baseline warning and success boxes are stock alerts. The enlarged “+4” and “+9” text uses the green already counted.

| Level | What lands here |
| --- | --- |
| L0 | The Compliance sidebar item |
| L1 | Nothing. A launch form is not a stock page used as-is |
| L2 | Nothing |
| L3 | Settings → Inventories. The three launch forms, as fields contributed into the scaffolder |
| L4 | A composed page with none of the nine classes. Connect a profile is the one in this pass |
| L5 | Any of the nine classes |
| L6 | The overview trend chart, and the launch dropdowns |
