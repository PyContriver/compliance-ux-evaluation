/**
 * Backstage UI levels for a Compliance screen, using the same rules as
 * result-report.md.
 *
 * Nine custom classes. A color shared by several labels counts once.
 * Gray labels add no class. The screen level is the highest flag on it.
 * A launch form is L3 for the scaffolder shell and L6 for the dropdowns.
 * Overview is L6 because of the chart, and its rails and pills stay L5.
 */

export const CLASSES = [
  { id: 'gold-rail', name: 'Gold stat rail' },
  { id: 'green-rail', name: 'Green stat rail' },
  { id: 'red-rail', name: 'Red stat rail' },
  { id: 'purple-banner', name: 'Purple banner' },
  { id: 'purple-new', name: 'Purple New pill' },
  { id: 'green-status', name: 'Green status pill' },
  { id: 'orange-status', name: 'Orange status pill' },
  { id: 'amber-status', name: 'Amber status pill' },
  { id: 'red-severity', name: 'Red severity pill' },
];

const CLASS_NAME = Object.fromEntries(CLASSES.map(item => [item.id, item.name]));

/** Colored labels. The class is the color, not the word. */
const LABEL_CLASS = {
  'Meets requirements': 'green-status',
  Completed: 'green-status',
  'Active baseline': 'green-status',
  Ready: 'green-status',
  'Applied successfully': 'green-status',
  Applied: 'green-status',
  Fixed: 'green-status',
  'Needs attention': 'orange-status',
  Resurfaced: 'orange-status',
  'Baseline drift': 'orange-status',
  'Needs review': 'amber-status',
  'Update available': 'amber-status',
  Medium: 'amber-status',
  High: 'red-severity',
};

/** Neutral pills. These words do not add a class. */
export const GRAY_LABELS = new Set([
  'No result',
  'Not configured',
  'Active',
  'Unchanged',
  'Assessment only',
  'High disruption',
  'Breaks AAP connectivity',
  'Configurable',
  'Manual only',
  'Conformant',
  'Assessment',
  'Verification',
  'Remediation',
  'Available',
]);

const KNOWN_LABELS = new Set([...Object.keys(LABEL_CLASS), ...GRAY_LABELS, 'New']);

const LEVEL_RANK = { L0: 0, L1: 1, L2: 2, L3: 3, L4: 4, L5: 5, L6: 6 };

export function kindFrom({ url = '', label = '', headings = [] }) {
  const headingText = headings.join(' ');
  const haystack = `${label} ${headingText}`;
  if (label === 'portal-sidebar' || label.startsWith('portal-sidebar')) return 'sidebar';
  if (/self-service\/create|\/create\/templates\/default\/compliance-|localMockFilter=/.test(url)) {
    return 'launch';
  }
  if (
    /settingsTab=inventories|\/compliance\/inventories(?:\/|$|\?)/i.test(url) ||
    /__Inventories\b/i.test(label)
  ) {
    return 'inventories';
  }
  if (/connect a profile/i.test(haystack) || /Choose an available compliance profile/i.test(haystack)) {
    return 'connect';
  }
  return 'screen';
}

/**
 * @param {{ kind?: string, rails?: string[], pills?: {text: string, tone: string}[], purpleBanner?: boolean, hasChart?: boolean }} inspection
 */
export function classify(inspection) {
  const classes = new Set();
  const ignored = [];

  for (const rail of inspection.rails || []) {
    if (rail === 'gold') classes.add('gold-rail');
    if (rail === 'green') classes.add('green-rail');
    if (rail === 'red') classes.add('red-rail');
  }
  if (inspection.purpleBanner) classes.add('purple-banner');

  const toneByLabel = new Map();
  for (const pill of inspection.pills || []) {
    const text = String(pill.text || '').replace(/\s+/g, ' ').trim();
    if (!KNOWN_LABELS.has(text)) continue;
    const tone = pill.tone || 'gray';
    const previous = toneByLabel.get(text);
    if (!previous || (previous === 'gray' && tone !== 'gray')) toneByLabel.set(text, tone);
  }

  for (const [text, tone] of toneByLabel) {
    if (GRAY_LABELS.has(text) || tone === 'gray') {
      ignored.push(text);
      continue;
    }
    if (text === 'New') {
      if (tone === 'purple') classes.add('purple-new');
      else ignored.push(text);
      continue;
    }
    const mapped = LABEL_CLASS[text];
    if (mapped) classes.add(mapped);
  }

  const classIds = [...classes];
  const classNames = classIds.map(id => CLASS_NAME[id]);
  const kind = inspection.kind || 'screen';
  const levels = [];

  if (kind === 'sidebar') levels.push('L0');
  else if (kind === 'launch') levels.push('L3', 'L6');
  else if (kind === 'inventories') {
    // Inventories stays L3. Colored labels on that list add L5 on top.
    levels.push('L3');
    if (classIds.length) levels.push('L5');
  } else if (inspection.hasChart) {
    levels.push('L6');
    if (classIds.length) levels.push('L5');
  } else if (classIds.length) levels.push('L5');
  else levels.push('L4');

  const level = levels.slice().sort((a, b) => LEVEL_RANK[b] - LEVEL_RANK[a])[0];

  return {
    level,
    levels,
    classes: classNames,
    classIds,
    ignoredLabels: [...new Set(ignored)],
  };
}

