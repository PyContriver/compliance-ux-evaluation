/**
 * Walk the Compliance area of an Automation Portal prototype.
 *
 * Reads UX_eval/.env:
 *   PORTAL_BASE_URL  origin plus any path prefix, no trailing slash
 *   START_PATH       optional, default /compliance
 *
 * Opens the portal, clicks the Compliance sidebar link, then visits every
 * Compliance tab, nested tab, and one screen of each detail family
 * (policy, assessment, verification, remediation run, plan, profile).
 * Action buttons that open a dialog or menu are captured and dismissed.
 *
 * Screenshots land in ./snapshots. Each shot is scored with rubric.mjs,
 * the same L0–L6 rules as result-report.md. The score is stored on the
 * shot in ./manifest.json.
 *
 *   npm install
 *   npx playwright install chromium
 *   npm run evaluate
 *
 * Score the URLs already listed in manifest.json without replacing screenshots:
 *   node evaluate.mjs --score-only
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { classify, inspectPage, kindFrom, summarize } from './rubric.mjs';
import { writeReport } from './reportHtml.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const snapDir = path.join(root, 'snapshots');

function loadEnv(file) {
  const values = {};
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const index = trimmed.indexOf('=');
    values[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim();
  }
  return values;
}

const env = loadEnv(path.join(root, '.env'));
if (!env.PORTAL_BASE_URL) {
  throw new Error('Set PORTAL_BASE_URL in UX_eval/.env');
}

let base = env.PORTAL_BASE_URL.replace(/\/$/, '');
let startPath = env.START_PATH || '/compliance';
const complianceAt = base.indexOf('/compliance');
if (complianceAt >= 0) {
  startPath = base.slice(complianceAt);
  base = base.slice(0, complianceAt);
}

const scoreOnly = process.argv.includes('--score-only');

fs.mkdirSync(snapDir, { recursive: true });
if (!scoreOnly) {
  for (const file of fs.readdirSync(snapDir)) {
    if (file.endsWith('.png')) fs.unlinkSync(path.join(snapDir, file));
  }
}

const shots = [];

function slug(value) {
  return String(value)
    .replace(/https?:\/\/[^/]+/g, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 140);
}

function compliancePath(href) {
  const prefix = new URL(base).pathname.replace(/\/$/, '');
  const url = new URL(href, `${base}/`);
  if (prefix && prefix !== '/' && url.pathname.startsWith('/compliance')) {
    url.pathname = `${prefix}${url.pathname}`;
  }
  const marker = '/compliance';
  const index = url.pathname.indexOf(marker);
  if (index < 0) return null;
  return { url, path: url.pathname.slice(index) };
}

/** One representative URL per kind of Compliance screen. */
function family(href) {
  const parsed = compliancePath(href);
  if (!parsed) return null;
  const { url, path: route } = parsed;
  if (route === '/compliance') return '/compliance/overview';
  const runType = url.searchParams.get('policyRunType');
  if (runType) return `${route}|run|${runType}`;
  if (url.searchParams.get('planId')) return `${route}|plan`;
  if (route.startsWith('/compliance/profiles')) return `${route}|profile`;
  if (url.searchParams.get('policyProfileId') && url.searchParams.get('policyInventoryId')) {
    return `${route}|policy`;
  }
  if (url.searchParams.get('profileId')) {
    return `${route}|settings-profile|${url.searchParams.get('profileDetailTab') || url.searchParams.get('settingsTab') || 'main'}`;
  }
  const filters = ['policyPostureFilter', 'policyFindingsFilter', 'policyProfileFilter'].filter(
    key => url.searchParams.has(key),
  );
  if (filters.length) return `${route}|filter|${filters.join('+')}`;
  return route;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(20000);
page.on('download', download => download.cancel().catch(() => {}));

async function scoreCurrentPage(label) {
  const inspection = await page.evaluate(inspectPage).catch(() => ({
    headings: [],
    rails: [],
    pills: [],
    purpleBanner: false,
    hasChart: false,
  }));
  const kind = kindFrom({ url: page.url(), label, headings: inspection.headings });
  return classify({ ...inspection, kind });
}

async function shoot(label) {
  await page.waitForTimeout(350);
  const index = String(shots.length + 1).padStart(2, '0');
  const file = `${index}-${slug(label)}.png`;
  const headings = await page
    .evaluate(() =>
      [...document.querySelectorAll('h1,h2,h3')]
        .map(node => node.innerText.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .slice(0, 8),
    )
    .catch(() => []);
  const score = await scoreCurrentPage(label);
  if (!scoreOnly) {
    await page.screenshot({ path: path.join(snapDir, file), fullPage: true });
  }
  shots.push({ file: scoreOnly ? null : file, label, url: page.url(), headings, score });
  console.log(score.level, score.classes.join(', ') || '(no custom class)', file, page.url());
}

async function waitForCompliance() {
  await page
    .getByRole('tab', { name: 'Overview', exact: true })
    .first()
    .waitFor({ timeout: 20000 })
    .catch(() => {});
}

async function clickNestedTabs(trail) {
  const seen = new Set();
  let foundNew = true;
  let rounds = 0;
  while (foundNew && rounds < 6) {
    rounds += 1;
    foundNew = false;
    const lists = await page.locator('[role="tablist"]').all();
    for (const list of lists) {
      const aria = (await list.getAttribute('aria-label')) || 'tabs';
      if (aria === 'Toolbar tabs' || aria === 'Compliance') continue;
      const tabs = await list.getByRole('tab').all();
      for (const tab of tabs) {
        const name = ((await tab.innerText()) || '').trim().split('\n')[0];
        const key = `${aria}::${name}`;
        if (!name || seen.has(key)) continue;
        seen.add(key);
        foundNew = true;
        if ((await tab.getAttribute('aria-selected')) !== 'true') {
          await tab.click().catch(() => {});
          await page.waitForTimeout(400);
        }
        await shoot(`${trail}__${aria}__${name}`);
      }
    }
  }
}

const ACTION =
  /launch|connect|export|create|add|set as|edit|new |scan|baseline|remediat/i;
const SKIP = /^(controls|info|×|x)$/i;

async function captureExpandedRow(trail) {
  const expander = page.locator('main [aria-expanded="false"]').first();
  if (!(await expander.isVisible().catch(() => false))) return;
  await expander.click().catch(() => {});
  await page.waitForTimeout(300);
  await shoot(`${trail}__expanded-row`);
}

async function captureActions(trail) {
  const buttons = await page.getByRole('button').all();
  const names = [];
  for (const button of buttons) {
    const name = ((await button.innerText().catch(() => '')) || '').trim().split('\n')[0];
    if (!name || SKIP.test(name) || /^show \d+/i.test(name) || /^administration/i.test(name)) {
      continue;
    }
    if (!ACTION.test(name)) continue;
    if (!names.includes(name)) names.push(name);
  }
  for (const name of names) {
    const before = page.url();
    const beforeText = await page.locator('main').innerText().catch(() => '');
    const button = page.getByRole('button', { name, exact: true }).first();
    if (!(await button.isVisible().catch(() => false))) continue;
    try {
      await button.click({ timeout: 5000 });
    } catch {
      continue;
    }
    await page.waitForTimeout(400);
    const dialog = page.getByRole('dialog').first();
    const menu = page.getByRole('menu').or(page.getByRole('listbox')).first();
    if (page.url() !== before) {
      if (/self-service\/create/.test(page.url())) {
        await page.locator('h1, h2').first().waitFor({ timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(600);
      } else {
        await waitForCompliance();
      }
      await shoot(`${trail}__action__${name}`);
      await page.goto(before, { waitUntil: 'commit', timeout: 30000 });
      await waitForCompliance();
    } else if (await dialog.isVisible().catch(() => false)) {
      await shoot(`${trail}__dialog__${name}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
    } else if (await menu.isVisible().catch(() => false)) {
      await shoot(`${trail}__menu__${name}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
    } else if ((await page.locator('main').innerText().catch(() => '')) !== beforeText) {
      await shoot(`${trail}__panel__${name}`);
      const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
      if (await cancel.isVisible().catch(() => false)) {
        await cancel.click().catch(() => {});
      } else {
        await page.goto(before, { waitUntil: 'commit', timeout: 30000 });
      }
      await waitForCompliance();
    }
  }
}

function collectLinks() {
  return page.evaluate(() =>
    [...document.querySelectorAll('a[href]')]
      .map(anchor => anchor.getAttribute('href') || '')
      .filter(href => href.includes('/compliance')),
  );
}

async function captureCompliance() {
await page.goto(base, { waitUntil: 'commit', timeout: 30000 }).catch(async () => {
  await page.goto(`${base}/compliance/overview`, { waitUntil: 'commit', timeout: 30000 });
});
const sidebar = page.getByRole('link', { name: 'Compliance', exact: true }).first();
const sidebarReady = await sidebar
  .waitFor({ timeout: 15000 })
  .then(() => true)
  .catch(() => false);
if (sidebarReady) {
  await shoot('portal-sidebar');
  await sidebar.click();
} else {
  await page.goto(base + startPath, { waitUntil: 'commit', timeout: 30000 });
}
await waitForCompliance();
if (!(await page.getByRole('tab', { name: 'Overview', exact: true }).first().isVisible().catch(() => false))) {
  await page.goto(`${base}/compliance/overview`, { waitUntil: 'commit', timeout: 30000 });
  await waitForCompliance();
}

const tabLocator = page.locator('[role="tablist"][aria-label="Compliance"] [role="tab"]');
await tabLocator.first().waitFor({ timeout: 20000 }).catch(() => {});
let toolbar = await tabLocator
  .evaluateAll(els =>
    els
      .map(el => ({
        name: (el.innerText || '').trim().split('\n')[0],
        href: el.getAttribute('href') || '',
      }))
      .filter(tab => tab.name && tab.href),
  )
  .catch(() => []);
if (!toolbar.length) {
  toolbar = [
    ['Overview', '/compliance/overview'],
    ['Inventories', '/compliance/inventories'],
    ['Policy scopes', '/compliance/policies'],
    ['Scan history', '/compliance/scan-history'],
    ['Remediation plans', '/compliance/remediations'],
    ['Baselines', '/compliance/baselines'],
    ['Settings', '/compliance/settings'],
  ].map(([name, path]) => ({ name, href: path }));
}
const families = new Map();

for (const tab of toolbar) {
  try {
    await page.keyboard.press('Escape').catch(() => {});
    const target = new URL(tab.href, `${base}/`).href;
    await page.goto(target, { waitUntil: 'commit', timeout: 30000 });
    await waitForCompliance();
    await page.waitForTimeout(500);
    await shoot(`tab__${tab.name}`);
    await clickNestedTabs(`tab__${tab}`);
    await captureExpandedRow(`tab__${tab}`);
    for (const href of await collectLinks()) {
      const key = family(href);
      if (key && !families.has(key)) families.set(key, href);
    }
    await captureActions(`tab__${tab}`);
  } catch (error) {
    console.error('FAIL tab', tab, error.message);
    shots.push({ file: null, label: `tab__${tab}`, url: page.url(), error: error.message });
  }
}

const seeded = new URL(
  '/compliance/policies?policyDetailTab=overview&policyProfileId=rhel9-cis-l1&policyInventoryId=staging-linux&policyRunId=mock-verification-run-rhel9&policyRunType=Verification&policyRunTab=overview',
  base,
);
const seededKey = family(seeded.href);
if (seededKey && !families.has(seededKey)) families.set(seededKey, seeded.href);

const visited = new Set(shots.map(shot => family(shot.url) || shot.url));
for (const [key, href] of families) {
  if (visited.has(key)) continue;
  const parsed = compliancePath(href);
  if (!parsed) continue;
  try {
    await page.goto(parsed.url.href, { waitUntil: 'commit', timeout: 30000 });
    await waitForCompliance();
    await page.waitForTimeout(500);
    await shoot(`family__${key}`);
    await clickNestedTabs(`family__${key}`);
    await captureExpandedRow(`family__${key}`);
    await captureActions(`family__${key}`);
    visited.add(key);
  } catch (error) {
    console.error('FAIL family', key, error.message);
    shots.push({ file: null, label: `family__${key}`, url: href, error: error.message });
  }
}

  const launches = [
    ['launch-assessment', '/self-service/create/templates/default/compliance-assessment?localMockFilter=assessment&flowVariant=embedded'],
    ['launch-verification', '/self-service/create/templates/default/compliance-verification?localMockFilter=verification&flowVariant=embedded'],
    ['launch-remediation', '/self-service/create/templates/default/compliance-remediation?localMockFilter=remediation&flowVariant=embedded'],
  ];
  for (const [label, path] of launches) {
    try {
      await page.goto(`${base}${path}`, { waitUntil: 'commit', timeout: 30000 });
      const ready = await page
        .getByText(/compliance profile/i)
        .first()
        .waitFor({ timeout: 12000 })
        .then(() => true)
        .catch(() => false);
      if (!ready) {
        console.error('FAIL launch', label);
        continue;
      }
      await page.waitForTimeout(500);
      await shoot(label);
    } catch (error) {
      console.error('FAIL launch', label, error.message);
    }
  }

  try {
    await page.goto(`${base}/compliance/settings`, { waitUntil: 'commit', timeout: 30000 });
    await page.getByRole('heading', { name: 'Profiles' }).waitFor({ timeout: 15000 });
    const connect = page
      .getByRole('button', { name: /Connect a profile/ })
      .or(page.getByRole('link', { name: /Connect a profile/ }));
    if (await connect.first().isVisible().catch(() => false)) {
      await connect.first().click();
      await page
        .getByText('Choose an available compliance profile')
        .first()
        .waitFor({ timeout: 8000 })
        .catch(() => {});
      await page.waitForTimeout(400);
      await shoot('connect-a-profile');
    }
  } catch (error) {
    console.error('FAIL connect', error.message);
  }

  return families;
}

function viewKey(shot) {
  const kind = kindFrom({ url: shot.url || '', label: shot.label || '', headings: shot.headings || [] });
  if (kind === 'sidebar') return 'sidebar';
  if (kind === 'launch') {
    const template = String(shot.url).match(/compliance-(assessment|verification|remediation)/);
    return `launch:${template ? template[1] : shot.label}`;
  }
  if (kind === 'inventories') return 'inventories';
  if (kind === 'connect') return 'connect';
  return family(shot.url || '') || shot.label;
}

function writeManifest(manifestFamilies, capturedAt) {
  for (const shot of shots) shot.view = viewKey(shot);
  const summary = summarize(shots);
  fs.writeFileSync(
    path.join(root, 'manifest.json'),
    JSON.stringify(
      {
        base,
        capturedAt: capturedAt || new Date().toISOString(),
        scoredAt: new Date().toISOString(),
        summary,
        families: manifestFamilies,
        shots,
      },
      null,
      2,
    ),
  );
  console.log(`classes ${summary.classCount}: ${summary.classes.join(', ') || 'none'}`);
  console.log(
    Object.entries(summary.counts)
      .map(([level, count]) => `${level} ${count}`)
      .join(', '),
  );
  console.log(`${shots.length} shots, ${summary.views} views`);
  const report = writeReport(root, {
    base,
    capturedAt: capturedAt || new Date().toISOString(),
    summary,
    shots,
  });
  console.log(`wrote ${report}`);
}

if (scoreOnly) {
  const existing = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  for (const shot of existing.shots || []) {
    if (!shot.url) {
      shots.push(shot);
      continue;
    }
    try {
      await page.goto(shot.url, { waitUntil: 'commit', timeout: 30000 });
      await page.locator('h1, h2').first().waitFor({ timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(500);
      const score = await scoreCurrentPage(shot.label || '');
      shots.push({ ...shot, headings: shot.headings, score });
      console.log(score.level, (score.classes || []).join(', ') || '(no custom class)', shot.label);
    } catch (error) {
      console.error('FAIL score', shot.label, error.message);
      shots.push({ ...shot, error: error.message });
    }
  }
  writeManifest(existing.families || [], existing.capturedAt);
} else {
  const families = await captureCompliance();
  writeManifest([...families.keys()]);
}

await browser.close();
