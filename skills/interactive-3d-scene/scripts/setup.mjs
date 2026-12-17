import { spawnSync } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

const usage = 'node setup.mjs <empty-directory> [--browser bundled|chrome|msedge|external]';
const manifest = {
  name: 'interactive-scene',
  private: true,
  type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
  engines: { node: '^20.19.0 || >=22.12.0' },
  dependencies: { three: '0.187.0' },
  devDependencies: { vite: '8.4.4', playwright: '1.66.0' },
};

function runNpm(args, cwd = process.cwd()) {
  const windows = process.platform === 'win32';
  // Only fixed arguments are passed to cmd.exe. The project path goes through cwd.
  const result = spawnSync(windows ? 'npm.cmd' : 'npm', args, {
    cwd, shell: windows, stdio: 'inherit',
  });
  if (result.error) {
    throw new Error('npm is unavailable. Use the supported Node.js installation for this environment.', { cause: result.error });
  }
  if (result.status !== 0) throw new Error('npm ' + args[0] + ' failed (' + (result.signal ?? result.status) + '). See the output above.');
}

async function setup() {
  const { values, positionals } = parseArgs({
    options: { browser: { type: 'string', default: 'bundled' }, help: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (values.help) return console.log(usage);
  if (positionals.length !== 1 || !['bundled', 'chrome', 'msedge', 'external'].includes(values.browser)) {
    throw new Error(usage);
  }

  const [major, minor] = process.versions.node.split('.').map(Number);
  const supported = (major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major > 22;
  if (!supported) throw new Error('The scaffold requires Node.js ' + manifest.engines.node + '. Use a supported LTS version.');
  runNpm(['--version']);

  const project = resolve(positionals[0]);
  await mkdir(project, { recursive: true });
  if ((await readdir(project)).length) {
    throw new Error('Expected an empty directory. Use the existing-project instructions for ' + project);
  }
  const manifestPath = resolve(project, 'package.json');
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  runNpm(['install', '--engine-strict', '--no-fund'], project);

  if (values.browser !== 'external') {
    const { chromium } = createRequire(manifestPath)('playwright');
    const config = values.browser === 'bundled' ? {} : { channel: values.browser };
    let browser;
    try {
      browser = await chromium.launch(config);
    } catch (error) {
      if (values.browser !== 'bundled' || !/Executable doesn't exist/i.test(error.message)) throw error;
      runNpm(['exec', '--', 'playwright', 'install', '--only-shell', 'chromium'], project);
      browser = await chromium.launch();
    }
    try {
      const page = await browser.newPage();
      const available = await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')));
      if (!available) throw new Error('Chromium launched but WebGL 2 is unavailable. See references/setup.md for browser options.');
      console.log('Chromium launched with WebGL 2.');
    } finally {
      await browser.close();
    }
  }

  console.log('Project dependencies are ready at ' + project);
  if (values.browser === 'external') console.log('Use the available browser tool to verify WebGL and the scene.');
}

setup().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
