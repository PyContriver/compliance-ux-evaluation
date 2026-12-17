/**
 * Writes ui-evaluation.html from a scored capture.
 * Level rules stay the refined L0–L6 model: nine custom classes, gray
 * labels add no class, a launch form is L3 and L6, a chart is L6.
 */
import fs from 'fs';
import path from 'path';
import { CLASSES, kindFrom } from './rubric.mjs';

const LEVELS = [
  ['L0', 'Config', 'The Compliance item in the sidebar.', '#8b949e'],
  ['L1', 'Stock page', 'A stock page used as-is. None in this model.', '#30363d'],
  ['L2', 'Nested swap', 'One nested stock component swapped. None in this model.', '#30363d'],
  ['L3', 'Extension', 'Fields contributed into a stock surface. Inventories, and the scaffolder shell of a launch.', '#58a6ff'],
  ['L4', 'Composed page', 'Stock primitives and none of the nine classes. Connect a profile stays here when Available is plain text.', '#d2a8ff'],
  ['L5', 'Custom class', 'Any of the nine classes, including a label that keeps its own color.', '#e3b341'],
  ['L6', 'Custom component', 'The overview trend chart, and the launch dropdowns.', '#f78166'],
];

const BADGE = {
  L0: 'blue',
  L1: 'green',
  L2: 'blue',
  L3: 'blue',
  L4: 'purple',
  L5: 'yellow',
  L6: 'orange',
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shotNo(file) {
  const match = String(file || '').match(/^(\d+)/);
  return match ? String(Number(match[1])) : '';
}

function viewTitle(key) {
  if (key === 'sidebar') return 'Sidebar';
  if (key === 'inventories' || key.includes('/inventories')) return 'Inventories';
  if (key === 'connect') return 'Connect a profile';
  if (key.startsWith('launch:assessment')) return 'Launch assessment';
  if (key.startsWith('launch:verification')) return 'Launch verification';
  if (key.startsWith('launch:remediation')) return 'Launch remediation';
  if (key.startsWith('launch:')) return `Launch ${key.slice('launch:'.length)}`;
  if (key.includes('|run|Assessment')) return 'Assessment run';
  if (key.includes('|run|Verification')) return 'Verification run';
  if (key.includes('|run|Remediation')) return 'Remediation run';
  if (key.includes('|filter|')) return 'Policies filter';
  if (key.includes('|policy')) return 'Policy detail';
  if (key.includes('|plan')) return 'Remediation plan';
  if (key.includes('settings-profile')) {
    if (key.endsWith('|controls')) return 'Profile controls';
    if (key.endsWith('|inventories')) return 'Profile inventory scope';
    if (key.endsWith('|overview')) return 'Profile detail';
    return 'Settings → Profiles';
  }
  if (key.includes('/overview')) return 'Overview';
  if (key.includes('/policies')) return 'Policies';
  if (key.includes('/baselines')) return 'Baselines';
  if (key.includes('/scan-history')) return 'Scan history';
  if (key.includes('/remediations')) return 'Remediation plans';
  if (key.includes('/settings')) return 'Settings';
  return key;
}

function flagFor(level, view) {
  if (level === 'L0') {
    return 'The Compliance nav item. The page it opens is scored on its own components.';
  }
  if (level === 'L1') {
    return 'No Compliance screen is a stock page left unchanged. The launch forms keep the scaffolder shell and replace the dropdowns.';
  }
  if (level === 'L2') {
    return 'No stock row is swapped for a findings table, a comparison, or a plan.';
  }
  if (level === 'L3' && view.kind === 'inventories') {
    return 'Columns contributed onto the inventory list that already exists.';
  }
  if (level === 'L3' && view.kind === 'launch') {
    return 'Fields contributed into the stock scaffolder. Next, Review, and Cancel stay stock. The selects themselves are L6.';
  }
  if (level === 'L4') {
    const ignored = [...view.ignored];
    const gray = ignored.length ? ` Gray labels that add no class: ${ignored.join(', ')}.` : '';
    return `A card, a description list, and buttons, with none of the nine classes.${gray}`;
  }
  if (level === 'L5') {
    const names = [...view.classes];
    return names.length ? `${names.join('. ')}.` : 'One of the nine custom classes.';
  }
  if (level === 'L6' && view.hasChart) {
    return 'The posture trend chart. Backstage UI has no line chart.';
  }
  if (level === 'L6' && view.kind === 'launch') {
    return 'Material UI selects: ComplianceProfilePicker, AAPResourcePicker, and ComplianceRemediationPicker.';
  }
  return 'A handwritten component.';
}

function collectViews(shots) {
  const views = new Map();
  for (const shot of shots) {
    if (!shot.score) continue;
    const key = shot.view || shot.label || shot.url;
    const kind = kindFrom({
      url: shot.url || '',
      label: shot.label || '',
      headings: shot.headings || [],
    });
    const view = views.get(key) || {
      key,
      title: viewTitle(key),
      kind,
      levels: new Set(),
      classes: new Set(),
      ignored: new Set(),
      hasChart: false,
      shots: [],
      url: shot.url || '',
    };
    for (const level of shot.score.levels || [shot.score.level]) view.levels.add(level);
    for (const name of shot.score.classes || []) view.classes.add(name);
    for (const label of shot.score.ignoredLabels || []) view.ignored.add(label);
    if ((shot.score.levels || []).includes('L6') && kind !== 'launch') view.hasChart = true;
    if (shot.file) view.shots.push(shot);
    if (shot.url && !view.url) view.url = shot.url;
    views.set(key, view);
  }
  return [...views.values()];
}

function badge(level) {
  return `<span class="badge badge-${BADGE[level] || 'blue'}">${esc(level)}</span>`;
}

function shotList(view) {
  return view.shots
    .map(shot => shotNo(shot.file))
    .filter(Boolean)
    .join(', ');
}

/**
 * L4 is a new page of stock primitives and none of the nine classes.
 * Neutral, info, success, warning, and danger are tokens the primitive
 * already ships. A hex, a left rail, or a purple treatment stays L5.
 */
const L4_SWAP = {
  'Gold stat rail': {
    instead: 'Remove the left bar. Keep the number. The pass-rate word can use a success token.',
    bui: 'Text color="success" on the number or the word. Card has no status border, and Badge has no status prop.',
    pf: 'Card, plus Label status="success".',
    mui: 'Typography, plus Chip color="success".',
  },
  'Green stat rail': {
    instead: 'Remove the left bar. Keep the number, with a success token on the word when the number is a pass.',
    bui: 'Text color="success". Card has no status border.',
    pf: 'Card, plus Label status="success".',
    mui: 'Typography, plus Chip color="success".',
  },
  'Red stat rail': {
    instead: 'Remove the left bar. Keep the number, with a danger or warning token on the word.',
    bui: 'Text color="danger" or color="warning".',
    pf: 'Card, plus Label status="danger" or status="warning".',
    mui: 'Typography, plus Chip color="error" or color="warning".',
  },
  'Purple banner': {
    instead: 'Use the info alert the library already ships. A purple outline is still this class.',
    bui: 'Alert status="info", with customActions for the link or button.',
    pf: 'Alert variant="info".',
    mui: 'Alert severity="info".',
  },
  'Purple New pill': {
    instead: 'Use a neutral badge, or the info token. No stock status is purple, so a purple pill stays L5.',
    bui: 'Badge with no extra class. Badge cannot take a status color.',
    pf: 'Label with no status, or status="info".',
    mui: 'Chip color="default", or color="info".',
  },
  'Green status pill': {
    instead: 'One success token for Meets requirements, Completed, Active baseline, Ready, Applied successfully, and Fixed.',
    bui: 'Text color="success", or a plain Badge. A green border on Badge is still this class.',
    pf: 'Label status="success".',
    mui: 'Chip color="success".',
  },
  'Orange status pill': {
    instead: 'One warning token for Needs attention, Resurfaced, and Baseline drift. Amber uses the same token.',
    bui: 'Text color="warning", or a plain Badge.',
    pf: 'Label status="warning".',
    mui: 'Chip color="warning".',
  },
  'Amber status pill': {
    instead: 'The same warning token as the orange pill, for Needs review, Update available, and Medium.',
    bui: 'Text color="warning", or a plain Badge.',
    pf: 'Label status="warning".',
    mui: 'Chip color="warning".',
  },
  'Red severity pill': {
    instead: 'One danger token for High. The word carries the severity.',
    bui: 'Text color="danger", or a plain Badge.',
    pf: 'Label status="danger".',
    mui: 'Chip color="error".',
  },
};

function landingAfterSwap(view) {
  if (view.hasChart) {
    return 'Stays L6 while the trend chart remains. The view is L4 when the chart is removed and these classes are gone.';
  }
  if (view.kind === 'inventories') {
    return 'Stays L3. Inventories is columns on the stock inventory list. L4 is a new page, so this view does not become L4.';
  }
  return 'Becomes L4. What remains is a table, tabs, filters, cards, or a description list, plus status tokens.';
}

export function writeReport(root, manifest) {
  const shots = manifest.shots || [];
  const views = collectViews(shots);
  const counts = manifest.summary?.counts || {};
  const max = Math.max(1, ...LEVELS.map(([level]) => counts[level] || 0));
  const captured = manifest.capturedAt ? new Date(manifest.capturedAt) : new Date();
  const dateLabel = captured.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const base = manifest.base || '';
  const pictured = shots.filter(shot => shot.file && shot.score);

  const bars = LEVELS.map(([level, name, , color]) => {
    const count = counts[level] || 0;
    const width = Math.max(4, Math.round((count / max) * 100));
    return `<div class="bar-row"><div class="bar-label">${esc(level)} ${esc(name)}</div><div class="bar-track"><div class="bar-fill" style="width:${width}%;background:${color}">${count}</div></div></div>`;
  }).join('\n    ');

  const meaningRows = LEVELS.map(([level, , meaning]) => {
    const here = views.filter(view => view.levels.has(level));
    const landed = here.length
      ? here.map(view => `${esc(view.title)} (${esc(shotList(view))})`).join('. ') + '.'
      : 'None.';
    return `<tr><td>${badge(level)}</td><td>${esc(meaning)}</td><td>${landed}</td></tr>`;
  }).join('\n      ');

  const levelTables = LEVELS.map(([level]) => {
    const here = views.filter(view => view.levels.has(level));
    const rows = here.length
      ? here
          .map(
            view =>
              `<tr><td>${esc(view.title)}</td><td>${esc(shotList(view))}</td><td>${esc(flagFor(level, view))}</td></tr>`,
          )
          .join('\n      ')
      : `<tr><td>None</td><td></td><td>${esc(flagFor(level, { kind: '', classes: [], ignored: new Set(), hasChart: false }))}</td></tr>`;
    const titles = {
      L0: 'L0 · Config',
      L1: 'L1 · Stock page, used as-is',
      L2: 'L2 · Swap one nested stock component',
      L3: 'L3 · Contribute into a stock surface',
      L4: 'L4 · New page from stock primitives, no custom color',
      L5: 'L5 · Custom color or custom class',
      L6: 'L6 · Handwritten component',
    };
    return `<h3 id="level-${level.toLowerCase()}">${titles[level]}</h3>
  <table>
    <thead><tr><th>Page</th><th>Shots</th><th>Components that flag ${level}</th></tr></thead>
    <tbody>
      ${rows}
    </tbody>
  </table>`;
  }).join('\n\n  ');

  const classRows = CLASSES.map(item => {
    const users = views.filter(view => view.classes.has(item.name));
    const where = users.length
      ? users
          .map(view => {
            const href = view.url ? ` href="${esc(view.url)}" target="_blank" rel="noopener"` : '';
            return `<a${href}>${esc(view.title)} (${esc(shotList(view))})</a>`;
          })
          .join(', ')
      : 'Not seen in this capture.';
    return `<tr><td>${esc(item.name)}</td><td>${where}</td></tr>`;
  }).join('\n      ');

  const swapRows = CLASSES.map(item => {
    const swap = L4_SWAP[item.name];
    const seen = views.some(view => view.classes.has(item.name));
    const seenNote = seen ? '' : ' Not on this capture. The same swap applies if it returns.';
    return `<tr><td>${esc(item.name)}</td><td>${esc(swap.instead)}${esc(seenNote)}</td><td>${esc(swap.bui)}</td><td>${esc(swap.pf)}</td><td>${esc(swap.mui)}</td></tr>`;
  }).join('\n      ');

  const l5Views = views.filter(view => view.levels.has('L5'));
  const l5ToL4 = l5Views.filter(view => !view.hasChart && view.kind !== 'inventories').length;
  const viewSwapRows = l5Views
    .map(view => {
      const names = [...view.classes].join(', ') || 'One of the nine classes';
      return `<tr><td>${esc(view.title)}</td><td>${esc(shotList(view))}</td><td>${esc(names)}</td><td>${esc(landingAfterSwap(view))}</td></tr>`;
    })
    .join('\n      ');

  const gallery = pictured
    .map(shot => {
      const levels = (shot.score.levels || [shot.score.level]).map(badge).join(' ');
      const classes = (shot.score.classes || []).join(', ') || 'no custom class';
      return `<figure>
      <img class="shot" alt="${esc(shot.label)}" src="snapshots/${esc(shot.file)}" />
      <p class="caption">Shot ${esc(shotNo(shot.file))}. ${levels} ${esc(classes)}. ${esc(shot.label)}</p>
    </figure>`;
    })
    .join('\n    ');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Compliance UX evaluation — BUI levels</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@500;600;700&family=Red+Hat+Mono:wght@400;600&family=Red+Hat+Text:wght@400;600&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #0d1117; --surface: #161b22; --border: #30363d; --text: #c9d1d9;
    --text-muted: #8b949e; --accent: #58a6ff; --accent2: #f78166; --accent3: #7ee787;
    --accent4: #d2a8ff; --accent5: #ffa657; --red: #f85149;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Red Hat Text', sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
  .hero { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); padding: 60px 40px; text-align: center; border-bottom: 1px solid var(--border); }
  .hero h1 { font-family: 'Red Hat Display', sans-serif; font-size: 2.4rem; font-weight: 700; margin-bottom: 8px; }
  .hero .subtitle, .hero .date { color: var(--text-muted); }
  .hero .date { font-size: 0.85rem; margin-top: 12px; }
  .container { max-width: 1200px; margin: 0 auto; padding: 40px 24px; }
  .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 16px; }
  .disclaimer { color: var(--text-muted); font-size: 0.92rem; line-height: 1.55; margin-bottom: 8px; }
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 24px 20px; text-align: center; }
  a.stat-card { display: block; text-decoration: none; color: inherit; }
  a.stat-card:hover { border-color: var(--text-muted); }
  .stat-card .number { font-family: 'Red Hat Display', sans-serif; font-size: 2.2rem; font-weight: 700; }
  .stat-card .label { font-size: 0.92rem; margin-top: 4px; font-weight: 600; }
  .stat-card .explainer { color: var(--text-muted); font-size: 0.8rem; margin-top: 6px; line-height: 1.45; }
  .stat-card.blue .number { color: var(--accent); }
  .stat-card.orange .number { color: var(--accent2); }
  .stat-card.green .number { color: var(--accent3); }
  .stat-card.purple .number { color: var(--accent4); }
  .stat-card.yellow .number { color: var(--accent5); }
  #classes, #by-level h3 { scroll-margin-top: 24px; }
  .section { margin-bottom: 48px; }
  .section h2 { font-family: 'Red Hat Display', sans-serif; font-size: 1.5rem; font-weight: 600; margin-bottom: 8px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
  .section h3 { font-family: 'Red Hat Display', sans-serif; font-size: 1.1rem; margin: 22px 0 8px; }
  .section p.desc, .note, .caption { color: var(--text-muted); }
  .section p.desc { margin-bottom: 20px; }
  .bar-row { display: flex; align-items: center; margin-bottom: 8px; gap: 12px; }
  .bar-label { width: 160px; text-align: right; font-size: 0.85rem; color: var(--text-muted); flex-shrink: 0; }
  .bar-track { flex: 1; height: 26px; background: rgba(255,255,255,0.04); border-radius: 4px; overflow: hidden; }
  .bar-fill { height: 100%; border-radius: 4px; display: flex; align-items: center; padding-left: 10px; font-size: 0.78rem; font-weight: 600; color: #fff; min-width: 28px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; background: var(--surface); border-radius: 8px; overflow: hidden; border: 1px solid var(--border); }
  code { font-family: 'Red Hat Mono', monospace; font-size: 0.88em; }
  th { background: rgba(255,255,255,0.04); text-align: left; font-weight: 600; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted); }
  th, td { padding: 12px 16px; border-bottom: 1px solid var(--border); vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  td { font-size: 0.9rem; }
  td a { color: var(--accent); }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
  .badge-blue { background: rgba(88,166,255,0.15); color: var(--accent); }
  .badge-orange { background: rgba(247,129,102,0.15); color: var(--accent2); }
  .badge-green { background: rgba(126,231,135,0.15); color: var(--accent3); }
  .badge-purple { background: rgba(210,168,255,0.15); color: var(--accent4); }
  .badge-yellow { background: rgba(210,153,34,0.2); color: var(--accent5); }
  .insight-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 16px; }
  .insight-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 24px; }
  .insight-card h3 { font-family: 'Red Hat Display', sans-serif; font-size: 1.05rem; margin-bottom: 10px; }
  .insight-card p, .insight-card li { color: var(--text-muted); font-size: 0.9rem; }
  .insight-card ul { padding-left: 18px; margin-top: 8px; }
  .shot { width: 100%; border: 1px solid var(--border); border-radius: 8px; margin: 12px 0 4px; background: #0d1117; }
  .caption { font-size: 0.8rem; margin-bottom: 8px; }
  footer { border-top: 1px solid var(--border); color: var(--text-muted); text-align: center; padding: 28px 16px 40px; font-size: 0.85rem; }
  @media (max-width: 768px) {
    .hero { padding: 40px 20px; }
    .hero h1 { font-size: 1.8rem; }
    .bar-label { width: 92px; }
  }
</style>
</head>
<body>
<header class="hero">
  <h1>Compliance UX evaluation</h1>
  <p class="subtitle">Automation Portal prototype, scored on the Backstage UI ladder from L0 to L6</p>
  <p class="date">Captured ${esc(dateLabel)} · ${pictured.length} screenshots · <a href="${esc(base)}" style="color:#8b949e">${esc(base)}</a></p>
</header>
<main class="container">
<section class="section">
  <h2>Where the screens land</h2>
  <p class="desc">A level is the highest flag on the screen. A label that keeps its own color is L5. Overview is L6 when it draws a trend chart. A launch form is L3 for the scaffolder shell and L6 for the dropdowns. Gray labels add no class.</p>
  <div class="summary-grid">
    <a class="stat-card yellow" href="#level-l5"><div class="number">${counts.L5 || 0}</div><div class="label">L5 views</div><div class="explainer">Any of the nine classes. A color shared by several labels counts once.</div></a>
    <a class="stat-card purple" href="#level-l4"><div class="number">${counts.L4 || 0}</div><div class="label">L4 views</div><div class="explainer">Stock primitives and none of the nine classes. Connect a profile stays here when Available is plain text.</div></a>
    <a class="stat-card blue" href="#level-l3"><div class="number">${counts.L3 || 0}</div><div class="label">L3 views</div><div class="explainer">Inventories, and the three launch forms as fields contributed into the scaffolder.</div></a>
    <a class="stat-card orange" href="#level-l6"><div class="number">${counts.L6 || 0}</div><div class="label">L6 views</div><div class="explainer">The overview trend chart, and the launch dropdowns.</div></a>
    <a class="stat-card yellow" href="#classes"><div class="number">${manifest.summary?.classCount ?? 0}</div><div class="label">Custom CSS classes</div><div class="explainer">Five structural classes, plus four label colors. The model caps this at nine.</div></a>
    <a class="stat-card green" href="#level-l1"><div class="number">${counts.L1 || 0}</div><div class="label">L1 views</div><div class="explainer">Nothing is a stock page used as-is. L2 is empty too.</div></a>
  </div>
  <p class="disclaimer">Each level number is a count of views, not screenshots. A view is one URL, so several shots of the same screen count once. This capture has ${manifest.summary?.views ?? views.length} views and ${pictured.length} screenshots. A view is counted on every level it carries, so the cards overlap. Overview is in the L5 and L6 cards. Inventories is in the L3 and L5 cards. Each launch form is in the L3 and L6 cards. The L5 card is ${counts.L5 || 0} because a filter, an open plan, and an open profile are each their own URL, and Overview and Inventories are included there as well as on another card. The Custom CSS classes card is how many of the nine classes appear in this capture. It is not a view count.</p>
</section>
<section class="section">
  <h2>Read this first</h2>
  <div class="insight-grid">
    <article class="insight-card"><h3>Label colors make the lists L5</h3><p>Policies, baselines, scan history, plans, and profiles are tables and filters. Needs attention, Meets requirements, Completed, and Update available keep their own colors, so those pages are L5. Connect a profile has none of those labels.</p></article>
    <article class="insight-card"><h3>The launches are not stock dropdowns</h3><p>Assessment, verification, and remediation open a scaffolder template. Next, Review, and Cancel are stock. The profile, inventory, credential, and saved remediation pickers are Material UI selects, so the form is L3 and L6.</p></article>
    <article class="insight-card"><h3>Nine custom classes</h3><p>Five structural classes: gold rail, green rail, red rail, purple banner, and the purple New pill. Four label colors, each counted once. Gray labels such as No result, Not configured, Active, Unchanged, and Available add no class.</p></article>
    <article class="insight-card"><h3>One component is L6</h3><p>The overview trend chart cannot be built from Backstage UI primitives. Drop it and Overview stays L5 when the rails remain. Drop the rails too and Overview is L4.</p></article>
  </div>
</section>
<section class="section">
  <h2>Screens per level</h2>
  <p class="desc">Count of views, not of screenshots. Several shots are the same view with another tab selected. The level rules are unchanged from the refined pass.</p>
  <div class="bar-chart">
    ${bars}
  </div>
  <table>
    <thead><tr><th>Level</th><th>Meaning</th><th>What landed here</th></tr></thead>
    <tbody>
      ${meaningRows}
    </tbody>
  </table>
</section>
<section class="section" id="by-level">
  <h2>Components that flag each level</h2>
  <p class="desc">One table per level. The last column is only the components that put the page at that level. A page can appear twice when one component is higher than the rest. Overview is L6 because of the chart, and its rails are listed under L5. The launch forms are L3 as a stock scaffolder with plugin fields, and those dropdowns are listed again under L6.</p>
  ${levelTables}
</section>
<section class="section">
  <h2 id="classes">Custom CSS classes</h2>
  <p class="desc">Nine classes cover every L5 flag. The first five are structural. The last four are label colors. A color reused on another label counts as one class. Gray labels add no class.</p>
  <table>
    <thead><tr><th>Class</th><th>Where it is used</th></tr></thead>
    <tbody>
      ${classRows}
    </tbody>
  </table>
</section>
<section class="section" id="l5-to-l4">
  <h2>What can move from L5 to L4</h2>
  <p class="desc">L4 is a new page built from stock primitives and none of the nine classes. Connect a profile is the reference: a card, a description list, and buttons, with Available as plain text. Neutral, info, success, warning, and danger are tokens the primitive already ships, so they add no class. A new hex, a left rail, or a purple treatment stays L5. On PatternFly, <code>Label status</code> is that token. <code>Label color</code> (green, orange, red, purple, gold) is a palette, and the class remains.</p>
  <p class="desc">${l5ToL4} of the ${l5Views.length} L5 views become L4 if every class on them takes the swap below. Overview stays L6 while the chart remains. Inventories stays L3, because that screen is columns on a stock list rather than a new page.</p>
  <h3>Stock swap for each class</h3>
  <table>
    <thead><tr><th>Class</th><th>L4 alternative</th><th>Backstage UI</th><th>PatternFly</th><th>Material UI</th></tr></thead>
    <tbody>
      ${swapRows}
    </tbody>
  </table>
  <h3>Where each L5 view lands</h3>
  <table>
    <thead><tr><th>Page</th><th>Shots</th><th>Classes on it now</th><th>After the swap</th></tr></thead>
    <tbody>
      ${viewSwapRows}
    </tbody>
  </table>
</section>
<section class="section">
  <h2>Screenshots</h2>
  <p class="desc">Each shot scored with the same classifier. The badge is the level. The caption lists the classes found on that screen.</p>
  ${gallery}
</section>
</main>
<footer>Compliance UX evaluation · L0–L6 · nine classes · ${esc(dateLabel)}</footer>
</body>
</html>
`;

  const file = path.join(root, 'ui-evaluation.html');
  fs.writeFileSync(file, html);
  return file;
}
