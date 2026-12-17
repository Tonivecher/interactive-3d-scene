export default async function verify({ page, assert, context, kind, viewport }) {
  const state = key => page.locator('main').getAttribute('data-' + key);
  const changed = (key, previous, threshold = 0.02) =>
    page.waitForFunction(([name, value, limit]) => Math.abs(Number(document.querySelector('main').getAttribute('data-' + name)) - Number(value)) > limit,
      [key, previous, threshold]);

  const angle0 = await state('angle');
  await changed('angle', angle0);
  const pause = page.getByRole('button', { name: 'Pause', exact: true });
  const activate = locator => kind === 'mobile' ? locator.tap() : locator.click();
  await activate(pause);
  const resume = page.getByRole('button', { name: 'Resume' });
  assert.equal(await resume.getAttribute('aria-pressed'), 'true');
  const anglePaused = await state('angle');
  await page.evaluate(() => new Promise(resolve => {
    let count = 0;
    const frame = () => ++count < 12 ? requestAnimationFrame(frame) : resolve();
    requestAnimationFrame(frame);
  }));
  assert.equal(await state('angle'), anglePaused);

  const camera = await state('camera-x');
  const initialZoom = await state('zoom');
  const x = viewport.width * 0.48;
  const y = viewport.height * 0.50;
  if (kind === 'desktop') {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 135, y + 38, { steps: 12 });
    await page.mouse.up();
    await changed('camera-x', camera);
    await page.mouse.wheel(0, -180);
  } else {
    const session = await context.newCDPSession(page);
    const touch = (type, points) => session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([left, top], id) => ({ x: left, y: top, id })),
    });
    try {
      await touch('touchStart', [[x, y]]);
      for (let i = 1; i <= 8; i++) await touch('touchMove', [[x + i * 6, y + i * 2]]);
      await touch('touchEnd', []);
      await changed('camera-x', camera);
      await touch('touchStart', [[x - 24, y], [x + 24, y]]);
      for (let i = 1; i <= 9; i++) await touch('touchMove', [[x - 24 - i * 4, y], [x + 24 + i * 4, y]]);
      await touch('touchEnd', []);
    } finally {
      await session.detach();
    }
  }
  await changed('zoom', initialZoom, 0.25);
  await activate(page.getByRole('button', { name: 'Reset camera' }));
  await page.waitForFunction(([x0, zoom0]) => {
    const el = document.querySelector('main');
    return Math.abs(Number(el.dataset.cameraX) - Number(x0)) < 0.01
      && Math.abs(Number(el.dataset.zoom) - Number(zoom0)) < 0.01;
  }, [camera, initialZoom]);
  await activate(resume);
  await changed('angle', anglePaused);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.getByRole('button', { name: 'Resume' }).getAttribute('aria-pressed'), 'true');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}
