import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = 'http://localhost:3000';

// All routes to capture. Account IDs come from prior session inventory.
const CASCADE = 'cmoea6x7w000l76xahjvbs1vp';
const RIVERSTONE = 'cmoea6xat000t76xarl1tb9yk';

const routes = [
  ['dashboard', '/dashboard'],
  ['forecast', '/forecast'],
  ['forecast-month-may-2026', '/forecast/month/may-2026'],
  ['dunning', '/dunning'],
  ['queue-mine', '/queue'],
  ['queue-all', '/queue?scope=all'],
  ['accounts', '/accounts'],
  ['email-log', '/email-log'],
  ['promises', '/promises'],
  ['disputes', '/disputes'],
  ['escalations', '/escalations'],
  ['settings', '/settings'],
  ['admin', '/admin'],
  ['account-cascade-overview', `/accounts/${CASCADE}`],
  ['account-cascade-reminder', `/accounts/${CASCADE}/reminder`],
  ['account-cascade-promise', `/accounts/${CASCADE}/promise`],
  ['account-cascade-dispute', `/accounts/${CASCADE}/dispute`],
  ['account-cascade-escalate', `/accounts/${CASCADE}/escalate`],
  ['account-cascade-note', `/accounts/${CASCADE}/note`],
  ['account-cascade-pause', `/accounts/${CASCADE}/pause`],
  ['account-riverstone-overview', `/accounts/${RIVERSTONE}`],
  ['account-riverstone-dispute', `/accounts/${RIVERSTONE}/dispute`],
];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

for (const [name, path] of routes) {
  const url = BASE + path;
  process.stdout.write(`[${name}] ${url} ... `);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
    console.log('ok');
  } catch (e) {
    console.log('FAIL:', e.message);
  }
}

await browser.close();
console.log('Done. Files saved in ./screenshots/');
