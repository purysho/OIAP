import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';

const read = (relative: string) => readFileSync(new URL(`../${relative}`, import.meta.url), 'utf8');

const FIXED_ASSETS = [
  'OAIP-Windows-x64-Setup.exe',
  'OAIP-macOS-arm64.dmg',
  'OAIP-macOS-x64.dmg',
  'OAIP-Linux-x64.AppImage',
  'OAIP-Linux-x64.deb'
];

describe('desktop shell, release workflow and one-click install contract', () => {
  test('electron-builder emits the fixed installer asset names with a bundled icon', () => {
    const builder = read('electron-builder.yml');
    expect(builder).toContain('appId: com.purysho.oaip');
    expect(builder).toContain('productName: OAIP');
    expect(builder).toContain('OAIP-Windows-${arch}-Setup.${ext}');
    expect(builder).toContain('OAIP-macOS-${arch}.${ext}');
    expect(builder).toContain('OAIP-Linux-x64.${ext}');
    expect(builder).toContain('executableName: oaip');
    expect(builder).toContain('dist/**/*');
    expect(builder).toContain('electron/**/*');
    expect(existsSync(new URL('../electron/main.cjs', import.meta.url))).toBe(true);
    expect(existsSync(new URL('../desktop-assets/icon.png', import.meta.url))).toBe(true);
  });

  test('Electron main process keeps the offline, sandboxed security posture', () => {
    const main = read('electron/main.cjs');
    expect(main).toContain('contextIsolation: true');
    expect(main).toContain('nodeIntegration: false');
    expect(main).toContain('sandbox: true');
    expect(main).toContain('webSecurity: true');
    expect(main).toContain('webviewTag: false');
    expect(main).toContain('setPermissionRequestHandler');
    expect(main).toContain('setPermissionCheckHandler');
    expect(main).toContain('onBeforeRequest');
    expect(main).toContain('shell.openExternal');
    expect(main).toContain("'.ttf': 'font/ttf'");
    expect(main).toContain("APP_SCHEME = 'oaip'");
    expect(main).toContain('SMOKE_OK');
    // Blocks any request that is not the private bundle scheme, devtools or in-memory URLs.
    expect(main).toContain('url.startsWith(`${APP_SCHEME}://`)');
    expect(main).toContain("url.startsWith('devtools://')");
  });

  test('desktop-release workflow builds candidates on main and publishes only on matching tags', () => {
    const workflow = read('.github/workflows/desktop-release.yml');
    expect(workflow).toContain('branches: [main]');
    expect(workflow).toContain('tags:');
    expect(workflow).toContain("- 'v*'");
    expect(workflow).toContain('is_release');
    expect(workflow).toContain('--publish never');
    expect(workflow).toContain('--smoke');
    expect(workflow).toContain('SHA256SUMS.txt');
    expect(workflow).toContain('Refusing to overwrite');
    expect(workflow).toContain('--verify-tag');
    for (const asset of FIXED_ASSETS) {
      expect(workflow).toContain(asset);
    }

    // macOS builds stay on the Intel runner: GitHub's arm64 hosted pool (macos-14/15)
    // regularly fails to allocate, so arm64 is cross-built and checked for its slices.
    expect(workflow).not.toMatch(/os:\s*macos-1[45]\s*$/m);
    expect(workflow).toContain('os: macos-15-intel');
    expect(workflow).toContain('--mac dmg --arm64 --publish never');
    expect(workflow).toContain('lipo -archs "$APP"');
    expect(workflow).toContain('Electron Framework.framework/Electron Framework"');
    expect(workflow).toContain('codesign --verify --deep --strict "$BUNDLE"');
  });

  test('README download buttons point at the published v1.0.0 release assets', () => {
    const readme = read('README.md');
    // Reference-style links point at the fixed release assets.
    for (const asset of FIXED_ASSETS) {
      expect(readme).toContain(`https://github.com/purysho/OAIP/releases/latest/download/${asset}`);
    }
    expect(readme).toContain('https://github.com/purysho/OAIP/releases/latest/download/SHA256SUMS.txt');

    // All five desktop badges show the live v1.0.0 release label (no "pending" left).
    const desktopBadges = readme
      .split('\n')
      .filter((line) => /^\[!\[(Download for|macOS Intel)/.test(line));
    expect(desktopBadges.length).toBe(5);
    for (const badge of desktopBadges) {
      expect(decodeURIComponent(badge).toLowerCase()).toContain('v1.0.0');
      expect(decodeURIComponent(badge).toLowerCase()).not.toContain('pending');
    }
    expect(readme).toContain('Release v1.0.0 is live');
  });

  test('one-click PWA install: beforeinstallprompt button is wired and skipped in desktop builds', () => {
    const app = read('src/App.tsx');
    expect(app).toContain("addEventListener('beforeinstallprompt'");
    expect(app).toContain("addEventListener('appinstalled'");
    expect(app).toContain('Install app');
    expect(app).toContain('installPrompt.prompt()');
    expect(app).toContain("typeof __DESKTOP__ !== 'undefined'");

    const mainTsx = read('src/main.tsx');
    expect(mainTsx).toContain('!__DESKTOP__');

    const vite = read('vite.config.ts');
    expect(vite).toContain("mode === 'desktop'");
    expect(vite).toContain('__DESKTOP__: JSON.stringify(desktop)');

    const pkg = JSON.parse(read('package.json')) as { main?: string; scripts?: Record<string, string> };
    expect(pkg.main).toBe('electron/main.cjs');
    expect(pkg.scripts?.['build:desktop']).toContain('vite build --mode desktop');
  });
});
