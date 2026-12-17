# Browser QA

Use the project's browser tests, an available browser connector, or the bundled Playwright helper. Test the actual deliverable path. For a Vite build, run the build and serve it with `npm run preview -- --host 127.0.0.1`, then use the address printed by Vite. Choose a free port without stopping an unrelated service.

## Automated baseline and the main action

```bash
node /path/to/interactive-3d-scene/scripts/browser-check.mjs http://127.0.0.1:4173/ \
  --project /path/to/project \
  --canvas '#scene canvas' \
  --ready '[data-scene-ready]' \
  --scenario /path/to/scene-scenario.mjs
```

Set `--canvas` to the actual WebGL 2 canvas. Provide `--ready` if the app exposes a DOM state that attests to the first render after loading required assets. The helper validates a visible canvas, a WebGL 2 context the app actually created, a nonzero drawing buffer, and the lack of relevant console and network failures. It captures desktop and touch-emulated mobile screenshots under a temporary directory, or under a new path supplied as `--output`. Use `--channel chrome` or `--channel msedge` for the installed browser selected at setup.

The automated baseline alone cannot tell whether the frame looks right. Inspect both screenshots. If the scene uses a worker with OffscreenCanvas, WebGPU, a legacy renderer, or an iframe beyond the helper's scope, use browser automation suited to that renderer and verify an application readiness signal or actual frame there.

Add a small project-specific scenario when this helper performs QA. It runs once per viewport and receives `{ page, context, canvas, kind, viewport, assert }`. For example, with actual control names and accessible state from the scene:

```js
export default async function verify({ page, assert }) {
  const pause = page.getByRole('button', { name: 'Pause motion' });
  await pause.click();
  assert.equal(await pause.getAttribute('aria-pressed'), 'true');
  await pause.click();
  assert.equal(await pause.getAttribute('aria-pressed'), 'false');
}
```

For substantive motion, verify a real state change, such as camera transform after drag and zoom, scene time while paused, or a changing spectrum during playback. Use a user-visible signal, test hook, or sampled canvas region chosen to isolate that behavior. If the timing matters, measure it from the actual event. For gestures, test touch input, not only a narrow viewport. Exercise reduced motion on a browser context that actually requests it if the feature depends on it. Wait for readiness and state changes instead of relying on fixed sleeps.

## Visual pass and handoff

- Verify opening composition, frame boundaries, art and texture loading, responsive controls, and the important movement or transition. Take another capture after a changed visual element.
- Distinguish frame pacing observed on this device from a performance guarantee. A WebGL software renderer is useful for smoke tests and gives limited evidence about real-device speed. Name mobile emulation when used.
- Test the delivered format. A Vite preview over HTTP does not verify a downloadable single HTML file under `file://`. If offline support is required, reload with the network disabled in a clean browser context and exercise the main action. Package external assets accordingly.
- Deliver the interactive link or file with how to try it. Include a short recording only when requested or useful for conveying motion. Check the recording for dropped frames, audio alignment when applicable, and encoding artifacts.