export function summarize(shots) {
  const views = new Map();
  const classIds = new Set();
  for (const shot of shots) {
    if (!shot.score) continue;
    const key = shot.view || shot.label;
    const view = views.get(key) || { levels: new Set() };
    for (const level of shot.score.levels || [shot.score.level]) view.levels.add(level);
    for (const id of shot.score.classIds || []) classIds.add(id);
    views.set(key, view);
  }
  const counts = { L0: 0, L1: 0, L2: 0, L3: 0, L4: 0, L5: 0, L6: 0 };
  for (const view of views.values()) {
    for (const level of view.levels) counts[level] += 1;
  }
  return {
    classCount: classIds.size,
    classes: [...classIds].map(id => CLASS_NAME[id]),
    counts,
    views: views.size,
  };
}

/** Runs in the browser. Kept self-contained so Playwright can serialize it. */
export function inspectPage() {
  const textOf = el => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();

  function rgb(value) {
    const match = String(value).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return null;
    const alpha = match[4] === undefined ? 1 : Number(match[4]);
    if (alpha < 0.2) return null;
    return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) };
  }

  function tone(color) {
    if (!color) return null;
    const max = Math.max(color.r, color.g, color.b);
    const min = Math.min(color.r, color.g, color.b);
    if (max < 30 || (max === 0 ? 0 : (max - min) / max) < 0.22) return 'gray';
    const r = color.r / 255;
    const g = color.g / 255;
    const b = color.b / 255;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const d = mx - mn;
    let hue = 0;
    if (d !== 0) {
      if (mx === r) hue = ((g - b) / d) % 6;
      else if (mx === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      hue = Math.round(hue * 60);
      if (hue < 0) hue += 360;
    }
    if (hue >= 260 && hue <= 325) return 'purple';
    if (hue >= 75 && hue <= 170) return 'green';
    // The pass-rate rail is gold. On this prototype that bar sits near hue 28.
    if (hue >= 20 && hue < 75) return 'gold';
    if (hue >= 18 && hue < 20) return 'amber';
    if (hue < 18 || hue >= 345) return 'red';
    return 'other';
  }

  const known = new Set([
    'Meets requirements',
    'Completed',
    'Active baseline',
    'Ready',
    'Applied successfully',
    'Applied',
    'Fixed',
    'Needs attention',
    'Resurfaced',
    'Baseline drift',
    'Needs review',
    'Update available',
    'Medium',
    'High',
    'New',
    'No result',
    'Not configured',
    'Active',
    'Unchanged',
    'Assessment only',
    'High disruption',
    'Breaks AAP connectivity',
    'Configurable',
    'Manual only',
    'Conformant',
    'Assessment',
    'Verification',
    'Remediation',
    'Available',
  ]);

  const rails = new Set();
  const pills = [];
  let purpleBanner = false;

  function noteRail(railTone) {
    if (railTone === 'green') rails.add('green');
    else if (railTone === 'gold') rails.add('gold');
    else if (railTone === 'red' || railTone === 'amber') rails.add('red');
  }

  function sideTone(width, color) {
    if ((parseFloat(width) || 0) < 1) return null;
    return tone(rgb(color));
  }

  for (const el of document.querySelectorAll('body *')) {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue;

    const left = parseFloat(style.borderLeftWidth) || 0;
    const top = parseFloat(style.borderTopWidth) || 0;
    const right = parseFloat(style.borderRightWidth) || 0;
    const bottom = parseFloat(style.borderBottomWidth) || 0;
    if (left >= 3 && top < 2 && right < 2 && bottom < 2 && rect.height >= 28) {
      noteRail(sideTone(style.borderLeftWidth, style.borderLeftColor));
    }
    if (rect.width <= 8 && rect.height >= 28) noteRail(tone(rgb(style.backgroundColor)));

    const before = getComputedStyle(el, '::before');
    const beforeWidth = parseFloat(before.width) || 0;
    if (before.content && before.content !== 'none' && beforeWidth >= 2 && beforeWidth <= 10) {
      noteRail(tone(rgb(before.backgroundColor)));
    }

    const label = textOf(el);
    const radius = parseFloat(style.borderRadius) || 0;
    const borderTones = [
      sideTone(style.borderTopWidth, style.borderTopColor),
      sideTone(style.borderRightWidth, style.borderRightColor),
      sideTone(style.borderBottomWidth, style.borderBottomColor),
      sideTone(style.borderLeftWidth, style.borderLeftColor),
    ].filter(Boolean);
    const bgTone = tone(rgb(style.backgroundColor));
    const chipTone = [bgTone, ...borderTones].find(item => item && item !== 'gray') || 'gray';

    if (known.has(label) && radius >= 4 && rect.height >= 14 && rect.height <= 44 && rect.width <= 280) {
      pills.push({ text: label, tone: chipTone });
    }

    const purpleSides = borderTones.filter(item => item === 'purple').length;
    if (purpleSides >= 2 && rect.width >= 320 && rect.height >= 44 && rect.height <= 220 && label.length > 24) {
      purpleBanner = true;
    }
  }

  const hasChart = [...document.querySelectorAll('svg')].some(svg => {
    const rect = svg.getBoundingClientRect();
    if (rect.width < 240 || rect.height < 100) return false;
    return svg.querySelector('polyline, path, circle') != null;
  });

  const headings = [...document.querySelectorAll('h1, h2, h3')]
    .map(node => textOf(node))
    .filter(Boolean)
    .slice(0, 8);

  return { headings, rails: [...rails], pills, purpleBanner, hasChart };
}
