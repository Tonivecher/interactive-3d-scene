import assert from 'node:assert/strict';
import { mkdir, mkdtemp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const usage = 'node browser-check.mjs <url> [--project <dir>] [--canvas <css-selector>] [--ready <css-selector>] [--scenario <file.mjs>] [--channel chrome|msedge] [--output <new-dir>]';
const viewports = [
  { kind: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { kind: 'mobile', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

function loadPlaywright(project) {
  const projectRequire = createRequire(resolve(project, 'package.json'));
  for (const name of ['playwright', '@playwright/test']) {
    try {
      projectRequire.resolve(name);
    } catch (error) {
      if (error.code === 'MODULE_NOT_FOUND') continue;
      throw error;
    }
    return projectRequire(name);
  }
  throw new Error('Install Playwright locally in the project or use an isolated QA project with --project.');
}

async function inspect(browser, config, url, values, output, scenario) {
  const { kind, ...options } = config;
  const context = await browser.newContext(options);
  const problems = [];
  const page = await context.newPage();
  const screenshot = join(output, kind + '.png');
  const sameOrigin = requestUrl => new URL(requestUrl).origin === url.origin;
  const report = message => {
    if (problems.length < 20) problems.push(message.slice(0, 1000));
  };
  page.setDefaultTimeout(12_000);
  page.on('pageerror', error => report(error.message));
  page.on('console', message => {
    if (message.type() === 'error' || /shader error|GL_INVALID_OPERATION|WebGL: INVALID_/i.test(message.text())) {
      report(message.type() + ': ' + message.text());
    }
  });
  page.on('response', response => {
    if (response.status() >= 400 && sameOrigin(response.url())) {
      report('HTTP ' + response.status() + ' ' + new URL(response.url()).pathname);
    }
  });
  page.on('requestfailed', request => {
    const failure = request.failure()?.errorText;
    if (sameOrigin(request.url()) && failure !== 'net::ERR_ABORTED') {
      report(failure + ' ' + new URL(request.url()).pathname);
    }
  });
  await page.addInitScript(() => {
    const contexts = new WeakMap();
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      const context = Reflect.apply(original, this, args);
      if (context && args[0] === 'webgl2') contexts.set(this, context);
      return context;
    };
    Object.defineProperty(window, '__interactiveSceneCheck', {
      value(canvas) {
        const gl = contexts.get(canvas);
        return gl && !gl.isContextLost() ? [gl.drawingBufferWidth, gl.drawingBufferHeight] : null;
      },
    });
  });
  const canvas = page.locator(values.canvas).first();
  try {
    const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 20_000 });
    assert(response?.ok(), 'Preview did not return a successful HTTP response');
    await canvas.waitFor({ state: 'visible' });
    if (values.ready) await page.locator(values.ready).first().waitFor({ state: 'attached' });
    await page.waitForFunction(selector => {
      const dimensions = window.__interactiveSceneCheck(document.querySelector(selector));
      return dimensions?.every(n => n > 0);
    }, values.canvas, { timeout: 12_000 });
    if (scenario) await scenario({ page, context, canvas, kind, viewport: config.viewport, assert });
    await page.screenshot({ path: screenshot, timeout: 10_000 });
    const dimensions = await canvas.evaluate(el => window.__interactiveSceneCheck(el));
    assert(dimensions?.every(n => n > 0), 'The WebGL 2 drawing buffer was lost during the scenario');
    assert.equal(problems.length, 0, problems.join('\n'));
    return { kind, viewport: config.viewport, drawingBuffer: dimensions, screenshot, passed: true };
  } catch (error) {
    await page.screenshot({ path: screenshot, timeout: 3_000 }).catch(() => {});
    return { kind, passed: false, error: error.message, problems, screenshot };
  } finally {
    await context.close();
  }
}

async function check() {
  const { values, positionals } = parseArgs({
    options: {
      help: { type: 'boolean' },
      project: { type: 'string', default: process.cwd() },
      canvas: { type: 'string', default: 'canvas' },
      ready: { type: 'string' },
      scenario: { type: 'string' },
      channel: { type: 'string' },
      output: { type: 'string' },
    },
    allowPositionals: true,
  });
  if (values.help) return console.log(usage);
  if (positionals.length !== 1) throw new Error(usage);
  const url = new URL(positionals[0]);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Serve the preview via HTTP or HTTPS.');
  const scenario = values.scenario
    ? (await import(pathToFileURL(resolve(values.scenario)).href)).default
    : null;
  if (values.scenario && typeof scenario !== 'function') throw new Error('The scenario must export a default function.');
  const { chromium } = loadPlaywright(values.project);
  const output = values.output ? resolve(values.output) : await mkdtemp(join(tmpdir(), 'scene-browser-'));
  if (values.output) await mkdir(output);
  const browser = await chromium.launch(values.channel ? { channel: values.channel } : {});
  try {
    const results = [];
    for (const config of viewports) results.push(await inspect(browser, config, url, values, output, scenario));
    console.log(JSON.stringify({ mode: scenario ? 'scene scenario' : 'render smoke check', results }, null, 2));
    if (results.some(result => !result.passed)) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

check().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
