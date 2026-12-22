import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'artifacts');
const port = Number(process.env.PORT || 4174);
const baseUrl = `http://127.0.0.1:${port}`;

async function waitForServer(url, timeoutMs = 15_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const server = spawn(process.execPath, [path.join(__dirname, 'serve-dist.mjs')], {
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore'
  });

  try {
    await waitForServer(baseUrl);
    const browser = await chromium.launch();
    try {
      const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await desktop.goto(baseUrl, { waitUntil: 'networkidle' });
      await desktop.screenshot({ path: path.join(outDir, 'ui-student-overview.png'), fullPage: false });

      await desktop.getByRole('tab', { name: 'Educator / Coach', exact: true }).click();
      await desktop.waitForTimeout(250);
      await desktop.screenshot({ path: path.join(outDir, 'ui-educator-console.png'), fullPage: false });

      const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await phone.goto(baseUrl, { waitUntil: 'networkidle' });
      await phone.screenshot({ path: path.join(outDir, 'ui-phone-overview.png'), fullPage: false });

      console.log('Captured UI screenshots in artifacts/.');
    } finally {
      await browser.close();
    }
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
